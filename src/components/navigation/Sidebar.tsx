/** Left-hand navigation of the signed-in app on wide screens. */
import { NavLink } from 'react-router-dom';
import { t } from '../../i18n';
import { cn } from '../ui/cn';
import { Brand } from './Brand';
import { APP_LINKS } from './items';

export function Sidebar({ onSignOut }: { onSignOut?: () => void }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-54 shrink-0 flex-col overflow-y-auto bg-panel px-3.5 py-7 lg:flex print:hidden">
      <div className="px-2.5">
        <Brand to="/app" />
      </div>
      <nav aria-label="App" className="mt-16 grid gap-2">
        {APP_LINKS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn('flex min-h-12 items-center rounded-control px-4 text-button transition-colors', isActive ? 'bg-lime font-bold text-coal' : 'font-medium text-dim hover:text-ink')
            }
          >
            {t(item.label)}
          </NavLink>
        ))}
      </nav>
      {onSignOut && (
        <button type="button" onClick={onSignOut} className="mt-auto min-h-11 px-4 text-left text-button font-medium text-dim hover:text-ink">
          {t('Log out')}
        </button>
      )}
    </aside>
  );
}
