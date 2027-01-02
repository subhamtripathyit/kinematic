/** Placeholder for a list or chart with nothing in it yet. */
import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
  title: string;
  message?: string;
  icon?: LucideIcon;
  /** usually a Button or ButtonLink */
  action?: ReactNode;
}

export function EmptyState({ title, message, icon: Icon = Inbox, action }: Props) {
  return (
    <div className="grid justify-items-center gap-3 rounded-card border border-dashed border-rule px-6 py-12 text-center">
      <Icon aria-hidden className="size-8 text-dim" />
      <h2 className="text-xl font-bold">{title}</h2>
      {message && <p className="max-w-sm text-dim">{message}</p>}
      {action}
    </div>
  );
}
