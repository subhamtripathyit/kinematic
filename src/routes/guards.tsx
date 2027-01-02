/** Sign-in guard for /app and the /login route. Both do nothing special when Supabase is not configured. */
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../cloud/AuthGate';
import { LoginScreen } from '../cloud/LoginScreen';
import { supabase } from '../cloud/supabase';
import { setLang, t } from '../i18n';
import { loadSettings } from '../state/settings';

function Checking() {
  setLang(loadSettings().language);
  return <div className="authLoading">{t('Loading…')}</div>;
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
  setLang(loadSettings().language);
  return <LoginScreen client={supabase} />;
}
