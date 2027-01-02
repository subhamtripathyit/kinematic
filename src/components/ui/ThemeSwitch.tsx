/** Switches between the dark and light themes. */
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { t } from '../../i18n';
import { cn } from './cn';

export function ThemeSwitch({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const Icon = theme === 'dark' ? Sun : Moon;
  return (
    <button type="button" onClick={toggleTheme} className={cn('inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-dim hover:text-accent', className)}>
      <Icon aria-hidden className="size-4" />
      {theme === 'dark' ? t('Light mode') : t('Dark mode')}
    </button>
  );
}
