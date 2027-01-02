/** Frame of the public site: top bar, content and footer. */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { t } from '../../i18n';
import { Brand } from '../navigation/Brand';
import { Navbar } from '../navigation/Navbar';
import { ThemeSwitch } from '../ui/ThemeSwitch';

interface Props {
  children: ReactNode;
  navExtra?: ReactNode;
  /** on phones, replace the top bar with a back link to this address */
  back?: string;
  /** off where the page shows its own theme switch */
  themeSwitch?: boolean;
}

export function PublicLayout({ children, navExtra, back, themeSwitch = true }: Props) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar extra={navExtra} back={back} />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-320 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-7 lg:px-8 xl:px-19">
          <Brand small />
          <div className="flex flex-wrap items-center gap-x-6 text-sm text-dim sm:gap-x-14">
            {themeSwitch && <ThemeSwitch />}
            <Link to="/help" className="py-2 hover:text-accent">
              {t('Help')}
            </Link>
            <Link to="/privacy" className="py-2 hover:text-accent sm:mr-4">
              {t('Privacy')}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
