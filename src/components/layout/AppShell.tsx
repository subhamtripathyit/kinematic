/** Frame of the signed-in app: sidebar on desktop, header and bottom tabs on smaller screens. */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { t } from '../../i18n';
import { Brand } from '../navigation/Brand';
import { MobileNav } from '../navigation/MobileNav';
import { Sidebar } from '../navigation/Sidebar';
import { ThemeSwitch } from '../ui/ThemeSwitch';

interface Props {
  children: ReactNode;
  /** page title shown in the header */
  title: string;
  /** letters in the avatar pill, which links to Settings */
  initials?: string;
  /** extra header controls, e.g. the language switch */
  actions?: ReactNode;
  onSignOut?: () => void;
}

export function AppShell({ children, title, initials, actions, onSignOut }: Props) {
  return (
    <div className="lg:flex">
      <Sidebar onSignOut={onSignOut} />
      <div className="min-h-dvh min-w-0 flex-1 pb-24 lg:pb-0">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-4 lg:min-h-31 lg:px-13">
          <div className="lg:hidden">
            <Brand to="/app" />
          </div>
          <h1 className="order-last w-full text-[32px] font-extrabold leading-[1.1] tracking-[-.045em] lg:order-first lg:w-auto lg:text-title">
            {title}
          </h1>
          <div className="flex items-center gap-4">
            {actions}
            {/* phones have no room for it here: Settings offers the same switch */}
            <div className="hidden sm:block">
              <ThemeSwitch />
            </div>
            <Link to="/app/settings" aria-label={t('Settings')} className="grid min-h-8 min-w-11 place-items-center rounded-full bg-lime px-3 text-xs font-bold text-coal">
              {initials ?? 'K'}
            </Link>
          </div>
        </header>
        <main className="animate-fade space-y-8 p-5 lg:px-13 lg:py-8">{children}</main>
      </div>
      <MobileNav />
    </div>
  );
}
