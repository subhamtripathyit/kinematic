/** Frame of the sign-in and onboarding screens: a form column, plus the coaching example on wide screens. */
import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { t, type Lang } from '../../i18n';
import { Brand } from '../navigation/Brand';
import { LanguageSwitch } from '../navigation/LanguageSwitch';
import { FeedPreview } from '../public/FeedPreview';
import { Eyebrow } from '../ui/Eyebrow';
import { ThemeSwitch } from '../ui/ThemeSwitch';

interface Props {
  children: ReactNode;
  /** where the phone header's back link leads */
  back: string;
  lang: Lang;
  onLang: (lang: Lang) => void;
}

export function AccountLayout({ children, back, lang, onLang }: Props) {
  return (
    <div className="mx-auto grid min-h-dvh w-full max-w-320 animate-fade lg:grid-cols-[minmax(0,455fr)_minmax(0,591fr)] lg:content-center lg:items-start lg:gap-x-20 lg:px-19 lg:py-8">
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col lg:min-h-0 lg:max-w-none">
        <header className="flex h-19 items-center justify-between gap-3 px-5 lg:h-auto lg:px-0">
          <Link to={back} className="inline-flex min-h-11 items-center gap-2 text-base font-semibold text-dim hover:text-accent lg:hidden">
            <ChevronLeft aria-hidden className="size-4" />
            {t('Back')}
          </Link>
          <Link to="/" className="py-2 text-sm font-black italic tracking-tight lg:hidden">
            KINEMATIC
          </Link>
          <div className="max-lg:hidden">
            <Brand />
          </div>
        </header>
        <main className="flex flex-1 flex-col px-5 pb-8 pt-4 lg:px-0 lg:pb-0 lg:pt-[clamp(2rem,11vh,7rem)]">{children}</main>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-5 pb-5 lg:mt-8 lg:justify-start lg:px-0 lg:pb-0">
          <LanguageSwitch value={lang} onChange={onLang} />
          <ThemeSwitch />
        </div>
      </div>
      <div className="max-lg:hidden lg:mt-10">
        <FeedPreview />
      </div>
    </div>
  );
}

export function AccountTitle({ children }: { children: ReactNode }) {
  return <h1 className="text-[32px] font-extrabold leading-[1.1] tracking-[-.045em] lg:text-title">{children}</h1>;
}

/** Says plainly that a screen is not connected to anything yet. */
export function PreviewNotice({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <div id={id} className="mt-4 space-y-1 rounded-control border border-rule px-4 py-3">
      <Eyebrow>{t('Preview only')}</Eyebrow>
      <p className="text-sm text-dim">{children}</p>
    </div>
  );
}

/** The second choice under the main button: a button on phones, a text link on wide screens. */
export function AltLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="mt-3 flex min-h-12 w-full items-center justify-center rounded-control border border-rule bg-panel px-4 py-2 text-center text-button font-bold hover:border-accent lg:mt-4 lg:min-h-11 lg:w-auto lg:self-start lg:border-0 lg:bg-transparent lg:px-0 lg:text-accent lg:hover:underline"
    >
      {children}
    </Link>
  );
}

/** Small print under a form, with a way to the privacy page. */
export function PrivacyNote({ children }: { children: ReactNode }) {
  return (
    <p className="mt-6 text-sm text-dim">
      {children}{' '}
      <Link to="/privacy" className="font-semibold underline underline-offset-4 hover:text-accent">
        {t('Privacy')}
      </Link>
    </p>
  );
}
