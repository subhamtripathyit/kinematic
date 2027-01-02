/** English / Hindi toggle. The parent saves the choice and re-renders. */
import { LANGS, type Lang } from '../../i18n';
import { cn } from '../ui/cn';

export function LanguageSwitch({ value, onChange }: { value: Lang; onChange: (lang: Lang) => void }) {
  return (
    <div role="radiogroup" aria-label="Language" className="inline-flex rounded-full bg-panel p-1">
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          role="radio"
          aria-checked={value === l.id}
          aria-label={l.label}
          onClick={() => onChange(l.id)}
          className={cn('min-h-8 min-w-10 rounded-full px-2 text-caption font-bold pointer-coarse:min-h-10', value === l.id ? 'bg-lime text-coal' : 'text-dim')}
        >
          {l.id === 'en' ? 'EN' : 'हिं'}
        </button>
      ))}
    </div>
  );
}
