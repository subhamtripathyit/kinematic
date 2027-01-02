/** Filters and labels for the public exercise and workout pages, read from the real registry and routines. */
import { CATEGORIES, EXERCISES, getExercise, isHold, type ExerciseDefinition } from '../../engine/exercises';
import { GYM_EXERCISE_IDS } from '../../engine/exercises/comingSoon';
import { hasPhoto } from '../../components/exercise/ExercisePhoto';
import { t } from '../../i18n';
import type { Routine, RoutineStep } from '../../state/routines';

export type Group = 'all' | 'legs' | 'upper' | 'core' | 'cardio' | 'bodyweight' | 'gym';

const LABELS: Record<Group, string> = {
  all: 'All',
  legs: 'Legs',
  upper: 'Upper body',
  core: 'Core',
  cardio: 'Full body / Cardio',
  bodyweight: 'Bodyweight',
  gym: 'Gym / equipment',
};

export const EXERCISE_GROUPS: Group[] = ['all', 'legs', 'upper', 'core', 'cardio', 'bodyweight', 'gym'];
export const ROUTINE_GROUPS: Group[] = ['all', 'legs', 'upper', 'core', 'bodyweight', 'gym'];

export const groupLabel = (group: Group) => t(LABELS[group]);

/** The group named in the address, or "all" for anything unknown. */
export const toGroup = (value: string | null, allowed: Group[]): Group => allowed.find((g) => g === value) ?? 'all';

export const UPPER: string[] = ['chest', 'back', 'shoulders', 'arms'];

export function inGroup(exercise: ExerciseDefinition, group: Group): boolean {
  if (group === 'all') return true;
  if (group === 'upper') return UPPER.includes(exercise.category);
  if (group === 'gym') return GYM_EXERCISE_IDS.has(exercise.id);
  if (group === 'bodyweight') return !GYM_EXERCISE_IDS.has(exercise.id);
  return exercise.category === group;
}

/** A routine belongs to a body area when most of its exercises do. */
export function routineInGroup(routine: Routine, group: Group): boolean {
  if (group === 'all') return true;
  if (group === 'gym' || group === 'bodyweight') return routine.equipment === group;
  const matching = routine.steps.filter((s) => inGroup(getExercise(s.exerciseId), group)).length;
  return matching * 2 > routine.steps.length;
}

/** The ones shown first in the design, then the rest in registry order. */
const FEATURED = ['squat', 'pushup', 'plank', 'lunge', 'bicep-curl'];
const rank = (id: string) => (FEATURED.includes(id) ? FEATURED.indexOf(id) : FEATURED.length);
export const ORDERED_EXERCISES = [...EXERCISES].sort((a, b) => rank(a.id) - rank(b.id));

export const categoryLabel = (exercise: ExerciseDefinition) => t(CATEGORIES.find((c) => c.id === exercise.category)!.label);
export const equipmentLabel = (exercise: ExerciseDefinition) => t(GYM_EXERCISE_IDS.has(exercise.id) ? 'Gym / equipment' : 'Bodyweight');
/** second fact on cards: timed holds say so, the rest say what they need */
export const kindLabel = (exercise: ExerciseDefinition) => (isHold(exercise) ? t('Timed hold') : equipmentLabel(exercise));

/** A routine is pictured by its first exercise that has a photo. */
export const routinePhoto = (routine: Routine) => (routine.steps.find((s) => hasPhoto(s.exerciseId)) ?? routine.steps[0]).exerciseId;
export const routineEquipment = (routine: Routine) => t(routine.equipment === 'gym' ? 'Gym / equipment' : 'Bodyweight');

export const stepSummary = ({ exerciseId, plan }: RoutineStep) =>
  t(isHold(getExercise(exerciseId)) ? '{s} holds of {n} seconds' : '{s} sets of {n} reps', { s: plan.sets, n: plan.target });
