/** Link to an exercise or workout: a row, a picture card, or a row on phones that becomes a card. */
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../ui/cn';
import { ExercisePhoto } from './ExercisePhoto';

interface Props {
  to: string;
  title: string;
  /** short facts, e.g. ['Legs', 'Bodyweight']; picture cards on wide screens show only the first */
  meta?: string[];
  /** whose photo to show */
  photoId: string;
  /** auto: row on phones, card from 640px */
  variant?: 'auto' | 'picture' | 'row';
  /** replaces the photo's size classes */
  imageClassName?: string;
  /** rows only: show the arrow and centre the text */
  chevron?: boolean;
}

const IMAGE = {
  auto: 'h-24 w-28 shrink-0 sm:aspect-[2.2] sm:h-auto sm:w-full',
  picture: 'aspect-[1.75] w-full',
  row: 'h-32 w-28 shrink-0 sm:h-43 sm:w-50',
};

export function ExerciseCard({ to, title, meta = [], photoId, variant = 'auto', imageClassName, chevron = false }: Props) {
  const [first, ...rest] = meta;
  const arrow = variant === 'auto' || chevron;
  return (
    <Link
      to={to}
      className={cn(
        'h-full overflow-hidden rounded-card bg-panel transition hover:ring-2 hover:ring-accent active:scale-[.99]',
        variant === 'picture' ? 'block' : 'flex items-center',
        variant === 'auto' && 'sm:block sm:hover:-translate-y-0.5',
      )}
    >
      <ExercisePhoto exerciseId={photoId} className={imageClassName ?? IMAGE[variant]} />
      <div className={cn('min-w-0 flex-1 px-4 py-3 sm:p-4', variant === 'row' && !chevron && 'self-start pt-5 sm:px-6 sm:pt-6')}>
        <h3 className={cn('font-bold', variant === 'row' && !chevron ? 'text-xl' : 'text-lg')}>{title}</h3>
        {first && (
          <p className="text-sm text-dim">
            {first}
            {/* the spaces let a long pair of facts wrap on narrow phones */}
            {rest.map((fact) => (
              <span key={fact} className={cn(variant === 'auto' && 'sm:hidden')}>
                {' '}
                <span className="px-1">/</span> {fact}
              </span>
            ))}
          </p>
        )}
      </div>
      {arrow && <ChevronRight aria-hidden className={cn('mr-3 size-5 shrink-0', variant === 'auto' && 'sm:hidden')} />}
    </Link>
  );
}
