/** "/exercises/:exerciseId": photo, animated form demo and camera setup for one exercise. */
import { useParams } from 'react-router-dom';
import { ExercisePhoto, hasPhoto } from '../../components/exercise/ExercisePhoto';
import { PageContainer } from '../../components/layout/PageContainer';
import { PageHeader } from '../../components/layout/PageHeader';
import { TryLink } from '../../components/public/TryLink';
import { Eyebrow } from '../../components/ui/Eyebrow';
import { EXERCISES, type ExerciseDefinition } from '../../engine/exercises';
import { usePageMeta } from '../../hooks/usePageMeta';
import { t } from '../../i18n';
import { DEMOS } from '../../ui/demo/demos';
import { FormDemo } from '../../ui/demo/FormDemo';
import { BackLink } from './BackLink';
import { categoryLabel, equipmentLabel } from './catalog';
import { Missing } from './Missing';

/** FormDemo is styled by the old variables: point them at the theme, and keep its list bullets. */
const DEMO_THEME =
  '[--bg:var(--k-panel)] [--border:var(--k-rule)] [--primary:var(--k-accent)] [--text:var(--k-ink)] [--text-muted:var(--k-dim)] [--warn:var(--k-warn)] [--surface-2:var(--k-bg)] [--radius:18px] [--gap:16px] [&_ul]:list-disc';

function Guide({ exercise }: { exercise: ExerciseDefinition }) {
  const name = t(exercise.name);
  usePageMeta(t('How to do {name}.', { name }).replace(/[.।]$/, ''), t(DEMOS[exercise.id]?.howTo ?? exercise.setupHint));

  return (
    <PageContainer className="max-w-2xl! space-y-6 lg:px-5!">
      <BackLink to="/exercises" />
      <PageHeader title={name} />
      {hasPhoto(exercise.id) && <ExercisePhoto exerciseId={exercise.id} eager className="aspect-[1.32] w-full rounded-card" />}
      <Eyebrow>
        {categoryLabel(exercise)} <span className="px-2">/</span> {equipmentLabel(exercise)}
      </Eyebrow>
      <section className="space-y-3">
        <h2 className="text-heading font-bold tracking-tight">{t('How to do it')}</h2>
        <div className={DEMO_THEME}>
          <FormDemo key={exercise.id} exerciseId={exercise.id} speakOnOpen={false} />
        </div>
      </section>
      <section className="space-y-3 pb-2">
        <h2 className="text-heading font-bold tracking-tight">{t('Camera setup')}</h2>
        <p className="text-dim">{t(exercise.setupHint)}</p>
      </section>
      <TryLink to={`/app/exercises/${exercise.id}`} label={t('Set up a workout')} size="lg" block />
    </PageContainer>
  );
}

export default function ExerciseDetailPage() {
  const { exerciseId } = useParams();
  const exercise = EXERCISES.find((e) => e.id === exerciseId);
  return exercise ? <Guide exercise={exercise} /> : <Missing to="/exercises" label={t('Browse exercises')} />;
}
