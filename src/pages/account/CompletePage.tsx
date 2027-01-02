/** "/onboarding": the end of the setup preview. Without a finished profile it goes to the first step. */
import { Check } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../cloud/AuthGate';
import { AccountLayout, AccountTitle, AltLink, PreviewNotice } from '../../components/account/AccountLayout';
import { Button, ButtonLink } from '../../components/ui/Button';
import { levelInfo } from '../../engine/exercises/levels';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useSavedLang } from '../../hooks/useSavedLang';
import { t } from '../../i18n';
import { useOnboarding } from '../../layouts/OnboardingLayout';
import { readNumber } from './answers';

export default function CompletePage() {
  const { status } = useAuth();
  const { answers, reset } = useOnboarding();
  const [lang, switchLang] = useSavedLang();
  const navigate = useNavigate();
  usePageMeta(t('Setup preview complete'), t('Preview how account setup will work. Registration is not open yet.'));
  if (!answers.finished || !answers.level) return <Navigate to="/onboarding/profile" replace />;
  const level = levelInfo(answers.level);

  const rows = [
    [t('Training level'), `${t('Level {n} of 6', { n: level.id })} · ${t(level.name)}`],
    [t('Height (cm)'), String(readNumber(answers.height))],
    [t('Weight (kg)'), String(readNumber(answers.weight))],
    [t('Body fat (%)'), answers.bodyFat.trim() ? String(readNumber(answers.bodyFat)) : t('Not entered')],
  ];
  const startOver = () => {
    reset();
    navigate('/onboarding/profile');
  };

  return (
    <AccountLayout back="/onboarding/profile" lang={lang} onLang={switchLang}>
      <span aria-hidden className="mb-5 grid size-14 place-items-center rounded-full bg-lime text-coal">
        <Check className="size-7" />
      </span>
      <AccountTitle>{t('Setup preview complete')}</AccountTitle>
      <PreviewNotice>{t('No account was created and nothing was saved.')}</PreviewNotice>

      <dl className="mt-8 rounded-card bg-panel px-5">
        {rows.map(([name, value]) => (
          <div key={name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-rule py-4 last:border-b-0">
            <dt className="text-dim">{name}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-dim">{t(level.effect)}</p>

      <div className="mt-auto pt-10">
        <ButtonLink to={status === 'out' ? '/login' : '/app'} block className="max-lg:min-h-13.5">
          {status === 'out' ? t('Log in') : t('Open the app')}
        </ButtonLink>
        <AltLink to="/exercises">{t('Browse exercises')}</AltLink>
        <Button variant="ghost" block className="mt-2 lg:w-auto lg:justify-start lg:px-0!" onClick={startOver}>
          {t('Start over')}
        </Button>
      </div>
    </AccountLayout>
  );
}
