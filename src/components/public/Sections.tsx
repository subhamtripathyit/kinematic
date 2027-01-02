/** Content blocks shared by the landing page and the other public pages. */
import { LEVELS } from '../../engine/exercises/levels';
import { t } from '../../i18n';
import { cn } from '../ui/cn';

export const SECTION_TITLE = 'text-[26px] font-extrabold leading-tight tracking-[-.035em] md:text-title';

const STEPS = [
  ['Pick a movement', 'Choose a rep exercise or timed hold.'],
  ['Set up your camera', 'Follow the guide to get into view.'],
  ['Move at your pace', 'Hear cues and see your count update.'],
];

const FEATURES = [
  ['Rep counting', 'See full and partial reps separately.'],
  ['Live feedback', 'Get cues when your form changes.'],
  ['Spoken tips', 'Listen in English or Hindi.'],
  ['Training history', 'Review past sets and personal bests.'],
];

export function Steps({ title = 'How it works' }: { title?: string }) {
  return (
    <section className="space-y-7 md:space-y-8">
      <h2 className={SECTION_TITLE}>{t(title)}</h2>
      <ol className="grid gap-3 md:grid-cols-3 md:gap-4">
        {STEPS.map(([title, body], i) => (
          <li key={title} className="flex min-h-26 gap-4 rounded-card bg-panel p-5 md:min-h-35">
            <span aria-hidden className="text-lg font-extrabold leading-7 text-accent">
              0{i + 1}
            </span>
            <div className="space-y-2">
              <h3 className="text-xl font-bold md:text-lg">{t(title)}</h3>
              <p className="text-sm text-dim">{t(body)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Features() {
  return (
    <section className="space-y-7 md:space-y-8">
      <h2 className={SECTION_TITLE}>{t('Coaching as you move')}</h2>
      <ul className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
        {FEATURES.map(([title, body]) => (
          <li key={title} className="min-h-25 space-y-2 rounded-card bg-panel p-4 md:min-h-35">
            <h3 className="text-lg font-bold">{t(title)}</h3>
            <p className="text-sm text-dim">{t(body)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** heights of the six steps, lowest level first */
const HEIGHTS = ['h-10', 'h-12.5', 'h-15', 'h-17', 'h-19.5', 'h-22'];

export function Levels() {
  return (
    <section className="space-y-6 md:space-y-8">
      <h2 className={SECTION_TITLE}>{t('Six training levels')}</h2>
      <p className="text-base text-dim md:text-button">{t('Start at your level. Higher levels can ask for a deeper range of motion and stricter form.')}</p>
      <div className="space-y-4 pt-2">
        <ol className="flex items-end gap-2 md:gap-2.5">
          {LEVELS.map((level, i) => (
            <li key={level.id} className={cn('flex flex-1 items-center justify-center rounded-lg text-button font-bold', HEIGHTS[i], i === 0 ? 'bg-lime text-coal' : 'bg-panel')}>
              <span aria-hidden>{level.id}</span>
              <span className="sr-only">
                {t('Level {n}', { n: level.id })}: {t(level.name)}
              </span>
            </li>
          ))}
        </ol>
        <div aria-hidden className="flex justify-between gap-4 text-sm text-dim">
          <span>{t(LEVELS[0].name)}</span>
          <span>{t(LEVELS[LEVELS.length - 1].name)}</span>
        </div>
      </div>
    </section>
  );
}

/** sample bar heights in px: an illustration, labelled "Example" */
const WEEK = [
  ['M', 31],
  ['T', 81],
  ['W', 12],
  ['T', 54],
  ['F', 94],
  ['S', 60],
  ['S', 6],
] as const;

export function WeekExample() {
  return (
    <section className="space-y-7 md:space-y-8">
      <h2 className={SECTION_TITLE}>{t('See your progress')}</h2>
      <figure className="space-y-4 rounded-card bg-panel p-5">
        <figcaption className="flex items-baseline justify-between gap-3">
          <span className="text-lg font-bold">{t('Weekly activity')}</span>
          <span className="text-sm text-dim">{t('Example')}</span>
        </figcaption>
        <div aria-hidden className="grid grid-cols-7 items-end gap-2.5">
          {WEEK.map(([day, height], i) => (
            <div key={i} className="text-center">
              <div className={cn('rounded-sm', i === 4 ? 'bg-lime' : 'bg-rule')} style={{ height }} />
              <span className="mt-3 block text-xs text-dim">{t(day)}</span>
            </div>
          ))}
        </div>
      </figure>
    </section>
  );
}
