/** "/onboarding/profile": the training profile (level, height, weight, optional body fat). A preview. */
import { ChevronRight } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AccountLayout, AccountTitle, PreviewNotice } from '../../components/account/AccountLayout';
import { Button } from '../../components/ui/Button';
import { cn } from '../../components/ui/cn';
import { TextField } from '../../components/ui/TextField';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useSavedLang } from '../../hooks/useSavedLang';
import { t } from '../../i18n';
import { useOnboarding } from '../../layouts/OnboardingLayout';
import { MAX_CM, MAX_KG, MIN_CM, MIN_KG } from '../../state/body';
import { invalidFields, type Field } from './answers';

export default function ProfilePage() {
  const { answers, update } = useOnboarding();
  const [lang, switchLang] = useSavedLang();
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();
  usePageMeta(t('Training profile (preview)'), t('Preview how account setup will work. Registration is not open yet.'));

  // worked out on each render, so messages clear as the visitor fixes things and follow the language
  const bad = tried ? invalidFields(answers) : [];
  const message = (field: Field, text: string) => (bad.includes(field) ? text : undefined);

  const finish = (e: FormEvent) => {
    e.preventDefault();
    const [first] = invalidFields(answers);
    if (!first) {
      update({ finished: true });
      navigate('/onboarding');
      return;
    }
    setTried(true);
    form.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
  };

  return (
    <AccountLayout back="/signup" lang={lang} onLang={switchLang}>
      <AccountTitle>
        <span className="lg:hidden">{t('Your training profile')}</span>
        <span className="max-lg:hidden">{t('Training profile')}</span>
      </AccountTitle>
      <p className="mt-4 text-base text-dim">{t('Choose a starting level for form checks. In the app, you set your level on the Routines page.')}</p>
      <PreviewNotice>{t('Nothing you enter here is saved or sent. It is gone when you close or reload the page.')}</PreviewNotice>

      <form ref={form} noValidate className="mt-8 flex flex-1 flex-col" onSubmit={finish}>
        <div className="grid gap-4 lg:gap-3">
          <div>
            <Link
              to="/onboarding/experience"
              data-field="level"
              aria-describedby={bad.includes('level') ? 'level-error' : undefined}
              className={cn(
                'flex min-h-14 items-center justify-between gap-3 rounded-card border bg-panel px-5 py-2 font-semibold hover:border-accent lg:min-h-16 lg:rounded-control lg:px-4',
                bad.includes('level') ? 'border-danger' : 'border-transparent',
              )}
            >
              {t('Training level')}
              <span className="flex items-center gap-2 text-accent">
                {answers.level ? t('Level {n} of 6', { n: answers.level }) : t('Choose')}
                <ChevronRight aria-hidden className="size-4" />
              </span>
            </Link>
            {bad.includes('level') && (
              <p id="level-error" className="mt-1.5 text-caption text-danger">
                {t('Choose a training level.')}
              </p>
            )}
          </div>
          <TextField
            stackedOnPhone
            data-field="height"
            label={t('Height (cm)')}
            placeholder={t('Enter height')}
            inputMode="decimal"
            autoComplete="off"
            value={answers.height}
            onChange={(e) => update({ height: e.target.value })}
            error={message('height', t('Enter your height, between {min} and {max} cm.', { min: MIN_CM, max: MAX_CM }))}
          />
          <TextField
            stackedOnPhone
            data-field="weight"
            label={t('Weight (kg)')}
            placeholder={t('Enter weight')}
            inputMode="decimal"
            autoComplete="off"
            value={answers.weight}
            onChange={(e) => update({ weight: e.target.value })}
            error={message('weight', t('Enter your weight, between {min} and {max} kg.', { min: MIN_KG, max: MAX_KG }))}
          />
          <TextField
            stackedOnPhone
            data-field="bodyFat"
            label={t('Body fat (%) · optional')}
            placeholder={t('Measured value, if known')}
            inputMode="decimal"
            autoComplete="off"
            value={answers.bodyFat}
            onChange={(e) => update({ bodyFat: e.target.value })}
            error={message('bodyFat', t('Enter a number above 0 and below 100, or leave it empty.'))}
          />
        </div>
        {/* phones keep the button at the foot of the screen */}
        <div className="mt-auto pt-10">
          <Button type="submit" block className="max-lg:min-h-13.5">
            {t('Finish setup')}
          </Button>
        </div>
      </form>
    </AccountLayout>
  );
}
