/** Announces a failure and offers a retry. */
import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { t } from '../../i18n';
import { Button } from './Button';

interface Props {
  title?: string;
  message: string;
  onRetry?: () => void;
  /** extra actions, e.g. a link home */
  children?: ReactNode;
}

export function ErrorState({ title, message, onRetry, children }: Props) {
  return (
    <div role="alert" className="grid justify-items-center gap-3 rounded-card bg-panel px-6 py-12 text-center">
      <TriangleAlert aria-hidden className="size-8 text-warn" />
      <h2 className="text-xl font-bold">{title ?? t('Something went wrong')}</h2>
      <p className="max-w-sm text-dim">{message}</p>
      {onRetry && <Button onClick={onRetry}>{t('Try again')}</Button>}
      {children}
    </div>
  );
}
