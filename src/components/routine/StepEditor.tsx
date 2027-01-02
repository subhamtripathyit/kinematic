/** One row of the routine builder: drag handle, summary, and the fields once it is opened. */
import { ArrowDown, ArrowUp, ChevronRight, Menu, Trash2 } from 'lucide-react';
import type { PointerEvent } from 'react';
import { exercisesByCategory, getExercise } from '../../engine/exercises';
import { t } from '../../i18n';
import { isHoldId, REST_OPTIONS, withExercise, type DraftStep } from '../../pages/app/builder';
import { Button } from '../ui/Button';
import { cn } from '../ui/cn';
import { SelectField } from '../ui/SelectField';
import { TextField } from '../ui/TextField';

interface Props {
  step: DraftStep;
  index: number;
  count: number;
  open: boolean;
  dragging: boolean;
  onToggle: () => void;
  onChange: (next: DraftStep) => void;
  onMove: (to: number) => void;
  onRemove: () => void;
  onDragStart: () => void;
}

export function StepEditor({ step, index, count, open, dragging, onToggle, onChange, onMove, onRemove, onDragStart }: Props) {
  const hold = isHoldId(step.exerciseId);
  const name = t(getExercise(step.exerciseId).name);

  const grab = (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    onDragStart();
  };

  return (
    <li data-step={step.key} className={cn('rounded-card bg-panel', dragging && 'ring-2 ring-accent')}>
      <div className="flex items-center">
        <button
          type="button"
          onPointerDown={grab}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            onMove(index + (e.key === 'ArrowUp' ? -1 : 1));
          }}
          aria-label={t('Reorder {name}: drag, or press the up and down arrow keys', { name })}
          className="grid min-h-14 w-12 shrink-0 cursor-grab touch-none place-items-center text-dim"
        >
          <Menu aria-hidden className="size-4" />
        </button>
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 py-2 pr-4 text-left">
          <span className="min-w-0 flex-1 font-semibold">{name}</span>
          <span className="whitespace-nowrap text-button font-bold text-accent">
            {step.sets || '–'} × {step.target || '–'}
            {hold ? 's' : ''}
          </span>
          <ChevronRight aria-hidden className={cn('size-4 shrink-0 text-accent transition-transform', open && 'rotate-90')} />
        </button>
      </div>

      {open && (
        <div className="space-y-3 border-t p-4">
          <SelectField
            onCard
            label={t('Exercise')}
            value={step.exerciseId}
            onChange={(e) => onChange(withExercise(step, e.target.value))}
            options={exercisesByCategory().map((g) => ({
              label: t(g.label),
              options: g.exercises.map((ex) => ({ value: ex.id, label: ex.kind === 'hold' ? `${t(ex.name)} (${t('Timed hold')})` : t(ex.name) })),
            }))}
          />
          {/* rest gets its own row on phones: its value does not fit a third of the width */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <TextField onCard label={t('Sets')} type="number" inputMode="numeric" min={1} max={10} value={step.sets} onChange={(e) => onChange({ ...step, sets: e.target.value })} />
            <TextField onCard label={hold ? t('Seconds') : t('Reps')} type="number" inputMode="numeric" value={step.target} onChange={(e) => onChange({ ...step, target: e.target.value })} />
            <SelectField
              onCard
              className="col-span-2 sm:col-span-1"
              label={t('Rest')}
              value={String(step.restSec)}
              onChange={(e) => onChange({ ...step, restSec: Number(e.target.value) })}
              options={REST_OPTIONS.map((sec) => ({ value: String(sec), label: t('{n} sec', { n: sec }) }))}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" disabled={index === 0} onClick={() => onMove(index - 1)}>
              <ArrowUp aria-hidden className="size-4" />
              {t('Move up')}
            </Button>
            <Button variant="secondary" size="sm" disabled={index === count - 1} onClick={() => onMove(index + 1)}>
              <ArrowDown aria-hidden className="size-4" />
              {t('Move down')}
            </Button>
            <Button variant="ghost" size="sm" className="ml-auto" onClick={onRemove}>
              <Trash2 aria-hidden className="size-4" />
              {t('Remove')}
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}
