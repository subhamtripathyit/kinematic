/** Joins class names, skipping empty ones. It does not resolve conflicting Tailwind utilities. */
export const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ');
