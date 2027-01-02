/** Top bar of the public site, with a menu button on narrow screens. */
import { Menu, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { t } from '../../i18n';
import { ButtonLink } from '../ui/Button';
import { cn } from '../ui/cn';
import { Brand } from './Brand';
import { PUBLIC_LINKS } from './items';

const linkClass = ({ isActive }: { isActive: boolean }) => cn('py-2 hover:text-accent', isActive && 'text-accent');

/** `extra` holds controls such as the language switch. */
export function Navbar({ extra }: { extra?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const links = PUBLIC_LINKS.map((item) => (
    <NavLink key={item.to} to={item.to} onClick={close} className={linkClass}>
      {t(item.label)}
    </NavLink>
  ));
  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex h-19 max-w-320 items-center justify-between gap-2 px-4 sm:px-5 lg:px-19">
        <Brand />
        <nav aria-label="Main" className="hidden gap-12 text-button font-semibold lg:flex">
          {links}
        </nav>
        <div className="flex items-center gap-1 sm:gap-3 lg:gap-8">
          <div className="hidden sm:block">{extra}</div>
          <Link to="/login" className="hidden text-button font-semibold hover:text-accent lg:block">
            {t('Log in')}
          </Link>
          <ButtonLink to="/signup" size="sm" className="whitespace-nowrap">
            {t('Get started')}
          </ButtonLink>
          <button type="button" className="grid h-11 w-10 place-items-center lg:hidden" aria-expanded={open} aria-label={t('Menu')} onClick={() => setOpen(!open)}>
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Main" className="grid animate-rise gap-2 px-5 pb-6 text-base font-semibold lg:hidden">
          {links}
          <NavLink to="/login" onClick={close} className={linkClass}>
            {t('Log in')}
          </NavLink>
          <div className="sm:hidden">{extra}</div>
        </nav>
      )}
    </header>
  );
}
