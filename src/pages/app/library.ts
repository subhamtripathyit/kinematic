/** Filtering for the signed-in exercise library. The choices live in the address. */
import { CATEGORIES, type Category, type ExerciseDefinition } from '../../engine/exercises';
import { COMING_SOON, GYM_EXERCISE_IDS } from '../../engine/exercises/comingSoon';
import { t } from '../../i18n';
import { ORDERED_EXERCISES, UPPER } from '../public/catalog';

export type Muscle = 'all' | 'upper' | Category;
export type Equipment = 'all' | 'bodyweight' | 'gym';

export interface Filters {
  muscle: Muscle;
  equipment: Equipment;
  query: string;
}

export const MUSCLES: Muscle[] = ['all', 'upper', ...CATEGORIES.map((c) => c.id)];
export const EQUIPMENT: Equipment[] = ['all', 'bodyweight', 'gym'];

export function muscleLabel(muscle: Muscle): string {
  if (muscle === 'all') return t('All');
  if (muscle === 'upper') return t('Upper body');
  return t(CATEGORIES.find((c) => c.id === muscle)!.label);
}

export const equipmentName = (equipment: Equipment) =>
  t(equipment === 'all' ? 'All' : equipment === 'gym' ? 'Gym / equipment' : 'Bodyweight');

/** Anything unknown in the address means "no filter". */
export const readFilters = (params: URLSearchParams): Filters => ({
  muscle: MUSCLES.find((m) => m === params.get('muscle')) ?? 'all',
  equipment: EQUIPMENT.find((e) => e === params.get('equipment')) ?? 'all',
  query: params.get('q') ?? '',
});

/** The address parameters for some filters, without the ones that do nothing. */
export function filterParams({ muscle, equipment, query }: Filters): Record<string, string> {
  return {
    ...(muscle !== 'all' && { muscle }),
    ...(equipment !== 'all' && { equipment }),
    ...(query && { q: query }),
  };
}

const inMuscle = (category: Category, muscle: Muscle) => muscle === 'all' || (muscle === 'upper' ? UPPER.includes(category) : category === muscle);

/** Matches the name in the current language or in English. */
const named = (name: string, query: string) => {
  const q = query.trim().toLocaleLowerCase();
  return !q || name.toLocaleLowerCase().includes(q) || t(name).toLocaleLowerCase().includes(q);
};

export function findExercises({ muscle, equipment, query }: Filters): ExerciseDefinition[] {
  return ORDERED_EXERCISES.filter(
    (e) =>
      inMuscle(e.category, muscle) &&
      (equipment === 'all' || GYM_EXERCISE_IDS.has(e.id) === (equipment === 'gym')) &&
      named(e.name, query),
  );
}

/** Announced gym exercises that cannot be played yet. */
export function findComingSoon({ muscle, equipment, query }: Filters) {
  if (equipment === 'bodyweight') return [];
  return COMING_SOON.filter((c) => inMuscle(c.category, muscle) && named(c.name, query));
}
