/** Checks the dashboard's numbers against stored history and body data. */
import { describe, expect, it } from 'vitest';
import type { BodyData } from '../../src/state/body';
import { featuredRoutine, recentExerciseIds, weekActivity, weighInDue } from '../../src/state/dashboard';
import { dayKey } from '../../src/state/progress';
import { suitsLevel } from '../../src/state/routines';
import type { SessionSummary } from '../../src/state/session';

const session = (exerciseId: string, date: Date) => ({ exerciseId, date: date.toISOString() }) as SessionSummary;
/** Wednesday 14 October 2026 */
const today = new Date(2026, 9, 14, 18);

describe('week activity', () => {
  it('counts sessions per day from Monday and marks today', () => {
    const week = weekActivity([session('squat', today), session('plank', today), session('squat', new Date(2026, 9, 12, 8))], today);
    expect(week.map((d) => d.count)).toEqual([1, 0, 2, 0, 0, 0, 0]);
    expect(week.findIndex((d) => d.today)).toBe(2);
  });

  it('ignores last week', () => {
    expect(weekActivity([session('squat', new Date(2026, 9, 11, 8))], today).every((d) => d.count === 0)).toBe(true);
  });
});

describe('recent exercises', () => {
  const history = ['plank', 'plank', 'gone', 'squat', 'pushup', 'lunge'].map((id) => session(id, today));

  it('lists each known exercise once, newest first', () => {
    expect(recentExerciseIds(history, 3, (id) => id !== 'gone')).toEqual(['plank', 'squat', 'pushup']);
  });

  it('is empty without history', () => {
    expect(recentExerciseIds([], 3, () => true)).toEqual([]);
  });
});

describe('weigh-in reminder', () => {
  const goal = { type: 'lose', startWeightKg: 80, goalWeightKg: 70, startDate: '2026-10-01' } as const;
  const body = (extra: Partial<BodyData>): BodyData => ({ unit: 'kg', goal, entries: [], ...extra });

  it('needs a goal', () => {
    expect(weighInDue(body({ goal: null }))).toBe(false);
  });

  it('asks when there is no weigh-in in the last week', () => {
    expect(weighInDue(body({}))).toBe(true);
    expect(weighInDue(body({ entries: [{ id: '1', date: dayKey(new Date()), weightKg: 79 }] }))).toBe(false);
  });
});

describe('featured routine', () => {
  it.each([1, 2, 3, 4, 5, 6] as const)('suits level %i', (level) => {
    expect(suitsLevel(featuredRoutine(level), level)).toBe(true);
  });
});
