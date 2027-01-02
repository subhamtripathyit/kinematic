/** Shown for addresses that match no screen, inside or outside the app shell. */
import { SearchX } from 'lucide-react';
import { ThemeRoot } from '../components/layout/ThemeRoot';
import { ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { setLang, t } from '../i18n';
import { loadSettings } from '../state/settings';

export function NotFound() {
  return (
    <div className="p-5">
      <EmptyState icon={SearchX} title={t('Page not found')} action={<ButtonLink to="/app">{t('Go to the app')}</ButtonLink>} />
    </div>
  );
}

/** The same message for addresses outside /app, which have no shell around them. */
export function PublicNotFound() {
  setLang(loadSettings().language);
  return (
    <ThemeRoot>
      <NotFound />
    </ThemeRoot>
  );
}
