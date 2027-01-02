/** Top bar of the public site, with a full-screen menu on narrow screens and a back bar for detail pages on phones. */
import { ChevronLeft, ChevronRight, Menu } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useStartPath } from '../../hooks/useStartPath';
import { useTheme } from '../../hooks/useTheme';
import { t } from '../../i18n';
import { ButtonLink } from '../ui/Button';
import { cn } from '../ui/cn';
import { Brand } from './Brand';
import { PUBLIC_LINKS } from './items';

const linkClass = ({ isActive }: { isActive: boolean }) => cn('py-2 whitespace-nowrap hover:text-accent', isActive && 'text-accent');
const rowClass = 'flex min-h-13 w-full items-center justify-between gap-3 rounded-control bg-panel px-4 text-left text-button font-semibold';
const arrow = <ChevronRight aria-hidden className="size-4 shrink-0 text-accent" />;

const backClass = 'inline-flex min-h-11 items-center gap-2 text-base font-semibold text-dim hover:text-accent';

const wordmark = (
  <Link to="/" className="py-2 text-sm font-black italic tracking-tight">
    KINEMATIC
  </Link>
);

/** `extra` holds controls such as the language switch. `back` swaps the phone header for a back link. */
export function Navbar({ extra, back }: { extra?: ReactNode; back?: string }) {
  const menu = useRef<HTMLDialogElement>(null);
  const startPath = useStartPath();
  const close = () => menu.current?.close();
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  useEffect(close, [pathname]);

  return (
    <header className="border-b border-rule">
      {back && (
        <div className="flex h-19 items-center justify-between gap-3 px-5 sm:hidden">
          <Link to={back} className={backClass}>
            <ChevronLeft aria-hidden className="size-4" />
            {t('Back')}
          </Link>
          {wordmark}
        </div>
      )}
      <div className={cn('mx-auto flex h-19 max-w-320 items-center justify-between gap-2 px-4 sm:px-5 lg:px-8 xl:px-19', back && 'max-sm:hidden')}>
        <Brand />
        <nav aria-label="Main" className="hidden gap-6 text-button font-semibold lg:flex xl:gap-12">
          {PUBLIC_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {t(item.label)}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-3 xl:gap-8">
          <div className="hidden sm:block">{extra}</div>
          <Link to="/login" className="hidden whitespace-nowrap text-button font-semibold hover:text-accent lg:block">
            {t('Log in')}
          </Link>
          <ButtonLink to={startPath} size="sm" className="whitespace-nowrap lg:px-7">
            {t('Get started')}
          </ButtonLink>
          <button type="button" className="grid h-11 w-10 place-items-center lg:hidden" aria-haspopup="dialog" aria-label={t('Menu')} onClick={() => menu.current?.showModal()}>
            <Menu aria-hidden />
          </button>
        </div>
      </div>

      {/* a native dialog keeps focus inside the menu and closes on Esc */}
      <dialog ref={menu} aria-label={t('Menu')} className="h-dvh max-h-none w-full max-w-none bg-canvas text-ink open:animate-fade">
        <div className="mx-auto flex min-h-full w-full max-w-md flex-col gap-6 p-5">
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={close} className={backClass}>
              <ChevronLeft aria-hidden className="size-4" />
              {t('Back')}
            </button>
            {wordmark}
          </div>
          <h2 className="text-[32px] font-extrabold tracking-[-.045em]">{t('Explore')}</h2>
          <nav aria-label="Main" className="grid gap-2.5">
            {[...PUBLIC_LINKS, { to: '/privacy', label: 'Privacy' }, { to: '/login', label: 'Log in' }].map((item) => (
              <Link key={item.to} to={item.to} onClick={close} className={rowClass}>
                {t(item.label)}
                {arrow}
              </Link>
            ))}
            <button type="button" onClick={toggleTheme} className={rowClass}>
              {theme === 'dark' ? t('Light mode') : t('Dark mode')}
              {arrow}
            </button>
          </nav>
          <div className="sm:hidden">{extra}</div>
          <ButtonLink to={startPath} block size="lg" className="mt-auto">
            {t('Get started')}
          </ButtonLink>
        </div>
      </dialog>
    </header>
  );
}
