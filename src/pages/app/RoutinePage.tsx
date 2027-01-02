/** "/app/routines/:routineId": what a routine contains, with start, copy, edit and delete. */
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { RoutineSteps } from '../../components/routine/RoutineSteps';
import { Button, ButtonLink } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { getExercise, isHold } from '../../engine/exercises';
import { t } from '../../i18n';
import { useAppState } from '../../routes/AppState';
import { BUILT_IN_ROUTINES, scaleRoutine } from '../../state/routines';
import { BackLink } from '../public/BackLink';
import { routineEquipment } from '../public/catalog';
import { routineDraft } from './routineDraft';
import { exerciseCount, knownSteps } from './routines';

export function RoutinePage() {
  const { routineId } = useParams();
  const app = useAppState();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const builtIn = BUILT_IN_ROUTINES.find((r) => r.id === routineId);
  const found = builtIn ?? app.customRoutines.find((r) => r.id === routineId);
  // unknown or deleted
  if (!found) return <Navigate to="/app/routines" replace />;

  const level = app.settings.routineLevel ?? 3;
  // built-in routines are sized for the level; your own stay as you wrote them
  const routine = builtIn ? scaleRoutine(builtIn, level, (id) => isHold(getExercise(id))) : knownSteps(found);
  const empty = routine.steps.length === 0;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <BackLink to="/app/routines" always />
      <div className="space-y-3">
        <PageHeader title={t(routine.name)} />
        <p className="text-dim">
          {builtIn ? routineEquipment(routine) : t('My routines')} <span className="px-2">/</span> {exerciseCount(routine.steps.length)}{' '}
          <span className="px-2">/</span> {t('Level {n}', { n: level })}
        </p>
        {routine.description && <p className="text-dim">{t(routine.description)}</p>}
      </div>
      <RoutineSteps routine={routine} base="/app/exercises" />
      {builtIn && <p className="text-sm text-dim">{t('Sets, reps and rest are adjusted to your level.')}</p>}

      <div className="space-y-3 pt-4">
        {!builtIn && (
          <ButtonLink to={`/app/routines/${routine.id}/edit`} variant="secondary" size="lg" block>
            {t('Edit')}
          </ButtonLink>
        )}
        <ButtonLink to="/app/routines/create" state={{ draft: routineDraft(routine) }} variant="secondary" size="lg" block>
          {builtIn ? t('Edit a copy') : t('Duplicate')}
        </ButtonLink>
        <Button size="lg" block disabled={empty} onClick={() => app.startRoutine(routine)}>
          {t('Start workout')}
        </Button>
        {!builtIn && (
          <Button variant="ghost" block onClick={() => setConfirming(true)}>
            {t('Delete')}
          </Button>
        )}
      </div>

      <Modal open={confirming} title={t('Delete this routine?')} onClose={() => setConfirming(false)}>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            {t('Cancel')}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              app.storeRoutines(app.customRoutines.filter((r) => r.id !== routine.id));
              navigate('/app/routines', { replace: true });
            }}
          >
            {t('Yes, delete')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
