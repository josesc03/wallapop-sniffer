import { Slot } from '@radix-ui/react-slot';
import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { cn } from '@/lib/cn';
import { buttonVariants, type ButtonVariantProps } from './button-variants';

export interface ButtonProps extends ComponentPropsWithRef<'button'>, ButtonVariantProps {
  /**
   * Renderiza el hijo (p. ej. un `<a>`) con los estilos del botón. Útil cuando la acción navega.
   * Con `disabled`, el hijo recibe `aria-disabled` y sale del orden de tabulación (spec §8.3).
   */
  asChild?: boolean;
}

export function Button({
  asChild = false,
  variant,
  className,
  type,
  disabled,
  onClick,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant }), className);

  if (asChild) {
    // Un <a> no tiene `disabled` nativo: se marca con ARIA y se bloquea el clic
    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    };
    return (
      <Slot
        className={classes}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={handleClick}
        {...props}
      />
    );
  }

  return (
    <button
      // type="button" por defecto: en un formulario el envío debe ser explícito
      type={type ?? 'button'}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      {...props}
    />
  );
}
