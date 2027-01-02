/** "/app/exercises": every exercise, filtered by chips, search or the filter dialog, with a quick start on phones. */
import { Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ExerciseCard } from '../../components/exercise/ExerciseCard';
import { ExercisePhoto } from '../../components/exercise/ExercisePhoto';
import { Button, ButtonLink } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { cn } from '../../components/ui/cn';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { PickRow } from '../../components/ui/PickRow';
import { EXERCISES, getExercise } from '../../engine/exercises';
import { t } from '../../i18n';
import { recentExerciseIds } from '../../state/dashboard';
import { loadHistory } from '../../state/history';
import { categoryLabel, kindLabel } from '../public/catalog';
import {
  EQUIPMENT,
  equipmentName,
  filterParams,
  findComingSoon,
  findExercises,
  muscleLabel,
  MUSCLES,
  readFilters,
  type Equipment,
  type Filters,
  type Muscle,
} from './library';

/** The chips set one filter and clear the other. */
const CHIPS: Pick<Filters, 'muscle' | 'equipment'>[] = [
  { muscle: 'all', equipment: 'all' },
  { muscle: 'legs', equipment: 'all' },
  { muscle: 'upper', equipment: 'all' },
  { muscle: 'core', equipment: 'all' },
  { muscle: 'cardio', equipment: 'all' },
  { muscle: 'all', equipment: 'bodyweight' },
  { muscle: 'all', equipment: 'gym' },
];

function FilterDialog({ value, onClose, onApply }: { value: Filters; onClose: () => void; onApply: (next: Filters) => void }) {
  const [draft, setDraft] = useState(value);
  return (
    <Modal open title={t('Filters')} onClose={onClose}>
      <div className="space-y-3">
        <PickRow
          onCard
          label={t('Muscle group')}
          value={draft.muscle}
          onChange={(e) => setDraft({ ...draft, muscle: e.target.value as Muscle })}
          options={MUSCLES.map((m) => ({ value: m, label: muscleLabel(m) }))}
        />
        <PickRow
          onCard
          label={t('Equipment')}
          value={draft.equipment}
          onChange={(e) => setDraft({ ...draft, equipment: e.target.value as Equipment })}
          options={EQUIPMENT.map((q) => ({ value: q, label: equipmentName(q) }))}
        />
      </div>
      <Button size="lg" block onClick={() => onApply(draft)}>
        {t('Show matches')}
      </Button>
    </Modal>
  );
}

export function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const [dialog, setDialog] = useState(false);
  // the last exercise done, or squat before the first workout
  const [quickId] = useState(() => recentExerciseIds(loadHistory(), 1, (id) => EXERCISES.some((e) => e.id === id))[0] ?? 'squat');
  const show = (next: Filters) => setParams(filterParams(next), { replace: true });

  const exercises = findExercises(filters);
  const soon = findComingSoon(filters);

  return (
    <>
      {/* desktop frames have no search; it stays there only while something is typed */}
      <div className={cn('flex min-h-14 items-center gap-2 rounded-card bg-panel pl-4 pr-1.5 focus-within:ring-2 focus-within:ring-accent', !filters.query && 'lg:hidden')}>
        <Search aria-hidden className="size-5 shrink-0 text-dim" />
        <input
          type="search"
          value={filters.query}
          onChange={(e) => show({ ...filters, query: e.target.value })}
          placeholder={t('Search exercises')}
          aria-label={t('Search exercises')}
          className="h-11 min-w-0 flex-1 outline-none placeholder:text-dim"
        />
        <Button variant="secondary" size="sm" onClick={() => setDialog(true)}>
          {t('Filters')}
        </Button>
      </div>

      {/* one scrolling row on phones, with the way to the map always in view */}
      <div className="flex items-start gap-2">
        {/* the padding keeps focus outlines from being cut off by the scrolling box */}
        <div role="group" aria-label={t('Filter')} className="-m-1.5 flex min-w-0 gap-2 overflow-x-auto p-1.5 [scrollbar-width:none] sm:flex-wrap">
          {CHIPS.map((chip) => (
            <Chip
              key={`${chip.muscle}-${chip.equipment}`}
              selected={chip.muscle === filters.muscle && chip.equipment === filters.equipment}
              onClick={() => show({ ...chip, query: filters.query })}
              className="sm:min-w-20"
            >
              {chip.equipment !== 'all' ? equipmentName(chip.equipment) : muscleLabel(chip.muscle)}
            </Chip>
          ))}
        </div>
        <Link
          to={`/app/exercises/map${filters.muscle === 'all' || filters.muscle === 'upper' ? '' : `?muscle=${filters.muscle}`}`}
          className="grid min-h-8 shrink-0 place-items-center rounded-full border bg-panel px-5 text-caption font-semibold hover:text-accent pointer-coarse:min-h-11 sm:min-w-20"
        >
          {t('Map')}
        </Link>
      </div>

      {exercises.length + soon.length === 0 ? (
        <EmptyState
          icon={Search}
          title={t('No exercises match')}
          action={
            <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>
              {t('Clear filters')}
            </Button>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {exercises.map((e) => (
            <li key={e.id}>
              <ExerciseCard to={`/app/exercises/${e.id}`} title={t(e.name)} meta={[categoryLabel(e), kindLabel(e)]} photoId={e.id} />
            </li>
          ))}
          {soon.map((c) => (
            <li key={c.name} className="flex items-center overflow-hidden rounded-card border border-dashed sm:block">
              <ExercisePhoto exerciseId="" className="h-24 w-28 shrink-0 opacity-50 sm:aspect-[2.2] sm:h-auto sm:w-full" />
              <div className="min-w-0 flex-1 px-4 py-3 sm:p-4">
                <h3 className="text-lg font-bold text-dim">{t(c.name)}</h3>
                <p className="text-sm text-dim">{t('Coming soon')}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 mt-auto lg:hidden">
        <ButtonLink to={`/app/workout/setup/${quickId}`} size="lg" block>
          {t('Quick start')} <span className="px-1">/</span> {t(getExercise(quickId).name)}
        </ButtonLink>
      </div>

      {dialog && (
        <FilterDialog
          value={filters}
          onClose={() => setDialog(false)}
          onApply={(next) => {
            show(next);
            setDialog(false);
          }}
        />
      )}
    </>
  );
}
