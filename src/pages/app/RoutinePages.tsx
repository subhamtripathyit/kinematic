/** Routes for the routine list and the routine builder (new, copy and edit). */
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { t } from '../../i18n';
import { useAppState } from '../../routes/AppState';
import { BUILT_IN_ROUTINES, newRoutineId, type Routine } from '../../state/routines';
import { RoutineEditor } from '../../ui/screens/RoutineEditor';
import { RoutinesScreen } from '../../ui/screens/RoutinesScreen';

const EMPTY_ROUTINE: Routine = { id: '', name: '', steps: [], restBetweenSec: 90 };

export function RoutinesPage() {
  const app = useAppState();
  const navigate = useNavigate();

  const copy = (routine: Routine) => {
    const draft: Routine = {
      ...routine,
      id: '',
      builtIn: undefined,
      name: `${t(routine.name)} ${routine.builtIn ? t('(my version)') : t('(copy)')}`.slice(0, 40),
    };
    navigate('/app/routines/create', { state: { draft } });
  };

  return (
    <RoutinesScreen
      builtIn={BUILT_IN_ROUTINES}
      custom={app.customRoutines}
      onStart={app.startRoutine}
      onNew={() => navigate('/app/routines/create')}
      onEdit={(routine) => navigate(`/app/routines/${routine.id}`)}
      onCopy={copy}
      onDelete={(id) => app.storeRoutines(app.customRoutines.filter((r) => r.id !== id))}
      level={app.settings.routineLevel}
      onLevelChange={(routineLevel) => app.updateSettings({ routineLevel })}
    />
  );
}

function Editor({ initial }: { initial: Routine }) {
  const { saveRoutine } = useAppState();
  const navigate = useNavigate();
  const close = () => navigate('/app/routines', { replace: true });
  return (
    <RoutineEditor
      key={initial.id || 'new'}
      initial={initial}
      onCancel={close}
      onSave={(routine) => {
        saveRoutine({ ...routine, id: routine.id || newRoutineId() });
        close();
      }}
    />
  );
}

export function NewRoutinePage() {
  const { state, key } = useLocation();
  const draft = (state as { draft?: Routine } | null)?.draft;
  return <Editor key={key} initial={draft ?? EMPTY_ROUTINE} />;
}

export function EditRoutinePage() {
  const { customRoutines } = useAppState();
  const { routineId } = useParams();
  const routine = customRoutines.find((r) => r.id === routineId);
  // built-in routines cannot be edited, and deleted ones are gone
  if (!routine) return <Navigate to="/app/routines" replace />;
  return <Editor initial={routine} />;
}
