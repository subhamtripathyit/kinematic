/** "/": the landing page. */
import { Link } from 'react-router-dom';
import { useAuth } from '../../cloud/AuthGate';
import { ExerciseCard } from '../../components/exercise/ExerciseCard';
import { FeedPreview } from '../../components/public/FeedPreview';
import { Features, Levels, SECTION_TITLE, Steps, WeekExample } from '../../components/public/Sections';
import { TryLink } from '../../components/public/TryLink';
import { ButtonLink } from '../../components/ui/Button';
import { Eyebrow } from '../../components/ui/Eyebrow';
import { ThemeSwitch } from '../../components/ui/ThemeSwitch';
import { getExercise } from '../../engine/exercises';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useStartPath } from '../../hooks/useStartPath';
import { t } from '../../i18n';
import { BUILT_IN_ROUTINES } from '../../state/routines';
import { routineEquipment, routinePhoto } from './catalog';

const WRAP = 'mx-auto w-full max-w-320 px-5 lg:px-8 xl:px-19';
const EXPLORE = ['squat', 'pushup', 'lunge'];
const ROUTINES = ['builtin-full-body-beginner', 'builtin-upper-body'];

function Questions() {
  const { status } = useAuth();
  const questions = [
    ['Do I need a gym?', 'No. Choose a bodyweight exercise to train at home.'],
    ['Where do I put my phone?', 'Each exercise shows you the camera angle to use.'],
    [
      'Can I try it first?',
      status === 'off'
        ? 'Yes. No account is needed: open an exercise and start.'
        : 'Every exercise guide is open to read. Training needs a sign-in, which is by invitation.',
    ],
  ];
  return (
    <section className="mb-12! space-y-6 md:space-y-8">
      <h2 className={`${WRAP} ${SECTION_TITLE}`}>{t('Common questions')}</h2>
      <ul className="border-t border-rule">
        {questions.map(([question, answer]) => (
          <li key={question} className="border-b border-rule">
            <div className={`${WRAP} space-y-1 py-6`}>
              <h3 className="text-lg font-bold md:text-base">{t(question)}</h3>
              <p className="text-sm text-dim">{t(answer)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function LandingPage() {
  const { status } = useAuth();
  const startPath = useStartPath();
  usePageMeta(t('Live form coaching with your camera'), t('Count reps, check your form and hear coaching cues as you move. All you need is your camera.'));

  return (
    <div className="space-y-20 pb-10 md:space-y-24 md:pb-12">
      <section className={`${WRAP} grid items-center gap-8 pt-9 md:pt-11 lg:grid-cols-2 lg:gap-10 xl:grid-cols-[minmax(0,1fr)_574px] mb-14!`}>
        <div className="max-w-xl lg:pb-20">
          <Eyebrow>{t('Live form coaching')}</Eyebrow>
          <h1 className="mt-5 text-[56px] font-black leading-[1.03] tracking-[-.06em] md:text-[72px] lg:text-[64px] xl:text-[84px]">
            <span className="block">{t('Every rep')}</span>
            <span className="block text-accent">{t('in focus.')}</span>
          </h1>
          <p className="mt-5 max-w-105 text-base text-dim md:mt-8 md:text-lg">{t('Count reps, check your form and hear coaching cues as you move. All you need is your camera.')}</p>
          <div className="mt-7 flex flex-wrap gap-3 md:mt-12">
            <TryLink to="/app/exercises/squat" label={t('Try a live demo')} size="lg" className="flex-1 basis-36 px-3! sm:flex-none sm:px-10!" />
            <ButtonLink to="/exercises" variant="secondary" size="lg" className="flex-1 basis-36 px-3! sm:flex-none sm:px-8!">
              {t('Browse exercises')}
            </ButtonLink>
          </div>
          {status === 'out' && <p className="mt-4 text-sm text-dim">{t('Training needs a sign-in, which is by invitation.')}</p>}
        </div>
        <div className="mx-auto w-full max-w-143">
          <FeedPreview />
          <div className="mt-2 flex justify-end">
            <ThemeSwitch />
          </div>
        </div>
      </section>

      <div className={`${WRAP} space-y-20 md:space-y-24`}>
        <Steps />
        <Features />

        <section className="space-y-7 md:space-y-8">
          <h2 className={SECTION_TITLE}>{t('Explore exercises')}</h2>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
            {EXPLORE.map((id) => (
              <li key={id}>
                <ExerciseCard to={`/exercises/${id}`} title={t(getExercise(id).name)} photoId={id} variant="picture" imageClassName="aspect-[3.35] w-full max-md:[--wide-focus:var(--middle-focus)] md:aspect-[1.75]" />
              </li>
            ))}
          </ul>
        </section>

        <Levels />

        <section className="space-y-7 md:space-y-8">
          <h2 className={SECTION_TITLE}>{t('Workout routines')}</h2>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
            {ROUTINES.map((id) => BUILT_IN_ROUTINES.find((r) => r.id === id)!).map((routine) => (
              <li key={routine.id}>
                <ExerciseCard
                  to={`/workouts/${routine.id}`}
                  title={t(routine.name)}
                  meta={[`${t('{n} exercises', { n: routine.steps.length })} • ${routineEquipment(routine)}`]}
                  photoId={routinePhoto(routine)}
                  variant="row"
                />
              </li>
            ))}
          </ul>
        </section>

        <WeekExample />

        <section className="space-y-5 md:space-y-8">
          <h2 className={SECTION_TITLE}>{t('Your camera stays private')}</h2>
          <p className="max-w-3xl text-base text-dim md:text-button">
            {t('Movement analysis runs in your browser. Your camera feed stays on your device. You decide whether to save a recording.')}
          </p>
        </section>
      </div>

      <Questions />

      <div className={WRAP}>
        <section className="rounded-card bg-lime p-5 text-coal md:flex md:items-center md:justify-between md:gap-6 md:px-10 md:py-11">
          <h2 className="text-[32px] font-black leading-tight tracking-[-.045em] md:text-[46px]">{t('Ready to move?')}</h2>
          <Link to={startPath} className="mt-5 inline-flex min-h-13 items-center justify-center rounded-control bg-coal px-12 text-button font-bold text-white! transition hover:brightness-150 md:mt-0">
            {t('Get started')}
          </Link>
        </section>
      </div>
    </div>
  );
}
