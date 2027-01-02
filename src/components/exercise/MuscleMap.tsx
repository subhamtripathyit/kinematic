/** Front and back figures whose muscle areas can be picked. Original artwork drawn in SVG. */
import type { KeyboardEvent, ReactNode } from 'react';
import type { Category } from '../../engine/exercises';
import { cn } from '../ui/cn';

/** Full body / cardio is not one muscle, so it has no area on the figure. */
export type MapArea = Exclude<Category, 'cardio'>;

interface Props {
  selected?: Category;
  onSelect: (area: MapArea) => void;
  label: (area: MapArea) => string;
}

/** Shapes of one side of the body; the other side is its mirror image. */
const SHAPES = {
  shoulders: 'M36 35c-8 0-13 5-14 14l9 3c1-7 4-11 9-13z',
  arms: 'M22 52l9 3-5 24-9-2zM16 80l9 2-7 28-7-2z',
  chest: 'M49 39c-7-2-13 0-16 8 0 7 7 11 16 9z',
  core: 'M39 60h10v9H39zM39 72h10v9H39zM40 84h9v12h-7z',
  back: 'M49 31l-13 8c-2 12 0 20 4 29l9 24z',
  frontLegs: 'M37 101l11 12-2 39-9-1c-3-18-3-33 0-50zM38 156h8l-2 42h-4c-3-16-4-29-2-42z',
  backLegs: 'M37 98l12 2v16l-12-2zM37 118l11 2-2 32-9-1zM38 156h8l-2 42h-4c-3-16-4-29-2-42z',
};

/** Parts that are not a muscle group. */
const NEUTRAL = {
  front: 'M45 25h10v9l-5 3-5-3zM40 99h20l-10 11zM38 201h7v6h-9z',
  back: 'M45 25h10v5l-5 2-5-2zM37 96l6-22 6 20v4zM38 201h7v6h-9z',
};

const Pair = ({ d }: { d: string }) => (
  <>
    <path d={d} />
    <path d={d} transform="matrix(-1 0 0 1 100 0)" />
  </>
);

export function MuscleMap({ selected, onSelect, label }: Props) {
  /** `repeat` marks an area already reachable on the front figure, so the keyboard meets it once. */
  const area = (id: MapArea, shape: string, repeat = false): ReactNode => (
    <g
      {...(repeat
        ? { 'aria-hidden': true }
        : {
            role: 'button',
            tabIndex: 0,
            'aria-label': label(id),
            'aria-pressed': selected === id,
            onKeyDown: (e: KeyboardEvent) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              onSelect(id);
            },
          })}
      data-area={id}
      onClick={() => onSelect(id)}
      className={cn('cursor-pointer transition-colors', selected === id ? 'fill-accent' : 'fill-dim/45 hover:fill-dim')}
    >
      <Pair d={shape} />
    </g>
  );

  // the width limit sits on a box: the global svg rule in global.css would beat a class on the svg
  const figure = (side: 'front' | 'back', areas: ReactNode) => (
    <div className="w-full max-w-28 lg:max-w-40">
      <svg viewBox="4 0 92 210" className="h-auto w-full">
        <g aria-hidden className="fill-dim/25">
          <circle cx="50" cy="13" r="11" />
          <Pair d={NEUTRAL[side]} />
        </g>
        {areas}
      </svg>
    </div>
  );

  return (
    <div className="flex justify-center gap-8 sm:gap-12">
      {figure(
        'front',
        <>
          {area('shoulders', SHAPES.shoulders)}
          {area('chest', SHAPES.chest)}
          {area('arms', SHAPES.arms)}
          {area('core', SHAPES.core)}
          {area('legs', SHAPES.frontLegs)}
        </>,
      )}
      {figure(
        'back',
        <>
          {area('shoulders', SHAPES.shoulders, true)}
          {area('back', SHAPES.back)}
          {area('arms', SHAPES.arms, true)}
          {area('legs', SHAPES.backLegs, true)}
        </>,
      )}
    </div>
  );
}
