/** Animated horizontal progress indicator. */
import { cn } from './cn';

interface Props {
  value: number;
  max?: number;
  label: string;
  className?: string;
}

export function ProgressBar({ value, max = 100, label, className }: Props) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(max, Math.max(0, value))}
      className={cn('h-2 overflow-hidden rounded-full bg-rule', className)}
    >
      {/* the width is the one truly dynamic value here */}
      <div className="h-full rounded-full bg-lime transition-[width] duration-300" style={{ width: `${ratio * 100}%` }} />
    </div>
  );
}
