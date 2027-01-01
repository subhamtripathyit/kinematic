/** Checks set completion, targets, rest periods, and early finish. */
import { describe, expect, it } from 'vitest';
import { WorkoutSession } from '../../src/state/workoutSession';
import { totalStats } from '../../src/state/session';

/** Supply rep and hold totals without running a camera or pose detector. */
const stats = (reps: number, holdMs = 0) => ({
  reps,
  goodReps: reps,
  partialReps: 0,
  holdMs,
  positionMs: holdMs,
  tutMs: 0,
  formScores: [],
  mistakes: {},
});

describe('WorkoutSession', () => {
  it('goes set -> rest -> set -> done', () => {
    const s = new WorkoutSession({ mode: 'plan', sets: 2, target: 3, restSec: 10 }, 'reps');
    expect(s.updateWorking(stats(2), 0)).toBeNull();
    expect(s.updateWorking(stats(3), 100)).toEqual({ type: 'set-complete', setNumber: 1, isLast: false });
    expect(s.phase).toBe('resting');
    expect(s.restRemainingSec(5100)).toBe(5);
    expect(s.updateResting(9000)).toBeNull();
    expect(s.updateResting(10100)).toEqual({ type: 'rest-over', nextSet: 2 });
    expect(s.updateWorking(stats(3), 11000)).toEqual({ type: 'set-complete', setNumber: 2, isLast: true });
    expect(s.phase).toBe('done');
    expect(s.results.map((r) => r.stats.reps)).toEqual([3, 3]);
  });

  it('uses seconds as the target for timed exercises', () => {
    const s = new WorkoutSession({ mode: 'plan', sets: 1, target: 30, restSec: 0 }, 'hold');
    expect(s.updateWorking(stats(0, 29_000), 0)).toBeNull();
    expect(s.updateWorking(stats(0, 30_000), 0)?.type).toBe('set-complete');
  });

  it('can skip rest and end early', () => {
    const s = new WorkoutSession({ mode: 'plan', sets: 3, target: 5, restSec: 60 }, 'reps');
    s.completeSet(stats(4), 0);
    expect(s.skipRest()).toEqual({ type: 'rest-over', nextSet: 2 });
    s.finishEarly(stats(2));
    expect(s.phase).toBe('done');
    expect(s.results).toHaveLength(2);
    expect(totalStats(s.results).reps).toBe(6);
  });

  it('does not save an empty set when ending early', () => {
    const s = new WorkoutSession({ mode: 'plan', sets: 3, target: 5, restSec: 60 }, 'reps');
    s.finishEarly(stats(0));
    expect(s.results).toHaveLength(0);
  });

  it('keeps credited hold time when a routine ends during a set', () => {
    const s = new WorkoutSession({ mode: 'plan', sets: 2, target: 30, restSec: 20 }, 'hold');
    s.finishEarly(stats(0, 12_500));
    expect(s.results).toHaveLength(1);
    expect(totalStats(s.results).holdMs).toBe(12_500);
  });

  it('does not duplicate a completed set when ending during rest', () => {
    const s = new WorkoutSession({ mode: 'plan', sets: 2, target: 3, restSec: 20 }, 'reps');
    s.completeSet(stats(3), 0);
    s.finishEarly(stats(3));
    expect(s.results.map((set) => set.stats.reps)).toEqual([3]);
  });

  it('free mode never ends on its own; rest counts up until you start the next set', () => {
    const s = new WorkoutSession({ mode: 'free', sets: 3, target: 10, restSec: 0 }, 'reps');
    expect(s.updateWorking(stats(50), 0)).toBeNull();
    expect(s.completeSet(stats(50), 0)).toEqual({ type: 'set-complete', setNumber: 1, isLast: false });
    // open rest: no countdown, no end
    expect(s.phase).toBe('resting');
    expect(s.restRemainingSec(5000)).toBe(0);
    expect(s.restElapsedSec(95_400)).toBe(95);
    expect(s.updateResting(10_000_000)).toBeNull();
    // "Start next set"
    expect(s.skipRest()).toEqual({ type: 'rest-over', nextSet: 2 });
    expect(s.phase).toBe('working');
    for (const reps of [20, 5, 5]) {
      s.completeSet(stats(reps), 0);
      s.skipRest();
    }
    expect(s.phase).toBe('working');
    s.finishEarly(stats(0));
    expect(s.results.map((r) => r.stats.reps)).toEqual([50, 20, 5, 5]);
  });

  it('plan mode with no rest also goes straight to the next set', () => {
    const s = new WorkoutSession({ mode: 'plan', sets: 2, target: 3, restSec: 0 }, 'reps');
    s.updateWorking(stats(3), 0);
    expect(s.phase).toBe('working');
    expect(s.currentSet).toBe(2);
  });
});
