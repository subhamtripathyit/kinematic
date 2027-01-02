/** The routine builder's draft: editable steps, reordering and the checks made before saving. */
import { EXERCISES, getExercise, isHold } from '../../engine/exercises';
import { t } from '../../i18n';
import type { Routine } from '../../state/routines';
import { charCount } from '../../state/textLimit';

export interface DraftStep {
  /** identifies a row even when exercises repeat or move */
  key: string;
  exerciseId: string;
  /** text while it is being typed */
  sets: string;
  target: string;
  restSec: number;
}

export const REST_OPTIONS = [0, 30, 45, 60, 90, 120, 180, 240, 300];
export const NAME_MAX = 40;
export const DESCRIPTION_MAX = 100;
const MAX_STEPS = 15;

export const isHoldId = (id: string) => isHold(getExercise(id));

let keys = 0;
const nextKey = () => `step-${++keys}`;

/** The starting draft. Steps naming an exercise this version does not have are left out. */
export const draftSteps = (routine: Routine): DraftStep[] =>
  routine.steps
    .filter((s) => EXERCISES.some((e) => e.id === s.exerciseId))
    .map((s) => ({ key: nextKey(), exerciseId: s.exerciseId, sets: String(s.plan.sets), target: String(s.plan.target), restSec: s.plan.restSec }));

export const newStep = (): DraftStep => ({ key: nextKey(), exerciseId: 'squat', sets: '3', target: '10', restSec: 60 });

/** Another exercise for a step. Switching between counted and timed resets the target to a sensible one. */
export function withExercise(step: DraftStep, exerciseId: string): DraftStep {
  const hold = isHoldId(exerciseId);
  return { ...step, exerciseId, ...(hold === isHoldId(step.exerciseId) ? {} : { target: hold ? '30' : '10' }) };
}

/** Moves one step to another position. Out-of-range moves change nothing. */
export function moveStep(steps: DraftStep[], from: number, to: number): DraftStep[] {
  if (from < 0 || from >= steps.length || to < 0 || to >= steps.length || from === to) return steps;
  const next = [...steps];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export interface Draft {
  name: string;
  description: string;
  restBetweenSec: number;
  steps: DraftStep[];
}

/** The routine to save, or what is wrong and at which step. */
export function buildRoutine(draft: Draft, id: string): { routine: Routine } | { error: string; step?: string } {
  const name = draft.name.trim();
  if (!name) return { error: t('Give your routine a name.') };
  if (charCount(name) > NAME_MAX) return { error: t('Keep the name under 40 characters.') };
  if (draft.steps.length === 0) return { error: t('Add at least one exercise.') };
  if (draft.steps.length > MAX_STEPS) return { error: t('A routine can have at most 15 exercises.') };

  for (const [i, s] of draft.steps.entries()) {
    const sets = Number(s.sets);
    const target = Number(s.target);
    const hold = isHoldId(s.exerciseId);
    if (!Number.isInteger(sets) || sets < 1 || sets > 10) {
      return { error: t('Exercise {n}: sets must be a whole number from 1 to 10.', { n: i + 1 }), step: s.key };
    }
    const [min, max] = hold ? [5, 600] : [1, 100];
    if (!Number.isInteger(target) || target < min || target > max) {
      return {
        error: t('Exercise {n}: {what} must be a whole number from {min} to {max}.', { n: i + 1, what: hold ? t('seconds') : t('reps'), min, max }),
        step: s.key,
      };
    }
  }

  return {
    routine: {
      id,
      name,
      description: draft.description.trim() || undefined,
      restBetweenSec: draft.restBetweenSec,
      steps: draft.steps.map((s) => ({
        exerciseId: s.exerciseId,
        plan: { mode: 'plan', sets: Number(s.sets), target: Number(s.target), restSec: s.restSec },
      })),
    },
  };
}
