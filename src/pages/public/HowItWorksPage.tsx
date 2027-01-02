/** "/how-it-works": what happens in a set, from picking a movement to hearing cues. */
import { Link } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { PageHeader } from '../../components/layout/PageHeader';
import { FeedPreview } from '../../components/public/FeedPreview';
import { Features, Steps } from '../../components/public/Sections';
import { TryLink } from '../../components/public/TryLink';
import { usePageMeta } from '../../hooks/usePageMeta';
import { t } from '../../i18n';

export default function HowItWorksPage() {
  const intro = t('Pick an exercise and place your phone where the camera can see your whole body. Kinematic tracks your movement and speaks coaching cues during each set.');
  usePageMeta(t('How it works'), intro);

  return (
    <PageContainer className="space-y-16">
      <div className="space-y-6">
        <PageHeader title={t('How it works')} />
        <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-12">
          <div className="mx-auto w-full max-w-143">
            <FeedPreview />
          </div>
          <div className="space-y-6">
            <p className="text-base text-dim md:text-lg">{intro}</p>
            <Link to="/privacy" className="flex min-h-14 items-center justify-between gap-4 rounded-card bg-panel px-4 py-3 font-semibold hover:ring-2 hover:ring-accent">
              {t('Camera privacy')}
              <span className="text-button text-accent">{t('Read more')}</span>
            </Link>
            <TryLink to="/app/exercises/squat" label={t('Try a squat demo')} size="lg" block />
          </div>
        </div>
      </div>
      <Steps title="Three steps to start" />
      <Features />
    </PageContainer>
  );
}
