/** Shown for an exercise or workout address that matches nothing. */
import { SearchX } from 'lucide-react';
import { PageContainer } from '../../components/layout/PageContainer';
import { ButtonLink } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { t } from '../../i18n';

export function Missing({ to, label }: { to: string; label: string }) {
  return (
    <PageContainer>
      <EmptyState icon={SearchX} title={t('Page not found')} action={<ButtonLink to={to}>{label}</ButtonLink>} />
    </PageContainer>
  );
}
