/** Lets users log dated visual body-fat ranges or entered measurements. */
import { useState } from 'react';
import { t } from '../../i18n';
import { addBodyFatEntry, removeBodyFatEntry, todayKey, type BodyData, type BodyFatReference } from '../../state/body';
import { BODY_FAT_RANGES, bodyFatRange } from '../../state/bodyFat';
import styles from './BodyFatSection.module.css';

const maleSheet = '/body-fat-male-reference.png';
const femaleSheet = '/body-fat-female-reference.png';

interface Props {
  data: BodyData;
  onChange: (next: BodyData) => void;
}

/** Visual estimate and optional entered percentage, kept as separate dated values. */
export function BodyFatSection({ data, onChange }: Props) {
  const latest = [...(data.bodyFatEntries ?? [])].sort((a, b) => b.date.localeCompare(a.date))[0];
  const [reference, setReference] = useState<BodyFatReference>(latest?.reference ?? 'male');
  const [selected, setSelected] = useState<number | null>(null);
  const [measured, setMeasured] = useState('');
  const [date, setDate] = useState(todayKey());
  const [error, setError] = useState('');
  const entries = [...(data.bodyFatEntries ?? [])].sort((a, b) => b.date.localeCompare(a.date));

  const save = () => {
    const percentage = measured.trim() === '' ? undefined : Number(measured);
    if (selected === null) return setError(t('Choose a reference picture first.'));
    if (!date || date > todayKey()) return setError(t('Choose a date up to today.'));
    if (percentage !== undefined && (!Number.isFinite(percentage) || percentage <= 0 || percentage >= 100)) {
      return setError(t('Enter a percentage greater than 0 and less than 100.'));
    }
    onChange(addBodyFatEntry(data, {
      id: `${date}-${Math.random().toString(36).slice(2, 8)}`,
      date,
      reference,
      rangeIndex: selected,
      ...(percentage === undefined ? {} : { measuredPercent: percentage }),
    }));
    setMeasured('');
    setSelected(null);
    setError('');
  };

  return (
    <section className={styles.section} aria-labelledby="body-fat-title">
      <h2 id="body-fat-title" className={styles.title}>{t('Body-fat estimate')}</h2>
      <p className={styles.muted}>{t('Choose the picture that feels closest to your build. This gives a broad visual range, not a measurement. People with the same body-fat percentage can look different.')}</p>
      <div className={styles.controls}>
        <fieldset className={styles.reference}>
          <legend>{t('Choose reference illustrations')}</legend>
          {(['male', 'female'] as const).map((option) => (
            <button key={option} type="button" aria-pressed={reference === option} className={reference === option ? styles.active : ''}
              onClick={() => { setReference(option); setSelected(null); setError(''); }}>
              {t(option === 'male' ? 'Male' : 'Female')}
            </button>
          ))}
        </fieldset>
      </div>
      <div className={styles.gallery} role="group" aria-label={t('Visual body-fat ranges')}>
        {BODY_FAT_RANGES[reference].map((range, index) => (
          <button key={index} type="button" className={`${styles.card} ${selected === index ? styles.selected : ''}`}
            aria-pressed={selected === index} aria-label={`${t(range.label)} · ${t(reference === 'male' ? 'Male' : 'Female')} ${t('reference illustration')}`}
            onClick={() => { setSelected(index); setError(''); }}>
            <span className={styles.imageFrame} aria-hidden="true">
              <img src={reference === 'male' ? maleSheet : femaleSheet} alt="" style={{ left: `-${index * 100}%` }} />
            </span>
            <span className={styles.rangeLabel}>{t(range.label)}</span>
          </button>
        ))}
      </div>
      <div className={styles.fields}>
        <label>{t('Date')}<input type="date" value={date} max={todayKey()} onChange={(event) => setDate(event.target.value)} /></label>
        <label>{t('Have a measured body-fat percentage? Enter it here (optional).')}
          <input type="number" min="0.1" max="99.9" step="0.1" inputMode="decimal" value={measured}
            onChange={(event) => { setMeasured(event.target.value); setError(''); }} />
        </label>
        <button type="button" className="btn-primary" onClick={save}>{t('Save body-fat entry')}</button>
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <p className={styles.muted}>{t('These pictures are examples. They cannot determine your body-fat percentage or diagnose a health condition.')}</p>
      {latest && (
        <p className={styles.latest}>
          {t('Latest entry')} · {latest.measuredPercent === undefined
            ? `${t('Visual estimate')}: ${t(bodyFatRange(latest).label)}`
            : `${t('Entered measurement')}: ${latest.measuredPercent}% · ${t('Visual reference')}: ${t(bodyFatRange(latest).label)}`}
        </p>
      )}
      {entries.length > 0 && (
        <ul className={styles.entries}>
          {entries.map((entry) => (
            <li key={entry.id}>
              <span>{entry.date}</span>
              <span>{entry.measuredPercent === undefined ? t('Visual estimate') : t('Entered measurement')} · {entry.measuredPercent === undefined ? t(bodyFatRange(entry).label) : `${entry.measuredPercent}%`}</span>
              <button type="button" onClick={() => onChange(removeBodyFatEntry(data, entry.id))}
                aria-label={t('Delete body-fat entry for {date}', { date: entry.date })}>✕</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
