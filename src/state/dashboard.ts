/** What the dashboard shows, worked out from stored history and body data. Reads only; saves nothing. */
import type { Level } from '../engine/exercises/levels';
import { daysSinceLastWeighIn, type BodyData } from './body';
import { dayKey, startOfWeek, trainingDays } from './progress';
import { BUILT_IN_ROUTINES, suitsLevel, type Routine } from './routines';
import type { SessionSummary } from './session';

export interface WeekDay {
  date: Date;
  /** exercise sessions finished that day */
  count: number;
  today: boolean;
}

/** Monday to Sunday of the current week. */
export function weekActivity(history: SessionSummary[], today = new Date()): WeekDay[] {
  const days = trainingDays(history);
  const monday = startOfWeek(today);
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return { date, count: days.get(dayKey(date)) ?? 0, today: dayKey(date) === dayKey(today) };
  });
}

/** The last different exercises done, newest first. History is stored newest first. */
export function recentExerciseIds(history: SessionSummary[], limit: number, known: (id: string) => boolean): string[] {
  const ids: string[] = [];
  for (const { exerciseId } of history) {
    if (ids.length === limit) break;
    if (!ids.includes(exerciseId) && known(exerciseId)) ids.push(exerciseId);
  }
  return ids;
}

/** A weight goal with no weigh-in for a week. */
export function weighInDue(body: BodyData): boolean {
  if (!body.goal) return false;
  const since = daysSinceLastWeighIn(body);
  return since === null || since >= 7;
}

/** The built-in routine offered on the dashboard: the full-body one while it suits, then a bodyweight one. */
export function featuredRoutine(level: Level): Routine {
  const suited = BUILT_IN_ROUTINES.filter((r) => suitsLevel(r, level));
  return suited.find((r) => r.id === 'builtin-full-body-beginner') ?? suited.find((r) => r.equipment !== 'gym') ?? BUILT_IN_ROUTINES[0];
}
