/** Link to an exercise or workout: a compact row on phones, a picture card on wider screens. */
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ExercisePhoto } from './ExercisePhoto';

interface Props {
  to: string;
  title: string;
  /** short facts, e.g. ['Legs', 'Bodyweight'] */
  meta: string[];
  /** whose photo to show */
  photoId: string;
}

export function ExerciseCard({ to, title, meta, photoId }: Props) {
  return (
    <Link to={to} className="flex items-center overflow-hidden rounded-card bg-panel transition hover:ring-2 hover:ring-accent active:scale-[.99] sm:block sm:hover:-translate-y-0.5">
      <ExercisePhoto exerciseId={photoId} className="h-24 w-28 shrink-0 sm:aspect-[1.89] sm:h-auto sm:w-full" />
      <div className="min-w-0 flex-1 px-4 py-3 sm:p-4">
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="text-sm text-dim">{meta.join('  /  ')}</p>
      </div>
      <ChevronRight aria-hidden className="mr-3 size-5 shrink-0 sm:hidden" />
    </Link>
  );
}
