/** The exercises of one routine with their targets, and the rest between them. */
import { getExercise } from '../../engine/exercises';
import { t } from '../../i18n';
import { stepSummary } from '../../pages/public/catalog';
import type { Routine } from '../../state/routines';
import { ExerciseCard } from '../exercise/ExerciseCard';

interface Props {
  /** steps must name known exercises */
  routine: Routine;
  /** where an exercise leads: the public guide or the app's page */
  base: '/exercises' | '/app/exercises';
}

export function RoutineSteps({ routine, base }: Props) {
  return (
    <>
      <ol className="space-y-3">
        {routine.steps.map((step, i) => (
          <li key={i}>
            <ExerciseCard
              to={`${base}/${step.exerciseId}`}
              title={t(getExercise(step.exerciseId).name)}
              meta={[stepSummary(step)]}
              photoId={step.exerciseId}
              variant="row"
              imageClassName="h-22 w-25 shrink-0"
              chevron
            />
          </li>
        ))}
      </ol>
      <p className="flex items-center justify-between gap-4 rounded-card bg-panel p-4 font-semibold">
        {t('Rest between exercises')}
        <span className="whitespace-nowrap text-button font-bold text-accent">{t('{n} sec', { n: routine.restBetweenSec })}</span>
      </p>
    </>
  );
}
