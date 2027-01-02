/** Filled input with a floating label, plus optional hint and error text. */
import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from './cn';

interface Props extends ComponentProps<'input'> {
  label: string;
  hint?: string;
  error?: string;
  /** use the page colour, for fields that sit on a card */
  onCard?: boolean;
  /** below 1024px put the label above an outlined box, as the phone sign-in frames do */
  stackedOnPhone?: boolean;
  /** a control inside the field's right edge, e.g. show or hide a password */
  trailing?: ReactNode;
}

// The float needs a placeholder (a blank one at least) to know whether the field is empty.
const FLOATING =
  'pointer-events-none absolute left-4 top-2 text-caption font-medium text-dim transition-all peer-placeholder-shown:top-5 peer-placeholder-shown:text-base peer-focus:top-2 peer-focus:text-caption';
const STACKED =
  'order-first mb-2 text-button font-semibold lg:pointer-events-none lg:absolute lg:left-4 lg:top-2 lg:mb-0 lg:text-caption lg:font-medium lg:text-dim lg:transition-all lg:peer-placeholder-shown:top-5 lg:peer-placeholder-shown:text-base lg:peer-focus:top-2 lg:peer-focus:text-caption';

export function TextField({ label, hint, error, onCard = false, stackedOnPhone = false, trailing, id, className, placeholder, ...props }: Props) {
  const auto = useId();
  const inputId = id ?? auto;
  const noteId = `${inputId}-note`;
  const note = error ?? hint;
  return (
    <div className={className}>
      <div className="relative flex flex-col">
        <input
          id={inputId}
          // without stacking, the label sits where a placeholder would show
          placeholder={(stackedOnPhone && placeholder) || ' '}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          className={cn(
            'peer w-full rounded-control border px-4 text-base transition-colors',
            stackedOnPhone ? 'h-13.5 placeholder:text-dim lg:h-16 lg:pt-5 lg:placeholder:text-transparent' : 'h-16 pt-5',
            !!trailing && 'pr-22',
            onCard ? 'bg-canvas' : 'bg-panel',
            error ? 'border-danger' : cn('focus:border-accent', stackedOnPhone ? 'border-rule lg:border-transparent' : 'border-transparent'),
          )}
          {...props}
        />
        <label htmlFor={inputId} className={stackedOnPhone ? STACKED : FLOATING}>
          {label}
        </label>
        {trailing && <div className={cn('absolute bottom-0 right-1 flex items-center', stackedOnPhone ? 'h-13.5 lg:h-16' : 'h-16')}>{trailing}</div>}
      </div>
      {note && (
        <p id={noteId} className={cn('mt-1.5 text-caption', error ? 'text-danger' : 'text-dim')}>
          {note}
        </p>
      )}
    </div>
  );
}
