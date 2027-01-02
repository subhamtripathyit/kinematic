/** "/signup": a preview of account creation. Registration is closed, so the fields are switched off. */
import { useAuth } from '../../cloud/AuthGate';
import { AccountLayout, AccountTitle, AltLink, PreviewNotice, PrivacyNote } from '../../components/account/AccountLayout';
import { ButtonLink } from '../../components/ui/Button';
import { TextField } from '../../components/ui/TextField';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useSavedLang } from '../../hooks/useSavedLang';
import { t } from '../../i18n';

export default function SignupPage() {
  const { status } = useAuth();
  const [lang, switchLang] = useSavedLang();
  usePageMeta(t('Create account (preview)'), t('Preview how account setup will work. Registration is not open yet.'));

  return (
    <AccountLayout back="/" lang={lang} onLang={switchLang}>
      <AccountTitle>{t('Create account')}</AccountTitle>
      <PreviewNotice id="signup-preview">{t('Registration is not open yet. The fields are switched off: no account is created and nothing is saved.')}</PreviewNotice>

      {/* read-only and not in a form: nothing can be typed, submitted or offered to a password manager */}
      <div className="mt-8 grid gap-6 lg:gap-3">
        <TextField stackedOnPhone label={t('Email address')} type="email" placeholder="name@example.com" readOnly autoComplete="off" aria-describedby="signup-preview" className="opacity-60" />
        <TextField stackedOnPhone label={t('Password')} type="password" placeholder="••••••••••••" readOnly autoComplete="off" aria-describedby="signup-preview" className="opacity-60" />
      </div>

      <ButtonLink to="/onboarding/profile" block className="mt-12 max-lg:min-h-13.5">
        {t('Preview the setup steps')}
      </ButtonLink>
      {status === 'off' ? (
        <AltLink to="/app">{t('No sign-in needed here: open the app')}</AltLink>
      ) : (
        <AltLink to="/login">{t('Already a member? Log in')}</AltLink>
      )}
      <PrivacyNote>{t('This preview collects nothing.')}</PrivacyNote>
    </AccountLayout>
  );
}
