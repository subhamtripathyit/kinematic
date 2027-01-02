/** "/app/exercises/:exerciseId": photo, form demonstration and camera setup, then on to workout setup. */
import { useParams } from 'react-router-dom';
import { ExercisePhoto, hasPhoto } from '../../components/exercise/ExercisePhoto';
import { ThemedDemo } from '../../components/exercise/ThemedDemo';
import { PageHeader } from '../../components/layout/PageHeader';
import { ButtonLink } from '../../components/ui/Button';
import { cn } from '../../components/ui/cn';
import { Eyebrow } from '../../components/ui/Eyebrow';
import { EXERCISES, isHold } from '../../engine/exercises';
import { t } from '../../i18n';
import { BackLink } from '../public/BackLink';
import { categoryLabel, equipmentLabel } from '../public/catalog';
import { NotFound } from '../NotFoundPage';

export function ExerciseDetailPage() {
  const { exerciseId } = useParams();
  const exercise = EXERCISES.find((e) => e.id === exerciseId);
  if (!exercise) return <NotFound />;
  const photo = hasPhoto(exercise.id);

  return (
    <div className={cn('mx-auto flex w-full flex-1 flex-col gap-6', photo ? 'max-w-2xl lg:max-w-5xl' : 'max-w-2xl')}>
      <BackLink to="/app/exercises" always />
      <PageHeader title={t(exercise.name)} />
      <div className={cn('space-y-6', photo && 'lg:grid lg:grid-cols-2 lg:items-start lg:gap-8 lg:space-y-0')}>
        {photo && <ExercisePhoto exerciseId={exercise.id} eager className="aspect-[1.32] w-full rounded-card" />}
        <div className="space-y-6">
          <Eyebrow>
            {categoryLabel(exercise)} <span className="px-2">/</span> {equipmentLabel(exercise)}
            {isHold(exercise) && (
              <>
                <span className="px-2">/</span> {t('Timed hold')}
              </>
            )}
          </Eyebrow>
          <section className="space-y-3">
            <h2 className="text-heading font-bold tracking-tight">{t('How to do it')}</h2>
            <ThemedDemo exerciseId={exercise.id} />
          </section>
          <section className="space-y-3">
            <h2 className="text-heading font-bold tracking-tight">{t('Camera setup')}</h2>
            <p className="font-semibold">{exercise.cameraView === 'side' ? t('Side view') : t('Front view')}</p>
            <p className="text-dim">{t(exercise.setupHint)}</p>
          </section>
        </div>
      </div>
      {/* stays in reach on phones, above the tab bar */}
      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 mt-auto lg:static">
        <ButtonLink to={`/app/workout/setup/${exercise.id}`} size="lg" block>
          {t('Set up workout')}
        </ButtonLink>
      </div>
    </div>
  );
}
