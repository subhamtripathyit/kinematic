/** Facts about a routine for the signed-in list and detail pages. Custom routines come from storage, so steps are checked. */
import { EXERCISES } from '../../engine/exercises';
import { t } from '../../i18n';
import type { Routine } from '../../state/routines';
import { routineEquipment, routinePhoto } from '../public/catalog';

/** Without steps that name an exercise this version does not have (an old or imported backup). */
export const knownSteps = (routine: Routine): Routine => ({
  ...routine,
  steps: routine.steps.filter((s) => EXERCISES.some((e) => e.id === s.exerciseId)),
});

export const exerciseCount = (n: number) => (n === 1 ? t('1 exercise') : t('{n} exercises', { n }));

/** What a routine card shows. */
export function cardFacts(routine: Routine) {
  const { steps } = knownSteps(routine);
  return {
    title: t(routine.name),
    meta: [exerciseCount(steps.length), ...(routine.builtIn ? [routineEquipment(routine)] : [])],
    // no steps left: the card falls back to its icon
    photoId: steps.length ? routinePhoto({ ...routine, steps }) : '',
  };
}
