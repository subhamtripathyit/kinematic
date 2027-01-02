/** The training level routines are sized for: a summary row that opens the six choices. */
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { LEVELS, levelInfo, type Level } from '../../engine/exercises/levels';
import { t } from '../../i18n';
import { cn } from '../ui/cn';

interface Props {
  /** undefined = not picked yet, so the choices start open */
  level?: Level;
  onChange: (level: Level) => void;
}

export function LevelSelect({ level, onChange }: Props) {
  const [open, setOpen] = useState(level === undefined);
  const current = level ? levelInfo(level) : null;

  return (
    <div className="rounded-card bg-panel">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-16 w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">
            {current ? `${t('Level {n}', { n: current.id })} · ${t(current.name)}` : t('Pick your level so routines fit you')}
          </span>
          {current && (
            <span className="block text-caption text-dim">
              {t(current.experience)}. {t(current.effect)}
            </span>
          )}
        </span>
        <span className="flex items-center gap-1 text-button font-bold text-accent">
          {open ? t('Close') : t('Change')}
          <ChevronRight aria-hidden className={cn('size-4 transition-transform', open && 'rotate-90')} />
        </span>
      </button>

      {open && (
        <div className="space-y-3 border-t p-4">
          <div role="radiogroup" aria-label={t('Your level')} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={l.id === level}
                onClick={() => {
                  onChange(l.id);
                  setOpen(false);
                }}
                className={cn('rounded-control border p-3 text-left', l.id === level ? 'border-accent bg-canvas' : 'bg-canvas hover:border-accent')}
              >
                <span className="block font-bold">
                  {l.id}. {t(l.name)}
                </span>
                <span className="block text-caption text-dim">{t(l.experience)}</span>
                <span className="mt-1 block text-caption">{t(l.effect)}</span>
              </button>
            ))}
          </div>
          <p className="text-caption text-dim">
            {t('Experience means training regularly, about 3 times a week. Pick what feels right; you can change it anytime. Levels apply to routines only.')}
          </p>
        </div>
      )}
    </div>
  );
}
