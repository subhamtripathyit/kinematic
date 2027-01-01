/** Builds rep and timed-hold analyzers from exercise definitions. */
import type {
  AnalyzerResult,
  CameraView,
  ExerciseAnalyzer,
  ExerciseKind,
  ExerciseStats,
  Feedback,
  Landmark,
} from '../types';
import { FeedbackGate } from '../feedback';
import { facingCameraFeedback, outOfFrameFeedback } from '../frameCheck';
import { Smoother, isVisible, pickSide } from '../geometry';
import { sideJoints, type Joints, type Side } from '../landmarks';
import { RepCounter, type RepCounterConfig, type RepPhase } from '../repCounter';
import type { Category } from './categories';
import { levelRules, type Level } from './levels';

// ---------- Definitions: what makes each exercise different ----------

export interface FrameContext {
  lms: Landmark[];
  joints: Joints;
  aspect: number;
  value: number;
  phase: RepPhase;
}

/** One form rule for a rep exercise, e.g. "Keep your chest up". */
export interface FormCheck {
  id: string;
  message: string;
  /** Only checked during these phases of the rep. */
  phases: RepPhase[];
  isWrong: (ctx: FrameContext) => boolean;
  /**
   * Lowest training level this check is on for: 1 = safety (always on),
   * 2 = normal form (default), 3+ = stricter checks that only routines at that level use.
   */
  minLevel?: number;
}

export interface HoldContext {
  lms: Landmark[];
  joints: Joints;
  aspect: number;
  value: number;
}

/** One form rule for a timed exercise, e.g. "Lift your hips". The timer pauses while it fails. */
export interface HoldCheck {
  id: string;
  message: string;
  isWrong: (ctx: HoldContext) => boolean;
  /** Same as FormCheck.minLevel. */
  minLevel?: number;
}

interface BaseDefinition {
  id: string;
  name: string;
  /** Body-part group shown in the picker. */
  category: Category;
  cameraView: CameraView;
  setupHint: string;
  /** Joints that must be visible before we analyze anything. */
  requiredJoints: (keyof Joints)[];
  /** The main value we track (usually a joint angle). */
  measure: (lms: Landmark[], joints: Joints, aspect: number) => number;
}

/** Counted exercise (squat, push-up...). */
export interface RepDefinition extends BaseDefinition {
  kind?: 'reps';
  counter: RepCounterConfig;
  /** Shown when a rep doesn't reach full range, e.g. "Go deeper". */
  partialMessage: string;
  checks: FormCheck[];
  /** Reps faster than this get "Slow down". Default 1000 ms. 0 = no tempo check (jumping jacks). */
  minRepMs?: number;
  /**
   * The body position the exercise is done in (lying, standing, horizontal, hanging...).
   * Nothing counts outside it, so e.g. bending your arms while standing isn't a push-up.
   */
  position?: {
    message: string;
    isIn: (lms: Landmark[], joints: Joints, aspect: number) => boolean;
  };
  /**
   * Alternating exercises: how to measure ONE side, so each rep can be credited to
   * the left or right side. The side that moved further is the one that worked.
   */
  sides?: SideMeasure | SideVote;
}

/** Compare one measurement per side: the side that moved further worked (curls, mountain climbers). */
export interface SideMeasure {
  needs: (keyof Joints)[];
  measure: (lms: Landmark[], joints: Joints, aspect: number) => number;
}

/**
 * Each frame near the bottom of the rep says which side is working (or null if unsure).
 * The rep goes to the side with a clear majority. Used where both sides move (lunges).
 */
export interface SideVote {
  vote: (lms: Landmark[], aspect: number) => Side | null;
}

/** Votes needed, and the share the winning side needs, before a rep is credited to it. */
const MIN_SIDE_VOTES = 3;
const SIDE_MAJORITY = 0.65;
/** Only frames at least this far into the range (0 = start, 1 = full depth) vote. */
const VOTE_DEPTH = 0.6;

/** The two sides must differ by at least this much (degrees) before we credit a rep to one side. */
const SIDE_MARGIN = 15;

/** Timed exercise (plank, wall sit...). */
export interface HoldDefinition extends BaseDefinition {
  kind: 'hold';
  /** Plain-words rule shown in the debug panel. */
  positionRule: string;
  /** Shown when the user isn't in the position yet, e.g. "Get into plank position". */
  positionMessage: string;
  inPosition: (ctx: HoldContext) => boolean;
  checks: HoldCheck[];
}

export type ExerciseDefinition = RepDefinition | HoldDefinition;

/** Narrow the definition to a timed hold so its hold rules are available. */
export function isHold(def: ExerciseDefinition): def is HoldDefinition {
  return def.kind === 'hold';
}

/** Choose whether the workout target is time or repetitions. */
export function exerciseKind(def: ExerciseDefinition): ExerciseKind {
  return isHold(def) ? 'hold' : 'reps';
}

// ---------- Shared bits ----------

/** Frames in a row out of position before a rep in progress is dropped (~0.2 s): one bad frame isn't enough. */
const POSITION_FRAMES = 6;
/** A jump bigger than this (degrees) between two frames is a tracking glitch, not movement... */
const MAX_JUMP = 45;
/** ...unless it lasts this many frames (then it was real). */
const JUMP_FRAMES = 2;
/** Anything quicker than this is a glitch, not a rep (fast exercises: half of it). */
const MIN_REP_MS = 400;

const GOOD_REP: Feedback = { id: 'good-rep', message: 'Good rep!', level: 'good' };
const TOO_FAST: Feedback = { id: 'too-fast', message: 'Slow down', level: 'warn' };
const LOCKOUT: Feedback = { id: 'lockout', message: 'Go all the way back to the start', level: 'info' };
const HOLDING: Feedback = { id: 'holding', message: 'Hold it, looking good', level: 'good' };

/** Start a set with zero counts and no recorded mistakes. */
export function emptyStats(): ExerciseStats {
  return {
    reps: 0,
    goodReps: 0,
    partialReps: 0,
    holdMs: 0,
    positionMs: 0,
    tutMs: 0,
    formScores: [],
    leftReps: 0,
    rightReps: 0,
    mistakes: {},
  };
}

/** Snapshot the current statistics so later frames cannot change earlier results. */
const copyStats = (s: ExerciseStats): ExerciseStats => ({
  ...s,
  formScores: [...s.formScores],
  mistakes: { ...s.mistakes },
});

/**
 * Form score for one rep, 0-100.
 * Full rep: 100, minus 25 per form mistake, minus 20 if rushed.
 * Partial rep: up to 40, depending on how much of the range was reached.
 */
export function scoreRep(full: boolean, formMistakes: number, tooFast: boolean, rangeFraction: number): number {
  if (!full) return Math.round(40 * Math.min(1, Math.max(0, rangeFraction)));
  return Math.max(0, 100 - 25 * formMistakes - (tooFast ? 20 : 0));
}

export interface AnalyzerOptions {
  /** Training level (routines). Leave out for the normal behaviour. */
  level?: Level;
}

/** Turns an exercise definition into a working analyzer. */
export function createAnalyzerFromDefinition(def: ExerciseDefinition, options: AnalyzerOptions = {}): ExerciseAnalyzer {
  return isHold(def) ? createHoldAnalyzer(def, options) : createRepAnalyzer(def, options);
}

/** Enable only checks allowed at this training level, defaulting unmarked checks to level 2. */
const checkOn = (minLevel: number | undefined, maxCheckLevel: number) => (minLevel ?? 2) <= maxCheckLevel;

/** The rep thresholds for a level: half range at level 1, a full lockout at level 5+. */
export function levelCounter(cfg: RepCounterConfig, level?: Level): RepCounterConfig {
  const rules = levelRules(level);
  const { restThreshold: rest, startThreshold: start, activeThreshold: active } = cfg;
  let target = start + (active - start) * rules.rangeScale;
  // never ask for more than the body can do
  if (cfg.limit !== undefined && rules.rangeScale > 1) {
    target = cfg.direction === 'decrease' ? Math.max(target, cfg.limit) : Math.min(target, cfg.limit);
  }
  return {
    ...cfg,
    activeThreshold: target,
    restThreshold: rules.lockout ? rest + (rest - start) * 0.25 : rest,
  };
}

// ---------- Rep exercises ----------

/** Create one counter and its supporting state for successive frames of a counted exercise. */
function createRepAnalyzer(def: RepDefinition, options: AnalyzerOptions): ExerciseAnalyzer {
  const rules = levelRules(options.level);
  // the full-depth point has to hold for 2 frames (a single glitchy frame doesn't count)
  const counterCfg: RepCounterConfig = { ...levelCounter(def.counter, options.level), confirmFrames: 2 };
  const minRepGapMs = def.minRepMs === 0 ? MIN_REP_MS / 2 : MIN_REP_MS;
  const positionFeedback: Feedback | null = def.position
    ? { id: 'rep-position', message: def.position.message, level: 'info' }
    : null;
  let outOfPosition = 0;
  let lastRaw: number | null = null;
  let jumpFrames = 0;
  const checks = def.checks.filter((c) => checkOn(c.minLevel, rules.maxCheckLevel));
  const counter = new RepCounter(counterCfg);
  const smoother = new Smoother(0.5);
  const gate = new FeedbackGate();
  const repErrors = new Set<string>();
  let stats = emptyStats();
  let side: Side = 'left';
  let currentPeak: number | null = null;
  let lastPeak: number | null = null;
  let repStartTs: number | null = null;
  let lastRepScore: number | null = null;
  let lastRepMs: number | null = null;
  const minRepMs = (def.minRepMs ?? 1000) * rules.tempoScale;
  // furthest each side has moved during the rep in progress (alternating exercises)
  const sidePeak: Record<Side, number | null> = { left: null, right: null };
  // frame votes for the working side during the rep in progress (lunges)
  const sideVotes: Record<Side, number> = { left: 0, right: 0 };
  /** How much of the range (start -> full) a peak reached, 0..1. */
  const rangeFraction = (peak: number) => {
    const { startThreshold: start, activeThreshold: active } = counterCfg;
    return (start - peak) / (start - active);
  };
  // Pick the deeper reading, accounting for angles that shrink as the rep progresses.
  const moreActive = (a: number, b: number) =>
    counterCfg.direction === 'decrease' ? Math.min(a, b) : Math.max(a, b);

  /** Which side the finished rep belongs to, or null when we're not sure. */
  const creditedSide = (): Side | null => {
    if (!def.sides) return null;
    if ('vote' in def.sides) {
      const total = sideVotes.left + sideVotes.right;
      if (total < MIN_SIDE_VOTES) return null;
      if (sideVotes.left / total >= SIDE_MAJORITY) return 'left';
      if (sideVotes.right / total >= SIDE_MAJORITY) return 'right';
      return null;
    }
    const l = sidePeak.left;
    const r = sidePeak.right;
    if (l === null || r === null || Math.abs(l - r) < SIDE_MARGIN) return null;
    return moreActive(l, r) === l ? 'left' : 'right';
  };

  /** Forget the rep in progress without counting anything. */
  const dropRep = () => {
    counter.reset();
    currentPeak = null;
    repStartTs = null;
    repErrors.clear();
    sidePeak.left = null;
    sidePeak.right = null;
    sideVotes.left = 0;
    sideVotes.right = 0;
  };

  // Tally how often this coaching message applies.
  const addMistake = (message: string) => {
    stats.mistakes[message] = (stats.mistakes[message] ?? 0) + 1;
  };

  // Package this frame’s feedback, measurement and statistics for the workout screen.
  const result = (feedback: Feedback | null, inFrame: boolean, value: number | null): AnalyzerResult => ({
    stats: copyStats(stats),
    feedback,
    inFrame,
    value,
    holding: false,
    lastRepScore,
    lastRepMs,
    debug: { phase: counter.phase, side, currentRepPeak: currentPeak, lastRepPeak: lastPeak },
  });

  return {
    id: def.id,
    name: def.name,
    kind: 'reps',
    cameraView: def.cameraView,
    setupHint: def.setupHint,

    // Validate the pose before feeding the movement to the counter and scoring any completed attempt.
    update(frame) {
      const now = frame?.timestamp ?? performance.now();
      if (!frame) return result(gate.update(outOfFrameFeedback(null, []), now), false, null);

      const lms = frame.landmarks;
      // Only switch body side between reps, so the angle doesn't jump mid-rep.
      if (counter.phase === 'rest') side = pickSide(lms);
      const joints = sideJoints(side);
      const required = def.requiredJoints.map((j) => joints[j]);

      if (!isVisible(lms, required)) {
        return result(gate.update(outOfFrameFeedback(lms, required), now), false, null);
      }

      // Ignore sudden jumps (a point flicking somewhere else for a frame or two).
      let raw = def.measure(lms, joints, frame.aspect);
      if (lastRaw !== null && Math.abs(raw - lastRaw) > MAX_JUMP && jumpFrames < JUMP_FRAMES) {
        jumpFrames++;
        raw = lastRaw;
      } else {
        jumpFrames = 0;
        lastRaw = raw;
      }
      const value = smoother.next(raw);

      // Wrong body position (e.g. standing for a push-up): drop the rep in progress and say so.
      outOfPosition = def.position && !def.position.isIn(lms, joints, frame.aspect) ? outOfPosition + 1 : 0;
      if (positionFeedback && outOfPosition >= POSITION_FRAMES) {
        dropRep();
        return result(gate.update(positionFeedback, now), true, value);
      }

      const previousPhase = counter.phase;
      const event = counter.update(value);
      if (previousPhase === 'rest' && counter.phase !== 'rest') repStartTs = now;

      if (!event && counter.phase !== 'rest') {
        currentPeak = currentPeak === null ? value : moreActive(currentPeak, value);
        const sides = def.sides;
        if (sides && 'vote' in sides) {
          if (rangeFraction(value) >= VOTE_DEPTH) {
            const s = sides.vote(lms, frame.aspect);
            if (s) sideVotes[s]++;
          }
        } else if (sides) {
          for (const s of ['left', 'right'] as const) {
            const sj = sideJoints(s);
            if (!isVisible(lms, sides.needs.map((k) => sj[k]))) continue;
            const v = sides.measure(lms, sj, frame.aspect);
            const prev = sidePeak[s];
            sidePeak[s] = prev === null ? v : moreActive(prev, v);
          }
        }
      }

      // Too quick to be a real rep: a tracking glitch. Count nothing.
      if (event && repStartTs !== null && now - repStartTs < minRepGapMs) {
        dropRep();
      } else if (event) {
        const peak = currentPeak ?? value;
        lastPeak = peak;
        currentPeak = null;
        const duration = repStartTs === null ? 0 : now - repStartTs;
        repStartTs = null;
        lastRepMs = duration;
        stats.tutMs += duration;

        if (event === 'rep') {
          stats.reps++;
          // Credit the rep to a side only when we're sure (both sides seen, clearly different).
          const credited = creditedSide();
          if (credited === 'left') stats.leftReps = (stats.leftReps ?? 0) + 1;
          else if (credited === 'right') stats.rightReps = (stats.rightReps ?? 0) + 1;
          const formMistakes = repErrors.size;
          const tooFast = minRepMs > 0 && duration < minRepMs;
          if (tooFast) repErrors.add(TOO_FAST.message);
          lastRepScore = scoreRep(true, formMistakes, tooFast, 1);
          if (repErrors.size === 0) {
            stats.goodReps++;
            gate.immediate(GOOD_REP, now);
          } else {
            repErrors.forEach(addMistake);
            if (tooFast) gate.immediate(TOO_FAST, now);
          }
        } else {
          stats.partialReps++;
          addMistake(def.partialMessage);
          gate.immediate({ id: 'partial', message: def.partialMessage, level: 'warn' }, now);
          lastRepScore = scoreRep(false, 0, false, rangeFraction(peak));
        }
        stats.formScores.push(lastRepScore);
        repErrors.clear();
        sidePeak.left = null;
        sidePeak.right = null;
        sideVotes.left = 0;
        sideVotes.right = 0;
      }

      const ctx: FrameContext = { lms, joints, aspect: frame.aspect, value, phase: counter.phase };
      const failed = checks.find((c) => c.phases.includes(counter.phase) && c.isWrong(ctx));
      // Between reps, remind side-view exercises to stand side-on.
      const framing =
        !failed && counter.phase === 'rest' && def.cameraView === 'side' ? facingCameraFeedback(lms, frame.aspect) : null;
      // Levels 5–6: the rep only counts after a full return to the start, so say so when they stop short.
      const { restThreshold: looseRest, direction } = def.counter;
      const shortOfLockout =
        rules.lockout &&
        counter.phase !== 'rest' &&
        (direction === 'decrease' ? value >= looseRest : value <= looseRest);
      const shown = gate.update(
        failed ? { id: failed.id, message: failed.message, level: 'warn' } : shortOfLockout ? LOCKOUT : framing,
        now,
      );
      // A mistake only counts against the rep once it was actually shown (lasted several frames).
      if (failed && shown?.id === failed.id) repErrors.add(failed.message);

      return result(shown, true, value);
    },

    // Clear the counter, filters and set statistics before tracking again.
    reset() {
      counter.reset();
      smoother.reset();
      gate.reset();
      repErrors.clear();
      stats = emptyStats();
      currentPeak = null;
      lastPeak = null;
      repStartTs = null;
      lastRepScore = null;
      lastRepMs = null;
      sidePeak.left = null;
      sidePeak.right = null;
      sideVotes.left = 0;
      sideVotes.right = 0;
      outOfPosition = 0;
      lastRaw = null;
      jumpFrames = 0;
    },
  };
}

// ---------- Timed (hold) exercises ----------

/** Track time in a valid pose across frames for exercises such as planks. */
function createHoldAnalyzer(def: HoldDefinition, options: AnalyzerOptions): ExerciseAnalyzer {
  const checks = def.checks.filter((c) => checkOn(c.minLevel, levelRules(options.level).maxCheckLevel));
  const smoother = new Smoother(0.5);
  const gate = new FeedbackGate();
  const notInPosition: Feedback = { id: 'not-in-position', message: def.positionMessage, level: 'info' };
  let stats = emptyStats();
  let side: Side = 'left';
  let lastTs: number | null = null;
  let wasHolding = false;
  let wasInPosition = false;
  let shownId: string | null = null;

  /** Show feedback; count a mistake each time a new warning appears. */
  const show = (candidate: Feedback | null, now: number) => {
    const shown = gate.update(candidate, now);
    if (shown && shown.level === 'warn' && shown.id !== shownId) {
      stats.mistakes[shown.message] = (stats.mistakes[shown.message] ?? 0) + 1;
    }
    shownId = shown?.id ?? null;
    return shown;
  };

  // Include whether the hold is currently counting alongside the accumulated time.
  const result = (feedback: Feedback | null, inFrame: boolean, value: number | null, holding: boolean): AnalyzerResult => ({
    stats: copyStats(stats),
    feedback,
    inFrame,
    value,
    holding,
    lastRepScore: stats.positionMs >= 1000 ? Math.round(Math.min(1, stats.holdMs / stats.positionMs) * 100) : null,
    lastRepMs: null,
    debug: { phase: holding ? 'active' : 'rest', side, currentRepPeak: null, lastRepPeak: null },
  });

  return {
    id: def.id,
    name: def.name,
    kind: 'hold',
    cameraView: def.cameraView,
    setupHint: def.setupHint,

    // Check position and form, then credit time only when the hold qualifies.
    update(frame) {
      const now = frame?.timestamp ?? performance.now();
      // Time since the last frame, capped so a frozen tab doesn't add a big jump.
      const dt = lastTs === null ? 0 : Math.min(250, Math.max(0, now - lastTs));
      lastTs = now;

      if (!frame) {
        wasHolding = false;
        wasInPosition = false;
        return result(show(outOfFrameFeedback(null, []), now), false, null, false);
      }

      const lms = frame.landmarks;
      if (!wasHolding) side = pickSide(lms);
      const joints = sideJoints(side);

      const required = def.requiredJoints.map((j) => joints[j]);
      if (!isVisible(lms, required)) {
        wasHolding = false;
        wasInPosition = false;
        return result(show(outOfFrameFeedback(lms, required), now), false, null, false);
      }

      const value = smoother.next(def.measure(lms, joints, frame.aspect));
      const ctx: HoldContext = { lms, joints, aspect: frame.aspect, value };

      if (!def.inPosition(ctx)) {
        wasHolding = false;
        wasInPosition = false;
        const framing = def.cameraView === 'side' ? facingCameraFeedback(lms, frame.aspect) : null;
        return result(show(framing ?? notInPosition, now), true, value, false);
      }
      if (wasInPosition) stats.positionMs += dt;
      wasInPosition = true;

      const failed = checks.find((c) => c.isWrong(ctx));
      const holding = !failed;
      // Timer only runs while the position AND form are good.
      if (holding && wasHolding) stats.holdMs += dt;
      wasHolding = holding;

      const shown = show(failed ? { id: failed.id, message: failed.message, level: 'warn' } : HOLDING, now);
      return result(shown, true, value, holding);
    },

    // Clear timing and feedback so the next hold starts from zero.
    reset() {
      smoother.reset();
      gate.reset();
      stats = emptyStats();
      lastTs = null;
      wasHolding = false;
      wasInPosition = false;
      shownId = null;
    },
  };
}
