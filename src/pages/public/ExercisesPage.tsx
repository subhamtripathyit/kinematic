/** "/exercises": every exercise in the app, filtered by body area or equipment. */
import { ExerciseCard } from '../../components/exercise/ExerciseCard';
import { PageContainer } from '../../components/layout/PageContainer';
import { PageHeader } from '../../components/layout/PageHeader';
import { FilterChips, useGroup } from '../../components/public/FilterChips';
import { usePageMeta } from '../../hooks/usePageMeta';
import { t } from '../../i18n';
import { categoryLabel, EXERCISE_GROUPS, inGroup, kindLabel, ORDERED_EXERCISES } from './catalog';

export default function ExercisesPage() {
  const [group, setGroup] = useGroup(EXERCISE_GROUPS);
  usePageMeta(t('Exercises'), t('Guides for every exercise Kinematic can coach: how to do it, common mistakes and where to put your camera.'));

  return (
    <PageContainer className="space-y-6 sm:space-y-8">
      <PageHeader title={t('Exercises')} />
      <FilterChips groups={EXERCISE_GROUPS} value={group} onChange={setGroup} />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {ORDERED_EXERCISES.filter((e) => inGroup(e, group)).map((e) => (
          <li key={e.id}>
            <ExerciseCard to={`/exercises/${e.id}`} title={t(e.name)} meta={[categoryLabel(e), kindLabel(e)]} photoId={e.id} />
          </li>
        ))}
      </ul>
    </PageContainer>
  );
}
