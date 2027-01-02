/** "/app/exercises/map": pick a muscle group on the figure and see its exercises. */
import { useSearchParams } from 'react-router-dom';
import { ExerciseCard } from '../../components/exercise/ExerciseCard';
import { MuscleMap } from '../../components/exercise/MuscleMap';
import { PageHeader } from '../../components/layout/PageHeader';
import { ButtonLink } from '../../components/ui/Button';
import { PickRow } from '../../components/ui/PickRow';
import { CATEGORIES, type Category } from '../../engine/exercises';
import { t } from '../../i18n';
import { BackLink } from '../public/BackLink';
import { equipmentLabel } from '../public/catalog';
import { findExercises, muscleLabel } from './library';

export function MuscleMapPage() {
  const [params, setParams] = useSearchParams();
  const muscle: Category = CATEGORIES.find((c) => c.id === params.get('muscle'))?.id ?? 'legs';
  const select = (next: Category) => setParams({ muscle: next }, { replace: true });
  const matches = findExercises({ muscle, equipment: 'all', query: '' });

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <BackLink to="/app/exercises" always />
      <div className="space-y-3">
        <PageHeader title={t('Muscle map')} />
        <p className="text-dim">{t('Select a muscle group to find exercises.')}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-10">
        <MuscleMap selected={muscle} onSelect={select} label={muscleLabel} />
        <div className="space-y-4">
          <PickRow
            label={t('Muscle group')}
            value={muscle}
            onChange={(e) => select(e.target.value as Category)}
            options={CATEGORIES.map((c) => ({ value: c.id, label: muscleLabel(c.id) }))}
          />
          <ul className="space-y-3">
            {matches.map((e) => (
              <li key={e.id}>
                <ExerciseCard to={`/app/exercises/${e.id}`} title={t(e.name)} meta={[equipmentLabel(e)]} photoId={e.id} variant="row" imageClassName="h-22 w-25 shrink-0" chevron />
              </li>
            ))}
          </ul>
          <ButtonLink to={`/app/exercises?muscle=${muscle}`} size="lg" block>
            {t('Show exercises')}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
