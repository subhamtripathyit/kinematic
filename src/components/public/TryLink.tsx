/** Button into the real app. Signed-out visitors are told first that a sign-in comes next. */
import { useAuth } from '../../cloud/AuthGate';
import { t } from '../../i18n';
import { ButtonLink } from '../ui/Button';
import type { ButtonStyle } from '../ui/buttonClass';

interface Props extends ButtonStyle {
  to: string;
  /** what the button says when no sign-in stands in the way */
  label: string;
  className?: string;
}

export function TryLink({ label, ...props }: Props) {
  const { status } = useAuth();
  return <ButtonLink {...props}>{status === 'out' ? t('Sign in to try it') : label}</ButtonLink>;
}
