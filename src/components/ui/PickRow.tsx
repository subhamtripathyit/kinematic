/** One setting as a row: its name on the left, a native select showing the value on the right. */
import type { ComponentProps } from 'react';
import { cn } from './cn';

interface Props extends ComponentProps<'select'> {
  label: string;
  options: { value: string; label: string }[];
  /** use the page colour, for rows that sit on a card or dialog */
  onCard?: boolean;
}

export function PickRow({ label, options, onCard = false, className, ...props }: Props) {
  return (
    <label className={cn('flex min-h-14 items-center justify-between gap-4 rounded-card pl-4 pr-2 font-semibold', onCard ? 'bg-canvas' : 'bg-panel', className)}>
      {label}
      <select className="min-h-11 min-w-0 max-w-[60%] pr-1 text-right text-button font-bold text-accent" {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-panel text-ink">
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
