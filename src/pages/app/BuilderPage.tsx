/** "/app/routines/create" and "/app/routines/:routineId/edit": build, copy or change your own routine. */
import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { StepEditor } from '../../components/routine/StepEditor';
import { Button } from '../../components/ui/Button';
import { SelectField } from '../../components/ui/SelectField';
import { TextField } from '../../components/ui/TextField';
import { t } from '../../i18n';
import { useAppState } from '../../routes/AppState';
import { newRoutineId, type Routine } from '../../state/routines';
import { charCount, clipChars } from '../../state/textLimit';
import { BackLink } from '../public/BackLink';
import { buildRoutine, DESCRIPTION_MAX, draftSteps, moveStep, NAME_MAX, newStep, REST_OPTIONS, type DraftStep } from './builder';

const EMPTY: Routine = { id: '', name: '', steps: [], restBetweenSec: 90 };

function Builder({ initial, back }: { initial: Routine; back: string }) {
  const { saveRoutine } = useAppState();
  const navigate = useNavigate();
  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description ?? '');
  const [restBetweenSec, setRestBetween] = useState(initial.restBetweenSec);
  const [steps, setSteps] = useState<DraftStep[]>(() => draftSteps(initial));
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const change = (next: DraftStep[]) => {
    setSteps(next);
    setError(null);
  };

  // While a handle is held, the row under the pointer gives up its place. Pointer events cover mouse and touch.
  useEffect(() => {
    if (!dragKey) return;
    const move = (e: PointerEvent) => {
      const over = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-step]')?.dataset.step;
      if (!over || over === dragKey) return;
      setSteps((list) =>
        moveStep(
          list,
          list.findIndex((s) => s.key === dragKey),
          list.findIndex((s) => s.key === over),
        ),
      );
    };
    const drop = () => setDragKey(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', drop);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', drop);
      window.removeEventListener('pointercancel', drop);
    };
  }, [dragKey]);

  const save = () => {
    const result = buildRoutine({ name, description, restBetweenSec, steps }, initial.id || newRoutineId());
    if ('error' in result) {
      setError(result.error);
      if (result.step) setOpenKey(result.step);
      return;
    }
    saveRoutine(result.routine);
    navigate('/app/routines', { replace: true });
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6">
      <BackLink to={back} always />
      <PageHeader title={initial.id ? t('Edit routine') : initial.steps.length ? t('Customize routine') : t('Build a routine')} />

      <TextField
        stackedOnPhone
        label={t('Routine name')}
        placeholder={t('e.g. Monday legs')}
        hint={`${charCount(name)}/${NAME_MAX}`}
        value={name}
        onChange={(e) => {
          setName(clipChars(e.target.value, NAME_MAX));
          setError(null);
        }}
      />
      <TextField
        stackedOnPhone
        label={t('Description (optional)')}
        hint={`${charCount(description)}/${DESCRIPTION_MAX}`}
        value={description}
        onChange={(e) => setDescription(clipChars(e.target.value, DESCRIPTION_MAX))}
      />
      <SelectField
        label={t('Rest between exercises')}
        value={String(restBetweenSec)}
        onChange={(e) => setRestBetween(Number(e.target.value))}
        options={REST_OPTIONS.map((sec) => ({ value: String(sec), label: sec === 0 ? t('No rest') : t('{n} seconds', { n: sec }) }))}
      />

      <section className="space-y-3">
        <h2 className="sr-only">{t('Exercises')}</h2>
        <p className="text-dim">{steps.length ? t('Drag exercises to change their order.') : t('No exercises yet.')}</p>
        <ol className="space-y-3">
          {steps.map((step, i) => (
            <StepEditor
              key={step.key}
              step={step}
              index={i}
              count={steps.length}
              open={openKey === step.key}
              dragging={dragKey === step.key}
              onToggle={() => setOpenKey(openKey === step.key ? null : step.key)}
              onChange={(next) => change(steps.map((s) => (s.key === next.key ? next : s)))}
              onMove={(to) => change(moveStep(steps, i, to))}
              onRemove={() => change(steps.filter((s) => s.key !== step.key))}
              onDragStart={() => {
                // closed rows are all the same height, so they swap cleanly
                setOpenKey(null);
                setError(null);
                setDragKey(step.key);
              }}
            />
          ))}
        </ol>
        <Button
          variant="secondary"
          size="lg"
          block
          onClick={() => {
            const step = newStep();
            change([...steps, step]);
            setOpenKey(step.key);
          }}
        >
          {t('Add exercise')}
        </Button>
      </section>

      <div className="mt-auto space-y-3 pt-2">
        {error && (
          <p role="alert" className="font-semibold text-danger">
            {error}
          </p>
        )}
        <Button size="lg" block onClick={save}>
          {t('Save routine')}
        </Button>
      </div>
    </div>
  );
}

export function NewRoutinePage() {
  const { state, key } = useLocation();
  // a copy of another routine arrives in navigation state
  const draft = (state as { draft?: Routine } | null)?.draft;
  return <Builder key={key} initial={draft ?? EMPTY} back="/app/routines" />;
}

export function EditRoutinePage() {
  const { customRoutines } = useAppState();
  const { routineId } = useParams();
  const routine = customRoutines.find((r) => r.id === routineId);
  // built-in routines cannot be edited, and deleted ones are gone
  if (!routine) return <Navigate to="/app/routines" replace />;
  return <Builder key={routine.id} initial={routine} back={`/app/routines/${routine.id}`} />;
}
