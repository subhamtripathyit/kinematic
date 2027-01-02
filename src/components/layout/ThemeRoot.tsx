/** Wraps redesigned screens: applies the theme tokens and the scoped reset. */
import type { ReactNode } from 'react';
import { useTheme } from '../../hooks/useTheme';

export function ThemeRoot({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  return (
    <div className="kin min-h-dvh" data-theme={theme}>
      {children}
    </div>
  );
}
