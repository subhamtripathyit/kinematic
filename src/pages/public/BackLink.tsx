/** "Back" above a detail page on wider screens; phones get it in the header instead. */
import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { t } from '../../i18n';

export function BackLink({ to }: { to: string }) {
  return (
    <Link to={to} className="hidden min-h-11 w-fit items-center gap-2 font-semibold text-dim hover:text-accent sm:flex">
      <ChevronLeft aria-hidden className="size-4" />
      {t('Back')}
    </Link>
  );
}
