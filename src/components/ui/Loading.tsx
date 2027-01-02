/** Loading spinner for whole areas and skeleton blocks for content that is on its way. */
import { LoaderCircle } from 'lucide-react';
import { t } from '../../i18n';
import { cn } from './cn';

export function LoadingState({ label }: { label?: string }) {
  return (
    <div role="status" className="grid min-h-60 place-items-center content-center gap-3 text-dim">
      <LoaderCircle aria-hidden className="size-8 animate-spin text-accent" />
      <p>{label ?? t('Loading…')}</p>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-card bg-panel', className)} />;
}
