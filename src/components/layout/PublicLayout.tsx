/** Frame of the public site: top bar, content and footer. */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { t } from '../../i18n';
import { Navbar } from '../navigation/Navbar';
import { ThemeSwitch } from '../ui/ThemeSwitch';

export function PublicLayout({ children, navExtra }: { children: ReactNode; navExtra?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar extra={navExtra} />
      <main className="flex-1">{children}</main>
      <footer className="flex flex-wrap items-center justify-center gap-6 border-t border-rule p-6 text-sm text-dim">
        <ThemeSwitch />
        <Link to="/privacy" className="py-2 hover:text-accent">
          {t('Privacy')}
        </Link>
        <Link to="/help" className="py-2 hover:text-accent">
          {t('Help')}
        </Link>
      </footer>
    </div>
  );
}
