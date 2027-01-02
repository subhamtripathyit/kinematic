/** Layout routes of the signed-in app: the navigation shell, and a bare one for the live workout. */
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../cloud/AuthGate';
import { AppShell } from '../components/layout/AppShell';
import { ThemeRoot } from '../components/layout/ThemeRoot';
import { Brand } from '../components/navigation/Brand';
import { LanguageSwitch } from '../components/navigation/LanguageSwitch';
import { LazyBoundary } from '../components/ui/LazyBoundary';
import { t } from '../i18n';
import { useAppState } from '../routes/AppState';

function useLanguageSwitch() {
  const { settings, updateSettings } = useAppState();
  return <LanguageSwitch value={settings.language} onChange={(language) => updateSettings({ language })} />;
}

/** `legacy` wraps screens that have not been redesigned yet, so they keep their old styling. */
export function ShellLayout({ title, legacy = false }: { title?: string; legacy?: boolean }) {
  const { user, signOut } = useAuth();
  const languageSwitch = useLanguageSwitch();
  const { pathname } = useLocation();
  const screen = (
    <LazyBoundary resetKey={pathname}>
      <Outlet />
    </LazyBoundary>
  );
  return (
    <ThemeRoot>
      <AppShell
        title={title && t(title)}
        flush={legacy}
        initials={user?.email?.slice(0, 2).toUpperCase()}
        actions={languageSwitch}
        onSignOut={user ? signOut : undefined}
      >
        {legacy ? <div className="legacy">{screen}</div> : screen}
      </AppShell>
    </ThemeRoot>
  );
}

/** No sidebar or tabs: the camera gets the room. Leaving is still possible through the logo. */
export function FocusLayout() {
  const languageSwitch = useLanguageSwitch();
  return (
    <ThemeRoot>
      <div className="flex min-h-dvh flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-rule px-5 py-2 print:hidden">
          <span title={t('Leaving will stop the current workout')}>
            <Brand to="/app" />
          </span>
          {languageSwitch}
        </header>
        <main className="legacy">
          <LazyBoundary>
            <Outlet />
          </LazyBoundary>
        </main>
      </div>
    </ThemeRoot>
  );
}
