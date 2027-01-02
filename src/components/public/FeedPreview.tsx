/** Illustration of the live screen: a still photo with a drawn skeleton, labelled as an example. */
import { Check } from 'lucide-react';
import { t } from '../../i18n';
import { ExercisePhoto } from '../exercise/ExercisePhoto';

// Joints on the squat quadrant of the photo sheet (627px square): wrist, elbow, shoulder, hip, knee, ankle.
const JOINTS = [
  [222, 212],
  [230, 318],
  [320, 220],
  [432, 405],
  [262, 358],
  [322, 500],
];

export function FeedPreview() {
  return (
    <figure className="relative aspect-square w-full overflow-hidden rounded-card text-white">
      <figcaption className="sr-only">{t('Illustration of live coaching during a squat')}</figcaption>
      <ExercisePhoto exerciseId="squat" eager className="size-full" />
      <svg viewBox="0 0 627 627" aria-hidden className="absolute inset-0 size-full">
        <polyline points={JOINTS.join(' ')} fill="none" stroke="var(--color-lime)" strokeWidth="4" strokeLinejoin="round" />
        {JOINTS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill="var(--color-lime)" stroke="var(--color-coal)" strokeWidth="2" />
        ))}
      </svg>
      <span className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-[11px] font-bold uppercase text-coal md:text-xs">
        <span aria-hidden className="size-2 rounded-full bg-coal" />
        {t('Example')}
      </span>
      <div className="absolute right-4 top-4 rounded-control bg-coal/90 px-4 py-2 text-center">
        <p className="text-4xl font-extrabold leading-none">08</p>
        <p className="mt-1 text-xs font-bold uppercase text-lime">{t('reps')}</p>
      </div>
      <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-control bg-coal/90 px-4 py-3 text-button font-semibold">
        <span className="flex items-center gap-3 text-lime">
          <Check aria-hidden className="size-4" />
          {t('Good depth')}
        </span>
        <span className="text-sm">{t('Squat')}</span>
      </div>
    </figure>
  );
}
