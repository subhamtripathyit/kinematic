/** Button and ButtonLink: the same styles for actions and for navigation. */
import type { ComponentProps } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { buttonClass, type ButtonStyle } from './buttonClass';
import { cn } from './cn';

export function Button({ variant, size, block, className, type = 'button', ...props }: ComponentProps<'button'> & ButtonStyle) {
  return <button type={type} className={cn(buttonClass({ variant, size, block }), className)} {...props} />;
}

export function ButtonLink({ variant, size, block, className, ...props }: LinkProps & ButtonStyle) {
  return <Link className={cn(buttonClass({ variant, size, block }), className)} {...props} />;
}
