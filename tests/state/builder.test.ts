/** Checks the routine builder: reordering, changing exercise and what is allowed to be saved. */
import { describe, expect, it } from 'vitest';
import { buildRoutine, draftSteps, moveStep, newStep, withExercise, type Draft } from '../../src/pages/app/builder';
import { BUILT_IN_ROUTINES } from '../../src/state/routines';

const draft = (over: Partial<Draft> = {}): Draft => ({ name: ' Monday ', description: ' ', restBetweenSec: 90, steps: [newStep()], ...over });
const errorOf = (d: Draft) => {
  const result = buildRoutine(d, 'r1');
  return 'error' in result ? result.error : '';
};

describe('routine builder', () => {
  it('saves a trimmed routine with fixed plans', () => {
    expect(buildRoutine(draft(), 'r1')).toEqual({
      routine: {
        id: 'r1',
        name: 'Monday',
        description: undefined,
        restBetweenSec: 90,
        steps: [{ exerciseId: 'squat', plan: { mode: 'plan', sets: 3, target: 10, restSec: 60 } }],
      },
    });
  });

  it('explains what is wrong', () => {
    expect(errorOf(draft({ name: '  ' }))).toBe('Give your routine a name.');
    expect(errorOf(draft({ steps: [] }))).toBe('Add at least one exercise.');
    expect(errorOf(draft({ steps: Array.from({ length: 16 }, newStep) }))).toBe('A routine can have at most 15 exercises.');
    expect(errorOf(draft({ steps: [{ ...newStep(), sets: '11' }] }))).toContain('sets must be');
    expect(errorOf(draft({ steps: [{ ...newStep(), target: '2.5' }] }))).toContain('reps must be');
  });

  it('points at the step that is wrong', () => {
    const bad = { ...newStep(), target: '' };
    expect(buildRoutine(draft({ steps: [newStep(), bad] }), 'r1')).toMatchObject({ step: bad.key });
  });

  it('resets the target when a counted exercise becomes a timed one', () => {
    expect(withExercise(newStep(), 'plank').target).toBe('30');
    expect(withExercise({ ...newStep(), target: '12' }, 'lunge').target).toBe('12');
  });

  it('reorders steps and ignores moves off either end', () => {
    const steps = [newStep(), newStep(), newStep()];
    const [a, b, c] = steps;
    expect(moveStep(steps, 0, 2)).toEqual([b, c, a]);
    expect(moveStep(steps, 2, 1)).toEqual([a, c, b]);
    expect(moveStep(steps, 0, -1)).toBe(steps);
    expect(moveStep(steps, 2, 3)).toBe(steps);
  });

  it('drops steps for exercises it does not know', () => {
    const routine = BUILT_IN_ROUTINES[0];
    const unknown = { ...routine, steps: [...routine.steps, { exerciseId: 'gone', plan: routine.steps[0].plan }] };
    expect(draftSteps(unknown)).toHaveLength(routine.steps.length);
  });
});
