/** Small uppercase accent label shown above headings. */
import type { ReactNode } from 'react';

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-bold uppercase tracking-widest text-accent">{children}</p>;
}
