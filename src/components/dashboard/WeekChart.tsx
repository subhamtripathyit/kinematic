/** This week's workouts as one bar per day, today highlighted. */
import { speechLang, t } from '../../i18n';
import type { WeekDay } from '../../state/dashboard';
import { cn } from '../ui/cn';

export function WeekChart({ days }: { days: WeekDay[] }) {
  const most = Math.max(1, ...days.map((d) => d.count));
  const name = (date: Date, weekday: 'narrow' | 'long') => date.toLocaleDateString(speechLang(), { weekday });
  return (
    <ul className="grid grid-cols-7 gap-2">
      {days.map((day) => (
        <li key={day.date.getDay()} className="flex flex-col items-center gap-4" aria-label={`${name(day.date, 'long')}: ${t('Workouts: {n}', { n: day.count })}`}>
          <div aria-hidden className="flex h-29 w-full max-w-8 items-end">
            <div
              className={cn('w-full', day.count ? cn('rounded-md', day.today ? 'bg-lime' : 'bg-rule') : cn('h-px', day.today ? 'bg-accent' : 'bg-rule'))}
              style={day.count ? { height: `${Math.max(25, (day.count / most) * 100)}%` } : undefined}
            />
          </div>
          <span aria-hidden className={cn('text-caption', day.today ? 'font-bold text-ink' : 'text-dim')}>
            {name(day.date, 'narrow')}
          </span>
        </li>
      ))}
    </ul>
  );
}
