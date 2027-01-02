/** Layout route of sign-in, signup and onboarding: theme, saved language and on-demand loading. */
import { Outlet, useLocation } from 'react-router-dom';
import { ThemeRoot } from '../components/layout/ThemeRoot';
import { LazyBoundary } from '../components/ui/LazyBoundary';
import { setLang } from '../i18n';
import { loadSettings } from '../state/settings';

export function AccountSite() {
  const { pathname } = useLocation();
  setLang(loadSettings().language);
  return (
    <ThemeRoot>
      <LazyBoundary resetKey={pathname}>
        <Outlet />
      </LazyBoundary>
    </ThemeRoot>
  );
}
