/** Sign-in guard for /app, and the rules for /login and /signup. */
import { lazy, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../cloud/AuthGate';
import { supabase } from '../cloud/supabase';
import { ThemeRoot } from '../components/layout/ThemeRoot';
import { LoadingState } from '../components/ui/Loading';
import { setLang } from '../i18n';
import { loadSettings } from '../state/settings';

const LoginScreen = lazy(() => import('../cloud/LoginScreen').then((module) => ({ default: module.LoginScreen })));

function Checking() {
  setLang(loadSettings().language);
  return (
    <ThemeRoot>
      <div className="grid min-h-dvh place-items-center">
        <LoadingState />
      </div>
    </ThemeRoot>
  );
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const { pathname } = useLocation();
  if (status === 'loading') return <Checking />;
  if (status === 'out') return <Navigate to="/login" replace state={{ from: pathname }} />;
  return <>{children}</>;
}

/** Only paths inside the app are accepted as a place to return to after signing in. */
export const returnPath = (state: unknown): string => {
  const from = (state as { from?: unknown } | null)?.from;
  return typeof from === 'string' && (from === '/app' || from.startsWith('/app/')) ? from : '/app';
};

export function LoginRoute() {
  const { status } = useAuth();
  const { state } = useLocation();
  if (status === 'loading') return <Checking />;
  if (status !== 'out' || !supabase) return <Navigate to={returnPath(state)} replace />;
  return <LoginScreen client={supabase} />;
}

/** For screens that make no sense once signed in, such as the signup preview. */
export function GuestsOnly({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'loading') return <Checking />;
  if (status === 'in') return <Navigate to="/app" replace />;
  return <>{children}</>;
}
