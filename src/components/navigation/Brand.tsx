/** Text version of the KINEMATIC mark (the Figma vector cannot be exported yet). */
import { Link } from 'react-router-dom';

export function Brand({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1.5 text-base font-black italic tracking-tight min-[360px]:gap-2 min-[360px]:text-lg">
      <span aria-hidden className="text-3xl leading-none text-accent">
        K
      </span>
      KINEMATIC
    </Link>
  );
}
