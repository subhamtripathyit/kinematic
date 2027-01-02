/** Shared look for buttons and button-styled links: 48px tall, 12px radius, 15px bold. */
import { cn } from './cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonStyle {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** stretch to the width of the container */
  block?: boolean;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-lime text-coal hover:brightness-90',
  secondary: 'border border-rule bg-panel text-ink hover:border-accent',
  ghost: 'text-dim hover:text-ink',
  danger: 'border border-danger text-danger hover:bg-danger/10',
};

// min-height (not height) so longer Hindi labels and enlarged text can wrap
const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-4 py-2',
  md: 'min-h-12 px-6 py-2',
  lg: 'min-h-13 px-10 py-3',
};

export const buttonClass = ({ variant = 'primary', size = 'md', block = false }: ButtonStyle = {}) =>
  cn(
    'inline-flex items-center justify-center gap-2 rounded-control text-button font-bold text-center',
    'transition active:scale-[.98] disabled:opacity-50 disabled:active:scale-100',
    VARIANTS[variant],
    SIZES[size],
    block && 'w-full',
  );
