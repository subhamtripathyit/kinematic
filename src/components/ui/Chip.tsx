/** Pill toggle for filters and short option lists. */
import type { ComponentProps } from 'react';
import { cn } from './cn';

export function Chip({ selected = false, className, ...props }: ComponentProps<'button'> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'min-h-8 shrink-0 rounded-full px-5 py-1 text-caption font-semibold transition-colors active:scale-[.97] pointer-coarse:min-h-11',
        selected ? 'bg-lime text-coal' : 'bg-panel text-ink hover:text-accent',
        className,
      )}
      {...props}
    />
  );
}
