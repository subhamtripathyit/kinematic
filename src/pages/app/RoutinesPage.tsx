/** "/app/routines": built-in routines sized for the saved level, your own, and the way to build one. */
import { ExerciseCard } from '../../components/exercise/ExerciseCard';
import { FilterChips, useGroup } from '../../components/public/FilterChips';
import { LevelSelect } from '../../components/routine/LevelSelect';
import { ButtonLink } from '../../components/ui/Button';
import { Eyebrow } from '../../components/ui/Eyebrow';
import { t } from '../../i18n';
import { useAppState } from '../../routes/AppState';
import { BUILT_IN_ROUTINES, suitsLevel, type Routine } from '../../state/routines';
import { ROUTINE_GROUPS, routineInGroup } from '../public/catalog';
import { cardFacts } from './routines';

function RoutineList({ routines }: { routines: Routine[] }) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {routines.map((r) => (
        <li key={r.id}>
          <ExerciseCard to={`/app/routines/${r.id}`} {...cardFacts(r)} />
        </li>
      ))}
    </ul>
  );
}

export function RoutinesPage() {
  const { settings, updateSettings, customRoutines } = useAppState();
  const [group, setGroup] = useGroup(ROUTINE_GROUPS);
  const level = settings.routineLevel ?? 3;

  const shown = BUILT_IN_ROUTINES.filter((r) => routineInGroup(r, group));
  const recommended = shown.filter((r) => suitsLevel(r, level));
  const others = shown.filter((r) => !suitsLevel(r, level));

  return (
    <>
      <p className="text-dim lg:hidden">{t('Find a session that fits your day.')}</p>
      <LevelSelect level={settings.routineLevel} onChange={(routineLevel) => updateSettings({ routineLevel })} />
      <FilterChips groups={ROUTINE_GROUPS} value={group} onChange={setGroup} />

      <section className="space-y-3">
        <Eyebrow>{t('Recommended for level {n}', { n: level })}</Eyebrow>
        {recommended.length ? <RoutineList routines={recommended} /> : <p className="text-dim">{t('No routine of this kind is recommended for your level.')}</p>}
      </section>

      <section className="space-y-3">
        <Eyebrow>{t('My routines')}</Eyebrow>
        {customRoutines.length ? (
          <RoutineList routines={customRoutines} />
        ) : (
          <p className="text-dim">{t("You haven't made any yet. Create one, or open a built-in routine and choose Edit a copy.")}</p>
        )}
        <ButtonLink to="/app/routines/create" size="lg" className="w-full sm:w-auto">
          {t('Create a routine')}
        </ButtonLink>
      </section>

      {others.length > 0 && (
        <section className="space-y-3">
          <Eyebrow>{t('More routines')}</Eyebrow>
          <RoutineList routines={others} />
        </section>
      )}
    </>
  );
}
