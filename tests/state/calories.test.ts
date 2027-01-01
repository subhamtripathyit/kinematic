/** Checks illustrative calorie estimates for workout results. */
import { describe, expect, it } from 'vitest';
import { EXERCISES, isHold } from '../../src/engine/exercises';
import { CALORIES_PER_UNIT, estimateRoutineCalories, estimateSessionCalories } from '../../src/state/calories';
import { emptyTotals, type SessionSummary } from '../../src/state/session';

function result(exerciseId: string, kind: 'reps' | 'hold', reps: number, holdMs = 0): SessionSummary {
  return {
    id: exerciseId,
    date: '2026-01-01T00:00:00.000Z',
    exerciseId,
    exerciseName: exerciseId,
    kind,
    plan: { mode: 'free', sets: 1, target: 0, restSec: 0 },
    durationSec: 120,
    sets: [],
    totals: { ...emptyTotals(), reps, partialReps: 3, holdMs },
  };
}

describe('illustrative routine calorie estimate', () => {
  it('defines a positive rate for every available exercise', () => {
    expect(Object.keys(CALORIES_PER_UNIT).sort()).toEqual(EXERCISES.map((exercise) => exercise.id).sort());
    expect(Object.values(CALORIES_PER_UNIT).every((rate) => rate > 0)).toBe(true);
    expect(EXERCISES.filter(isHold)).toHaveLength(3);
  });

  it('uses completed reps and qualifying hold time, excluding partial reps and rest', () => {
    expect(estimateSessionCalories(result('squat', 'reps', 10))).toBeCloseTo(3.2);
    expect(estimateSessionCalories(result('plank', 'hold', 0, 30_000))).toBeCloseTo(1.8);
    expect(estimateRoutineCalories([result('squat', 'reps', 10), result('plank', 'hold', 0, 30_000)])).toBeCloseTo(5);
  });

  it('returns zero for skipped and unrecognized exercises', () => {
    expect(estimateRoutineCalories([result('squat', 'reps', 0), result('unknown', 'reps', 10)])).toBe(0);
  });
});
