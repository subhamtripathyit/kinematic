/** The animated form demo with read-aloud, dressed in the new theme. */
import { FormDemo } from '../../ui/demo/FormDemo';

/** FormDemo is styled by the old variables: point them at the theme, and keep its list bullets. */
const DEMO_THEME =
  '[--bg:var(--k-panel)] [--border:var(--k-rule)] [--primary:var(--k-accent)] [--text:var(--k-ink)] [--text-muted:var(--k-dim)] [--warn:var(--k-warn)] [--surface-2:var(--k-bg)] [--radius:18px] [--gap:16px] [&_ul]:list-disc';

export function ThemedDemo({ exerciseId }: { exerciseId: string }) {
  return (
    <div className={DEMO_THEME}>
      <FormDemo key={exerciseId} exerciseId={exerciseId} speakOnOpen={false} />
    </div>
  );
}
