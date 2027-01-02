/** Rounded surface used for panels. `interactive` adds hover feedback for clickable cards. */
import type { ComponentProps } from 'react';
import { cn } from './cn';

interface Props extends ComponentProps<'div'> {
  interactive?: boolean;
  /** turn off the default padding, e.g. for cards that start with an image */
  flush?: boolean;
}

export function Card({ interactive = false, flush = false, className, ...props }: Props) {
  return (
    <div
      className={cn(
        'rounded-card bg-panel',
        !flush && 'p-5 md:p-6',
        interactive && 'transition hover:-translate-y-0.5 hover:ring-2 hover:ring-accent',
        className,
      )}
      {...props}
    />
  );
}
