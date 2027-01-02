/** "Back" above a detail page. On the website phones get it in the header instead; the app always shows it. */
import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { t } from '../../i18n';

export function BackLink({ to, always = false }: { to: string; always?: boolean }) {
  return (
    <Link to={to} className={`min-h-11 w-fit items-center gap-2 font-semibold text-dim hover:text-accent ${always ? 'flex' : 'hidden sm:flex'}`}>
      <ChevronLeft aria-hidden className="size-4" />
      {t('Back')}
    </Link>
  );
}
