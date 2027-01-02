/** Expandable question-and-answer row with an animated height. */
import { ChevronDown } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { cn } from './cn';

export function AccordionItem({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="border-b border-rule">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(!open)}
          className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left text-lg font-semibold"
        >
          {title}
          <ChevronDown aria-hidden className={cn('size-5 shrink-0 text-dim transition-transform', open && 'rotate-180')} />
        </button>
      </h3>
      <div id={panelId} inert={!open} className={cn('grid transition-[grid-template-rows] duration-200', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden">
          <div className="pb-4 text-dim">{children}</div>
        </div>
      </div>
    </div>
  );
}
