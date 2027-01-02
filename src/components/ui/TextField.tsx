/** Filled input with a floating label, plus optional hint and error text. */
import { useId, type ComponentProps } from 'react';
import { cn } from './cn';

interface Props extends Omit<ComponentProps<'input'>, 'placeholder'> {
  label: string;
  hint?: string;
  error?: string;
  /** use the page colour, for fields that sit on a card */
  onCard?: boolean;
}

export function TextField({ label, hint, error, onCard = false, id, className, ...props }: Props) {
  const auto = useId();
  const inputId = id ?? auto;
  const noteId = `${inputId}-note`;
  const note = error ?? hint;
  return (
    <div className={className}>
      <div className="relative">
        <input
          id={inputId}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          className={cn(
            'peer h-16 w-full rounded-control border px-4 pt-5 text-base transition-colors',
            onCard ? 'bg-canvas' : 'bg-panel',
            error ? 'border-danger' : 'border-transparent focus:border-accent',
          )}
          {...props}
        />
        <label
          htmlFor={inputId}
          className="pointer-events-none absolute left-4 top-2 text-caption font-medium text-dim transition-all peer-placeholder-shown:top-5 peer-placeholder-shown:text-base peer-focus:top-2 peer-focus:text-caption"
        >
          {label}
        </label>
      </div>
      {note && (
        <p id={noteId} className={cn('mt-1.5 text-caption', error ? 'text-danger' : 'text-dim')}>
          {note}
        </p>
      )}
    </div>
  );
}
