/** Tracks the current login and shares it; the route guards decide what a signed-out visitor sees. */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, SupabaseClient, User } from '@supabase/supabase-js';
import { supabase } from './supabase';

export type AuthStatus = 'off' | 'loading' | 'in' | 'out';
type Auth = { status: AuthStatus; user: User | null; signOut: () => void };

const AuthContext = createContext<Auth>({ status: 'off', user: null, signOut: () => {} });

/** The login state; status is 'off' (and user null) when cloud is not configured. */
export const useAuth = () => useContext(AuthContext);

export function AuthGate({ children }: { children: ReactNode }) {
  if (!supabase) return <>{children}</>;
  return <CloudAuth client={supabase}>{children}</CloudAuth>;
}

/** Restore the saved login and listen for sign-in or sign-out. */
function CloudAuth({ client, children }: { client: SupabaseClient; children: ReactNode }) {
  // undefined = still checking for a saved login
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    client.auth.getSession().then(({ data }) => alive && setSession(data.session));
    const { data } = client.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, [client]);

  const status: AuthStatus = session === undefined ? 'loading' : session ? 'in' : 'out';

  return (
    <AuthContext.Provider value={{ status, user: session?.user ?? null, signOut: () => void client.auth.signOut() }}>
      {children}
    </AuthContext.Provider>
  );
}
