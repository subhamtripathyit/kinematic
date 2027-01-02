/** Centred content column: 1128px wide inside a 1280px frame on desktop, 20px gutters on phones. */
import type { ReactNode } from 'react';
import { cn } from '../ui/cn';

export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-320 animate-fade px-5 py-8 md:py-12 lg:px-19', className)}>{children}</div>;
}
