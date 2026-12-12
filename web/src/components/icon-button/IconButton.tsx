import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/lib/cn';

export interface IconButtonProps extends ComponentPropsWithRef<'button'> {
  /** Obligatorio: un botón solo con icono necesita nombre accesible. */
  'aria-label': string;
}

/**
 * Botón cuadrado de icono (Toggle Button de Figma 33:384): 38px, radio 8px, borde sutil.
 * El icono (24px) va como hijo y debe ser aria-hidden.
 */
export function IconButton({ className, type, ...props }: IconButtonProps) {
  return (
    <button
      type={type ?? 'button'}
      className={cn(
        'inline-flex size-9.5 shrink-0 cursor-pointer items-center justify-center rounded-md text-(--overlay-fg)',
        'border-(length:--border-subtle-width) border-(--overlay-border) bg-(--overlay-bg)',
        'transition-colors duration-150 hover:bg-(--menu-item-bg-hover) [&_svg]:size-6',
        'disabled:cursor-not-allowed disabled:opacity-40',
        className,
      )}
      {...props}
    />
  );
}
