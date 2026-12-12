import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/lib/cn';
import { badgeVariants, type BadgeVariantProps } from './badge-variants';

export interface BadgeProps extends ComponentPropsWithRef<'span'>, BadgeVariantProps {}

/** Etiqueta no interactiva (spec §7.3): tecnologías, categorías, estados. */
export function Badge({ variant, className, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
