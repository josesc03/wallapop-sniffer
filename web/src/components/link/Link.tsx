import { Slot, Slottable } from '@radix-ui/react-slot';
import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/lib/cn';
import { linkVariants, type LinkVariantProps } from './link-variants';

export interface LinkProps extends ComponentPropsWithRef<'a'>, LinkVariantProps {
  /**
   * Un enlace deshabilitado no es navegable: se renderiza sin `href`, con `role="link"` y
   * `aria-disabled="true"`, fuera del orden de tabulación (spec §7.2).
   */
  disabled?: boolean;
  /** Abre en una pestaña nueva con `rel="noopener noreferrer"` y lo anuncia a lectores de pantalla. */
  external?: boolean;
  /** Renderiza el hijo (p. ej. el Link de un router) con los estilos y el comportamiento del enlace. */
  asChild?: boolean;
  /** Texto oculto de los enlaces externos (para traducirlo). */
  externalLabel?: string;
}

export function Link({
  variant,
  disabled = false,
  external = false,
  asChild = false,
  externalLabel = '(opens in a new tab)',
  className,
  href,
  children,
  ...props
}: LinkProps) {
  const Comp = asChild ? Slot : 'a';
  const classes = cn(linkVariants({ variant }), className);

  if (disabled) {
    return (
      <Comp role="link" aria-disabled="true" className={classes} {...props}>
        {children}
      </Comp>
    );
  }

  return (
    <Comp
      href={href}
      className={classes}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      {...props}
    >
      <Slottable>{children}</Slottable>
      {external && <span className="sr-only"> {externalLabel}</span>}
    </Comp>
  );
}
