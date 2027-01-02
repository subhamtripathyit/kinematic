/** Bottom tab bar of the signed-in app on phones and tablets. */
import { NavLink } from 'react-router-dom';
import { t } from '../../i18n';
import { cn } from '../ui/cn';
import { TAB_LINKS } from './items';

export function MobileNav() {
  return (
    <nav aria-label="App" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 bg-panel pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">
      {TAB_LINKS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'relative flex min-h-16 items-center justify-center px-1 text-center text-caption font-medium',
              // the short accent line above the active tab
              "before:absolute before:top-0 before:h-0.5 before:w-7 before:bg-accent before:content-[''] before:transition-opacity",
              isActive ? 'text-accent before:opacity-100' : 'text-dim before:opacity-0',
            )
          }
        >
          {t(item.label)}
        </NavLink>
      ))}
    </nav>
  );
}
