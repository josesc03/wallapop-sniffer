import type { ComponentPropsWithRef, ReactNode } from 'react';
import { statusIcons, type Status } from '@/components/icons';
import { cn } from '@/lib/cn';
import { alertVariants } from './alert-variants';

export interface AlertProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  variant: Status;
  /** Texto en negrita opcional antes del mensaje. */
  title?: ReactNode;
}

/**
 * Alert inline y persistente (Figma 5:591, spec §10.1). Icono + texto: el color nunca es el
 * único indicador. role="alert" en errores (se anuncia al momento) y role="status" en el resto.
 */
export function Alert({ variant, title, className, children, ...props }: AlertProps) {
  const Icon = statusIcons[variant];
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <Icon className="size-6 shrink-0" />
      <div className="min-w-0 flex-1">
        {title != null && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
