import type { ComponentPropsWithRef, ReactNode } from 'react';
import {
  describedBy,
  FieldLabel,
  FieldMessages,
  fieldControlStyles,
  useFieldIds,
} from '@/components/field';
import { cn } from '@/lib/cn';

export interface TextInputProps extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  /** Etiqueta visible, obligatoria (spec §9.1). */
  label: ReactNode;
  hint?: ReactNode;
  /** Mensaje de error. Si existe, el campo pasa a estado Error con aria-invalid. */
  error?: ReactNode;
  /** Clases del contenedor (label + campo + mensajes). `className` va al <input>. */
  wrapperClassName?: string;
}

/** Text Input (Figma 5:249): 48px de alto. */
export function TextInput({
  label,
  hint,
  error,
  id,
  disabled,
  className,
  wrapperClassName,
  'aria-describedby': ariaDescribedBy,
  ...props
}: TextInputProps) {
  const { fieldId, hintId, errorId } = useFieldIds(id);
  const hasError = error != null;

  return (
    <div className={cn('flex flex-col gap-2', wrapperClassName)}>
      <FieldLabel htmlFor={fieldId} disabled={disabled}>
        {label}
      </FieldLabel>
      <input
        id={fieldId}
        disabled={disabled}
        aria-invalid={hasError || undefined}
        aria-describedby={describedBy(ariaDescribedBy, hint != null && hintId, hasError && errorId)}
        className={cn(fieldControlStyles(), 'h-12', className)}
        {...props}
      />
      <FieldMessages hint={hint} error={error} hintId={hintId} errorId={errorId} />
    </div>
  );
}
