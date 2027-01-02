/** Dropdown built on the native select, so phones get their own picker. */
import { ChevronDown } from 'lucide-react';
import { useId, type ComponentProps } from 'react';
import { cn } from './cn';

type Option = { value: string; label: string };
const option = (o: Option) => (
  <option key={o.value} value={o.value} className="bg-panel text-ink">
    {o.label}
  </option>
);

interface Props extends ComponentProps<'select'> {
  label: string;
  /** a group has its own options, shown under its heading */
  options: (Option | { label: string; options: Option[] })[];
  onCard?: boolean;
}

export function SelectField({ label, options, onCard = false, id, className, ...props }: Props) {
  const auto = useId();
  const selectId = id ?? auto;
  return (
    <div className={cn('relative', className)}>
      <select
        id={selectId}
        className={cn(
          'h-16 w-full appearance-none rounded-control border border-transparent pl-4 pr-11 pt-5 text-base focus:border-accent',
          onCard ? 'bg-canvas' : 'bg-panel',
        )}
        {...props}
      >
        {options.map((o) =>
          'options' in o ? (
            <optgroup key={o.label} label={o.label} className="bg-panel text-ink">
              {o.options.map(option)}
            </optgroup>
          ) : (
            option(o)
          ),
        )}
      </select>
      <label htmlFor={selectId} className="pointer-events-none absolute left-4 top-2 text-caption font-medium text-dim">
        {label}
      </label>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-dim" />
    </div>
  );
}
