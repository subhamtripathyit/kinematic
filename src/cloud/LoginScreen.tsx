/** Renders the invite-only sign-in form and handles authentication errors. */
import { useState, type FormEvent } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AccountLayout, AccountTitle, AltLink, PrivacyNote } from '../components/account/AccountLayout';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/TextField';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSavedLang } from '../hooks/useSavedLang';
import { t } from '../i18n';

/** Show the account form, including progress and any authentication errors. */
export function LoginScreen({ client }: { client: SupabaseClient }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lang, switchLang] = useSavedLang();
  usePageMeta(t('Log in'), t('Sign in to continue training.'));

  // Send the selected account action to Supabase and show the result.
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { error: err } = await client.auth.signInWithPassword({ email: email.trim(), password });
      if (err) setError(/invalid login/i.test(err.message) ? t('Wrong email or password.') : err.message);
    } catch {
      setError(t('Could not connect. Check your internet and try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AccountLayout back="/" lang={lang} onLang={switchLang}>
      <AccountTitle>
        <span className="lg:hidden">{t('Welcome back')}</span>
        <span className="max-lg:hidden">{t('Log in')}</span>
      </AccountTitle>
      <p className="mt-4 text-base text-dim">{t('Kinematic is invite-only. Sign in with the email and password you were given.')}</p>

      <form className="mt-10 grid gap-6 lg:mt-8 lg:gap-3" onSubmit={submit}>
        <TextField
          stackedOnPhone
          label={t('Email address')}
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
          placeholder="name@example.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          stackedOnPhone
          label={t('Password')}
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          enterKeyHint="go"
          placeholder="••••••••••••"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          trailing={
            <button
              type="button"
              className="min-h-11 rounded-control px-3 text-caption font-bold text-accent"
              onClick={() => setShowPassword((s) => !s)}
              aria-pressed={showPassword}
            >
              {showPassword ? t('Hide') : t('Show')}
            </button>
          }
        />

        {error && (
          <p className="rounded-control border border-danger px-4 py-3 text-sm text-danger" role="alert">
            {error}
          </p>
        )}

        <Button type="submit" block className="mt-6 max-lg:min-h-13.5 lg:mt-9" disabled={busy}>
          {busy ? t('Signing in…') : t('Log in')}
        </Button>
      </form>

      <AltLink to="/signup">{t('Preview account setup')}</AltLink>
      <p className="mt-6 text-sm text-dim lg:mt-2">{t("Don't have a login? Ask your gym or trainer.")}</p>
      <PrivacyNote>{t('Your camera video never leaves your phone.')}</PrivacyNote>
    </AccountLayout>
  );
}
