/** Checks calorie estimates shown after a routine. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RoutineSummaryScreen } from '../../src/ui/screens/RoutineSummaryScreen';
import { emptyTotals, type SessionSummary } from '../../src/state/session';

const squatResult: SessionSummary = {
  id: 'squat-1',
  date: '2026-01-01T00:00:00.000Z',
  exerciseId: 'squat',
  exerciseName: 'Squat',
  kind: 'reps',
  plan: { mode: 'plan', sets: 2, target: 10, restSec: 30 },
  durationSec: 45,
  sets: [],
  totals: { ...emptyTotals(), reps: 10 },
};

describe('routine summary', () => {
  it.each([true, false])('shows estimated calories when completed is %s', (completed) => {
    const html = renderToStaticMarkup(createElement(RoutineSummaryScreen, {
      routineName: 'Demo routine',
      totalExercises: 2,
      results: [squatResult],
      completed,
      onDone: () => {},
      onHistory: () => {},
    }));
    expect(html).toContain('3.2 kcal');
    expect(html).toContain('Estimated calories');
  });
});
