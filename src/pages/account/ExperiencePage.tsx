/** "/onboarding/experience": how long you have trained, and the training level that suggests. A preview. */
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AccountLayout, AccountTitle, PreviewNotice } from '../../components/account/AccountLayout';
import { Button } from '../../components/ui/Button';
import { Eyebrow } from '../../components/ui/Eyebrow';
import { LEVELS, levelInfo } from '../../engine/exercises/levels';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useSavedLang } from '../../hooks/useSavedLang';
import { t } from '../../i18n';
import { useOnboarding } from '../../layouts/OnboardingLayout';

export default function ExperiencePage() {
  const { answers, update } = useOnboarding();
  const [lang, switchLang] = useSavedLang();
  // a draft until "Save level", so Back leaves the profile as it was
  const [level, setLevel] = useState(answers.level);
  const [tried, setTried] = useState(false);
  const navigate = useNavigate();
  usePageMeta(t('Training level (preview)'), t('Preview how account setup will work. Registration is not open yet.'));
  const chosen = level ? levelInfo(level) : null;
  const missing = tried && !chosen;

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!level) {
      setTried(true);
      e.currentTarget.querySelector('input')?.focus();
      return;
    }
    update({ level });
    navigate('/onboarding/profile');
  };

  return (
    <AccountLayout back="/onboarding/profile" lang={lang} onLang={switchLang}>
      <AccountTitle>{t('Training level')}</AccountTitle>
      <p className="mt-4 text-base text-dim">{t('Higher levels ask for stricter form and may require a deeper range of motion.')}</p>
      <PreviewNotice>{t('Your choice is not saved. In the app, you choose your level on the Routines page.')}</PreviewNotice>

      <form noValidate className="mt-8 flex flex-1 flex-col" onSubmit={save}>
        <fieldset aria-describedby={missing ? 'experience-error' : undefined}>
          <legend className="mb-4! text-button font-semibold">{t('How long have you trained consistently (about 3 or more times a week)?')}</legend>
          <div className="grid gap-3">
            {LEVELS.map((l) => (
              <label
                key={l.id}
                className="relative flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-card border border-transparent bg-panel px-5 py-2 hover:border-rule has-checked:border-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input type="radio" name="level" className="sr-only" checked={level === l.id} onChange={() => setLevel(l.id)} />
                <span>
                  <span className="block font-semibold">{t('Level {n}', { n: l.id })}</span>
                  <span className="block text-caption text-dim">{t(l.experience)}</span>
                </span>
                <span className="text-right text-button font-semibold text-accent">{level === l.id ? t('Selected') : t(l.name)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {missing && (
          <p id="experience-error" role="alert" className="mt-3 text-sm text-danger">
            {t('Choose how long you have trained.')}
          </p>
        )}

        <div aria-live="polite">
          {chosen && (
            <div className="mt-5 space-y-1 rounded-card border border-rule p-5">
              <Eyebrow>{t('Recommended level')}</Eyebrow>
              <p className="text-lg font-bold">
                {t('Level {n} of 6', { n: chosen.id })} · {t(chosen.name)}
              </p>
              <p className="text-sm text-dim">{t(chosen.effect)}</p>
            </div>
          )}
        </div>

        <div className="mt-auto pt-10">
          <Button type="submit" block className="max-lg:min-h-13.5">
            {t('Save level')}
          </Button>
        </div>
      </form>
    </AccountLayout>
  );
}
