/** Text version of the KINEMATIC mark (the Figma vector cannot be exported yet). */
import { Link } from 'react-router-dom';
import { cn } from '../ui/cn';

export function Brand({ to = '/', small = false }: { to?: string; small?: boolean }) {
  return (
    <Link to={to} className={cn('inline-flex items-center gap-1.5 font-black italic tracking-tight min-[360px]:gap-2', small ? 'text-sm' : 'text-base min-[360px]:text-lg')}>
      <span aria-hidden className={cn('leading-none text-lime', small ? 'text-2xl' : 'text-3xl')}>
        K
      </span>
      KINEMATIC
    </Link>
  );
}
