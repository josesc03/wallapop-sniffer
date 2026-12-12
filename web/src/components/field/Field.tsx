import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface FieldLabelProps extends ComponentPropsWithRef<'label'> {
  disabled?: boolean;
}

/** Etiqueta visible de un campo: Body / Small en Ink Navy, al 40 % si está deshabilitado. */
export function FieldLabel({ disabled, className, ...props }: FieldLabelProps) {
  return (
    // htmlFor llega en props: el linter no puede verlo a través del wrapper
    // eslint-disable-next-line jsx-a11y/label-has-associated-control
    <label
      className={cn(
        'font-body text-body-sm text-(--field-label-fg)',
        disabled && 'text-(--field-label-fg-disabled)',
        className,
      )}
      {...props}
    />
  );
}

/** Texto de ayuda bajo el campo (Caption). */
export function FieldHint({ className, ...props }: ComponentPropsWithRef<'p'>) {
  return (
    <p className={cn('font-body text-caption text-(--field-hint-fg)', className)} {...props} />
  );
}

/** Mensaje de error (Caption en Error Foreground), 8px bajo el campo como en Figma. */
export function FieldError({ className, ...props }: ComponentPropsWithRef<'p'>) {
  return (
    <p className={cn('font-body text-caption text-(--field-error-fg)', className)} {...props} />
  );
}

interface FieldMessagesProps {
  hint?: ReactNode;
  error?: ReactNode;
  hintId: string;
  errorId: string;
}

/** Ayuda y error bajo un campo. El error sustituye visualmente a la ayuda pero ambos se anuncian. */
export function FieldMessages({ hint, error, hintId, errorId }: FieldMessagesProps) {
  return (
    <>
      {hint != null && <FieldHint id={hintId}>{hint}</FieldHint>}
      {error != null && <FieldError id={errorId}>{error}</FieldError>}
    </>
  );
}
