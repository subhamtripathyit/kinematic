/** "/workouts": the built-in routines. */
import { ExerciseCard } from '../../components/exercise/ExerciseCard';
import { PageContainer } from '../../components/layout/PageContainer';
import { PageHeader } from '../../components/layout/PageHeader';
import { FilterChips, useGroup } from '../../components/public/FilterChips';
import { ButtonLink } from '../../components/ui/Button';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useStartPath } from '../../hooks/useStartPath';
import { t } from '../../i18n';
import { BUILT_IN_ROUTINES } from '../../state/routines';
import { ROUTINE_GROUPS, routineInGroup, routinePhoto } from './catalog';

export default function WorkoutsPage() {
  const [group, setGroup] = useGroup(ROUTINE_GROUPS);
  const startPath = useStartPath('/app/routines');
  usePageMeta(t('Workouts'), t('Ready-made bodyweight and gym routines with sets, reps and rest, adjusted to six training levels.'));

  return (
    <PageContainer className="space-y-6 sm:space-y-8">
      <PageHeader title={t('Workouts')} />
      <FilterChips groups={ROUTINE_GROUPS} value={group} onChange={setGroup} />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {BUILT_IN_ROUTINES.filter((r) => routineInGroup(r, group)).map((r) => (
          <li key={r.id}>
            <ExerciseCard to={`/workouts/${r.id}`} title={t(r.name)} meta={[t('{n} exercises', { n: r.steps.length })]} photoId={routinePhoto(r)} />
          </li>
        ))}
      </ul>
      <ButtonLink to={startPath} size="lg" className="w-full sm:w-auto">
        {t('Get started')}
      </ButtonLink>
    </PageContainer>
  );
}
