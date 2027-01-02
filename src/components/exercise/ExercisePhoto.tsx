/** Crops one movement out of the 2x2 photo sheet; shows an icon for exercises without a photo. */
import { Dumbbell } from 'lucide-react';
import type { CSSProperties } from 'react';
import { cn } from '../ui/cn';

/**
 * Quadrant in the sheet, and how far down it to crop: `focus` keeps the head in view, `middle` is for
 * strips too wide to show it (a caller opts in with `[--wide-focus:var(--middle-focus)]`).
 */
const CROPS: Record<string, { col: 0 | 1; row: 0 | 1; focus: number; middle: number }> = {
  squat: { col: 0, row: 0, focus: 0.35, middle: 0.35 },
  lunge: { col: 1, row: 0, focus: 0.12, middle: 0.35 },
  pushup: { col: 0, row: 1, focus: 0.62, middle: 0.55 },
  plank: { col: 1, row: 1, focus: 0.62, middle: 0.6 },
};

export const hasPhoto = (exerciseId: string) => exerciseId in CROPS;

interface Props {
  exerciseId: string;
  /** must set both dimensions (size or width + aspect ratio) */
  className?: string;
  /** load at once: only for a photo at the top of a page */
  eager?: boolean;
}

export function ExercisePhoto({ exerciseId, className, eager = false }: Props) {
  const crop = CROPS[exerciseId];
  return (
    <div
      aria-hidden
      className={cn('relative grid place-items-center overflow-hidden bg-rule [container-type:size]', className)}
      style={crop && ({ '--middle-focus': crop.middle } as CSSProperties)}
    >
      {crop ? (
        <img
          src="/training.webp"
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="absolute"
          // one quadrant covers the box: 100cqmax is its side length. maxWidth beats the global img rule.
          style={{
            width: '200cqmax',
            maxWidth: 'none',
            left: `calc((100cqw - 100cqmax) * 0.5 - ${crop.col} * 100cqmax)`,
            top: `calc((100cqh - 100cqmax) * var(--wide-focus, ${crop.focus}) - ${crop.row} * 100cqmax)`,
          }}
        />
      ) : (
        <Dumbbell className="size-8 text-dim" />
      )}
    </div>
  );
}
