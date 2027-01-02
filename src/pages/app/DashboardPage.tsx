/** "/app": a suggested routine, this week against the goal, the streak and the last exercises done. */
import { ChevronRight, Dumbbell } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { WeekChart } from '../../components/dashboard/WeekChart';
import { ExerciseCard } from '../../components/exercise/ExerciseCard';
import { ExercisePhoto } from '../../components/exercise/ExercisePhoto';
import { Button, ButtonLink } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { EXERCISES, getExercise, isHold } from '../../engine/exercises';
import { t } from '../../i18n';
import { useAppState } from '../../routes/AppState';
import { loadBody } from '../../state/body';
import { featuredRoutine, recentExerciseIds, weekActivity, weighInDue } from '../../state/dashboard';
import { loadHistory } from '../../state/history';
import { currentStreak, workoutsThisWeek } from '../../state/progress';
import { scaleRoutine, type Routine } from '../../state/routines';
import type { WorkoutPlan } from '../../state/workoutSession';
import { categoryLabel, routineEquipment, routinePhoto } from '../public/catalog';

const known = (id: string) => EXERCISES.some((e) => e.id === id);
const days = (n: number) => (n === 1 ? t('1 day') : t('{n} days', { n }));

/** The saved targets for an exercise, as short facts. */
function planFacts(exerciseId: string, plan: WorkoutPlan): string[] {
  if (plan.mode === 'free') return [t('Free workout')];
  const target = isHold(getExercise(exerciseId)) ? t('{n} sec', { n: plan.target }) : t('{n} reps', { n: plan.target });
  return [plan.sets === 1 ? t('1 set') : t('{n} sets', { n: plan.sets }), target];
}

/** The photo is dark in both themes, so the words on it are always white. */
function Featured({ routine, onStart }: { routine: Routine; onStart: () => void }) {
  return (
    <section className="relative flex min-h-63 flex-col justify-end overflow-hidden rounded-card bg-coal lg:min-h-71">
      <div className="absolute inset-0">
        {/* crop near the top, so the head stays in view however wide the card gets */}
        <ExercisePhoto exerciseId={routinePhoto(routine)} eager className="size-full [--wide-focus:0.15]" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-linear-to-r from-black/75 via-black/45 to-black/10" />
      <div className="relative space-y-3 p-5 text-white lg:p-7">
        <h2 className="text-[32px] font-extrabold leading-[1.1] tracking-[-.045em] lg:text-title">
          <Link to={`/app/routines/${routine.id}`} className="hover:underline">
            {t(routine.name)}
          </Link>
        </h2>
        <p className="font-medium">
          {t('{n} exercises', { n: routine.steps.length })} <span className="px-2">/</span> {routineEquipment(routine)}
        </p>
        <Button onClick={onStart} className="min-w-40">
          {t('Start routine')}
        </Button>
      </div>
    </section>
  );
}

const MORE = 'min-h-11 items-center gap-1 font-bold text-accent';

export function DashboardPage() {
  const { settings, planFor, startRoutine } = useAppState();
  const [{ history, body }] = useState(() => ({ history: loadHistory(), body: loadBody() }));
  const level = settings.routineLevel ?? 3;
  // sized for the level, as on the routine pages
  const routine = scaleRoutine(featuredRoutine(level), level, (id) => isHold(getExercise(id)));
  const done = workoutsThisWeek(history);
  const streak = currentStreak(history);
  const goal = settings.weeklyGoal;
  const met = done >= goal ? ' ✓' : '';
  const recent = recentExerciseIds(history, 3, known).map(getExercise);

  return (
    <>
      <p className="text-dim lg:hidden">
        {done === 0 ? t('No workouts yet this week.') : done === 1 ? t('You have trained 1 day this week.') : t('You have trained {n} days this week.', { n: done })}
      </p>

      {weighInDue(body) && (
        <Link to="/app/body" className="rounded-card border border-rule bg-panel p-4 font-semibold hover:border-accent">
          {t('⚖️ Time for a weigh-in. Log your weight →')}
        </Link>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20.5rem] lg:gap-6">
        <Featured routine={routine} onStart={() => startRoutine(routine)} />

        <Card className="hidden space-y-5 lg:block">
          <div>
            <h2 className="text-lg font-bold">{t('Training this week')}</h2>
            <p className="text-caption font-medium text-dim">
              {t('{done} of {goal} days', { done, goal })}
              {met} <span className="px-1">·</span> {t('{n}-day streak', { n: streak })}
            </p>
          </div>
          <WeekChart days={weekActivity(history)} />
        </Card>

        <dl className="grid grid-cols-2 gap-4 lg:hidden">
          {[
            [t('Weekly goal'), `${done} / ${goal}${met}`],
            [t('Streak'), days(streak)],
          ].map(([label, value]) => (
            <Card key={label} className="space-y-3">
              <dt className="text-caption font-medium text-dim">{label}</dt>
              <dd className="text-[32px] font-extrabold leading-none tracking-[-.045em]">{value}</dd>
            </Card>
          ))}
        </dl>
      </div>

      {recent.length === 0 ? (
        <EmptyState
          icon={Dumbbell}
          title={t('No workouts yet')}
          message={t('Finish a workout and it will show up here, ready to repeat.')}
          action={<ButtonLink to="/app/exercises">{t('Browse exercises')}</ButtonLink>}
        />
      ) : (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-heading font-bold tracking-tight">{t('Train again')}</h2>
            <Link to="/app/exercises" className={`${MORE} hidden sm:inline-flex`}>
              {t('All exercises')} <ChevronRight aria-hidden className="size-4" />
            </Link>
          </div>
          {/* phones show the latest one with its targets; wider screens show the last three as pictures */}
          <div className="sm:hidden">
            <ExerciseCard
              to={`/app/workout/setup/${recent[0].id}`}
              title={t(recent[0].name)}
              meta={planFacts(recent[0].id, planFor(recent[0].id))}
              photoId={recent[0].id}
              variant="row"
              imageClassName="h-26 w-30 shrink-0"
              chevron
            />
          </div>
          <ul className="hidden grid-cols-3 gap-4 sm:grid">
            {recent.map((exercise) => (
              <li key={exercise.id}>
                <ExerciseCard to={`/app/workout/setup/${exercise.id}`} title={t(exercise.name)} meta={[categoryLabel(exercise)]} photoId={exercise.id} variant="picture" />
              </li>
            ))}
          </ul>
          <Link to="/app/exercises" className={`${MORE} inline-flex sm:hidden`}>
            {t('View all exercises')} <ChevronRight aria-hidden className="size-4" />
          </Link>
        </section>
      )}
    </>
  );
}
