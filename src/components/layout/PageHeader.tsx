/** Page title with an optional label above it and actions beside it. */
import type { ReactNode } from 'react';
import { Eyebrow } from '../ui/Eyebrow';

export function PageHeader({ title, eyebrow, actions }: { title: string; eyebrow?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="space-y-2">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="text-[32px] font-extrabold leading-[1.1] tracking-[-.045em] md:text-title">{title}</h1>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}
