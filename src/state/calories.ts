/** Estimates illustrative routine calories from completed reps and timed holds. */
import type { SessionSummary } from './session';

/** Illustrative kcal per completed rep, or per second held in good form.
 * These fixed demo rates do not account for body size, effort, or individual metabolism.
 */
export const CALORIES_PER_UNIT: Record<string, number> = {
  squat: 0.32,
  lunge: 0.28,
  'glute-bridge': 0.22,
  'wall-sit': 0.065,
  pushup: 0.42,
  dips: 0.42,
  pullup: 0.55,
  deadlift: 0.35,
  'shoulder-press': 0.3,
  'lateral-raise': 0.2,
  'bicep-curl': 0.18,
  crunch: 0.18,
  situp: 0.26,
  'knee-raise': 0.3,
  plank: 0.06,
  'side-plank': 0.06,
  'jumping-jacks': 0.2,
  'mountain-climbers': 0.22,
  'weighted-squat': 0.4,
  'leg-extension': 0.22,
  'dumbbell-row': 0.3,
  'barbell-curl': 0.22,
  'hammer-curl': 0.2,
  'chin-ups': 0.55,
  'overhead-tricep-extension': 0.22,
  'rope-pushdown': 0.22,
  'rod-pushdown': 0.22,
};

/** Estimate energy only from credited work. Rest and partial reps add nothing. */
export function estimateSessionCalories(session: SessionSummary): number {
  const rate = CALORIES_PER_UNIT[session.exerciseId];
  if (rate === undefined) return 0;
  const units = session.kind === 'hold' ? session.totals.holdMs / 1000 : session.totals.reps;
  return Math.max(0, units) * rate;
}

/** Add estimates for every exercise completed or partially completed in a routine. */
export function estimateRoutineCalories(results: SessionSummary[]): number {
  return results.reduce((total, session) => total + estimateSessionCalories(session), 0);
}
