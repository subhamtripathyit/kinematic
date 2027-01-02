/** "/privacy": what stays on the device and what leaves it. Every statement must match the code. */
import { useAuth } from '../../cloud/AuthGate';
import { PageContainer } from '../../components/layout/PageContainer';
import { PageHeader } from '../../components/layout/PageHeader';
import { ButtonLink } from '../../components/ui/Button';
import { usePageMeta } from '../../hooks/usePageMeta';
import { t } from '../../i18n';
import { BackLink } from './BackLink';

const SECTIONS = [
  ['You control recording', 'Recording is optional and off by default. If you turn it on, you can download the video to your device. Microphone audio is a separate choice. Recordings are not uploaded.'],
  ['Your workout history', 'Workout and body data are saved in this browser, and anyone using this browser profile can see them. Clearing site data erases them, so export a backup from History first.'],
  ['What the app downloads', 'The first workout downloads the pose-tracking model from Google and jsDelivr. Your video is not sent to them.'],
];

export default function PrivacyPage() {
  const { status } = useAuth();
  const intro = t('Your phone or laptop analyses movement inside the browser. Your camera video stays on your device.');
  usePageMeta(t('Camera privacy'), intro);
  const sections =
    status === 'off'
      ? SECTIONS
      : [...SECTIONS, ['Signing in', 'Your email and password go to Supabase, which handles accounts. Signing in does not upload or sync your workout or body data.']];

  return (
    <PageContainer className="max-w-2xl! space-y-10 lg:px-5!">
      <BackLink to="/" />
      <div className="space-y-6">
        <PageHeader title={t('Camera privacy')} />
        <p className="text-dim">{intro}</p>
      </div>
      {sections.map(([title, body]) => (
        <section key={title} className="space-y-3">
          <h2 className="text-heading font-bold tracking-tight">{t(title)}</h2>
          <p className="text-dim">{t(body)}</p>
        </section>
      ))}
      <ButtonLink to="/" size="lg" block>
        {t('Back to home')}
      </ButtonLink>
    </PageContainer>
  );
}
