/** "/workouts/:workoutId": the exercises, targets and rest of one built-in routine, sized for the saved level. */
import { useParams } from 'react-router-dom';
import { useAuth } from '../../cloud/AuthGate';
import { ExerciseCard } from '../../components/exercise/ExerciseCard';
import { PageContainer } from '../../components/layout/PageContainer';
import { PageHeader } from '../../components/layout/PageHeader';
import { TryLink } from '../../components/public/TryLink';
import { ButtonLink } from '../../components/ui/Button';
import { getExercise, isHold } from '../../engine/exercises';
import { usePageMeta } from '../../hooks/usePageMeta';
import { t } from '../../i18n';
import { BUILT_IN_ROUTINES, scaleRoutine, type Routine } from '../../state/routines';
import { loadSettings } from '../../state/settings';
import { routineDraft } from '../app/routineDraft';
import { BackLink } from './BackLink';
import { routineEquipment, stepSummary } from './catalog';
import { Missing } from './Missing';

function Details({ routine }: { routine: Routine }) {
  const { status } = useAuth();
  // the same sizing the app applies when the routine is started
  const level = loadSettings().routineLevel ?? 3;
  const scaled = scaleRoutine(routine, level, (id) => isHold(getExercise(id)));
  const name = t(routine.name);
  usePageMeta(name, t(routine.description ?? ''));

  return (
    <PageContainer className="max-w-2xl! space-y-6 lg:px-5!">
      <BackLink to="/workouts" />
      <div className="space-y-3">
        <PageHeader title={name} />
        <p className="text-dim">
          {routineEquipment(routine)} <span className="px-2">/</span> {t('{n} exercises', { n: routine.steps.length })} <span className="px-2">/</span> {t('Level {n}', { n: level })}
        </p>
        {routine.description && <p className="text-dim">{t(routine.description)}</p>}
      </div>
      <ol className="space-y-3">
        {scaled.steps.map((step, i) => (
          <li key={i}>
            <ExerciseCard
              to={`/exercises/${step.exerciseId}`}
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
        <span className="whitespace-nowrap text-button font-bold text-accent">{t('{n} sec', { n: scaled.restBetweenSec })}</span>
      </p>
      <p className="text-sm text-dim">{t('Sets, reps and rest are adjusted to your level.')}</p>
      <div className="space-y-3 pt-4">
        {/* the builder receives the copy through navigation state, which a sign-in would lose */}
        {status !== 'out' && (
          <ButtonLink to="/app/routines/create" state={{ draft: routineDraft(scaled) }} variant="secondary" size="lg" block>
            {t('Edit a copy')}
          </ButtonLink>
        )}
        <TryLink to="/app/routines" label={t('Start workout')} size="lg" block />
      </div>
    </PageContainer>
  );
}

export default function WorkoutDetailPage() {
  const { workoutId } = useParams();
  const routine = BUILT_IN_ROUTINES.find((r) => r.id === workoutId);
  return routine ? <Details routine={routine} /> : <Missing to="/workouts" label={t('Browse workouts')} />;
}
