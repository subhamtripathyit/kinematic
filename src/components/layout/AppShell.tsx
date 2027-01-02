/** Frame of the signed-in app: sidebar on desktop, header and bottom tabs on smaller screens. */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { t } from '../../i18n';
import { Brand } from '../navigation/Brand';
import { MobileNav } from '../navigation/MobileNav';
import { Sidebar } from '../navigation/Sidebar';
import { cn } from '../ui/cn';
import { ThemeSwitch } from '../ui/ThemeSwitch';

interface Props {
  children: ReactNode;
  /** page title shown in the header; leave out when the screen has its own heading */
  title?: string;
  /** no padding around the content: for screens that bring their own */
  flush?: boolean;
  /** letters in the avatar pill, which links to Settings */
  initials?: string;
  /** extra header controls, e.g. the language switch */
  actions?: ReactNode;
  onSignOut?: () => void;
}

export function AppShell({ children, title, flush = false, initials, actions, onSignOut }: Props) {
  return (
    <div className="lg:flex">
      <Sidebar onSignOut={onSignOut} />
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col pb-24 lg:pb-0">
        <header className={cn('flex flex-wrap items-center justify-between gap-3 border-rule px-5 pt-4 lg:border-b lg:px-13 lg:py-4 print:hidden', title ? 'lg:min-h-31' : 'border-b pb-4')}>
          <div className="lg:hidden">
            <Brand to="/app" />
          </div>
          {/* on phones the line sits between the top bar and the title; on desktop it is under the title */}
          {title && (
            <h1 className="order-last -mx-5 mt-1 w-[calc(100%+2.5rem)] border-t px-5 pt-6 text-[32px] font-extrabold leading-[1.1] tracking-[-.045em] lg:order-first lg:m-0 lg:w-auto lg:border-0 lg:p-0 lg:text-title">
              {title}
            </h1>
          )}
          <div className="ml-auto flex items-center gap-4">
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
        <main className={cn('flex animate-fade flex-col', flush ? 'flex-1' : 'w-full gap-8 p-5 lg:max-w-360 lg:px-13 lg:py-8')}>{children}</main>
      </div>
      <MobileNav />
    </div>
  );
}
