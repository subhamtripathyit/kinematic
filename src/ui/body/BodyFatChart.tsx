/** Plots saved body-fat visual ranges and measured percentages. */
import { t } from '../../i18n';
import type { BodyFatEntry } from '../../state/body';
import { bodyFatRange } from '../../state/bodyFat';
import { useWidth } from '../components/useWidth';
import styles from './BodyFatChart.module.css';

/** Display visual entries as bands and user-entered percentages as points. */
export function BodyFatChart({ entries }: { entries: BodyFatEntry[] }) {
  const [ref, measuredWidth] = useWidth<HTMLDivElement>();
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const width = Math.max(280, measuredWidth - 32);
  const height = 260;
  const pad = { top: 22, right: 18, bottom: 45, left: 42 };
  const max = Math.max(60, ...sorted.map((entry) => entry.measuredPercent ?? 0));
  const labelEvery = Math.max(1, Math.ceil(sorted.length / (width < 480 ? 3 : 6)));
  const x = (index: number) => pad.left + (sorted.length === 1 ? (width - pad.left - pad.right) / 2 : index * (width - pad.left - pad.right) / (sorted.length - 1));
  const y = (value: number) => pad.top + (height - pad.top - pad.bottom) * (1 - value / max);

  if (sorted.length === 0) return <p ref={ref} className={styles.empty}>{t('No body-fat entries yet.')}</p>;

  return (
    <div ref={ref} className={styles.wrap}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={t('Body-fat progress chart')}>
        {[0, max / 2, max].map((tick) => (
          <g key={tick}>
            <line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} className={styles.grid} />
            <text x={pad.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle" className={styles.axis}>{Math.round(tick)}%</text>
          </g>
        ))}
        {sorted.map((entry, index) => {
          const range = bodyFatRange(entry);
          const upper = range.max ?? max;
          const center = x(index);
          const title = `${entry.date}: ${t('Visual estimate')} ${t(range.label)}${entry.measuredPercent === undefined ? '' : ` · ${t('Entered measurement')} ${entry.measuredPercent}%`}`;
          return (
            <g key={entry.id}>
              <rect x={center - 10} y={y(upper)} width={20} height={Math.max(2, y(range.min) - y(upper))} rx={4} className={styles.band}>
                <title>{title}</title>
              </rect>
              {range.max === null && <text x={center} y={y(max) - 4} textAnchor="middle" className={styles.axis}>↑</text>}
              {entry.measuredPercent !== undefined && <circle cx={center} cy={y(entry.measuredPercent)} r={5} className={styles.point}><title>{title}</title></circle>}
              {(index % labelEvery === 0 || index === sorted.length - 1) && (
                <text x={center} y={height - 12} textAnchor="middle" className={styles.axis}>
                  {new Date(`${entry.date}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className={styles.legend}>{t('Shaded bands are visual ranges. Dots are entered percentages. An arrow means the range has no upper bound.')}</p>
    </div>
  );
}
