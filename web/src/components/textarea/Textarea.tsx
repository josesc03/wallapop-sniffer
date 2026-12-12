import type { ComponentPropsWithRef, ReactNode } from 'react';
import {
  describedBy,
  FieldLabel,
  FieldMessages,
  fieldControlStyles,
  useFieldIds,
} from '@/components/field';
import { cn } from '@/lib/cn';

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
}

/**
 * Textarea (Figma 5:272): 120px de alto mínimo, redimensionable en vertical.
 * Enter inserta un salto de línea (nativo).
 */
export function Textarea({
  label,
  hint,
  error,
  id,
  disabled,
  className,
  wrapperClassName,
  'aria-describedby': ariaDescribedBy,
  ...props
}: TextareaProps) {
  const { fieldId, hintId, errorId } = useFieldIds(id);
  const hasError = error != null;

  return (
    <div className={cn('flex flex-col gap-2', wrapperClassName)}>
      <FieldLabel htmlFor={fieldId} disabled={disabled}>
        {label}
      </FieldLabel>
      <textarea
        id={fieldId}
        disabled={disabled}
        aria-invalid={hasError || undefined}
        aria-describedby={describedBy(ariaDescribedBy, hint != null && hintId, hasError && errorId)}
        className={cn(fieldControlStyles(), 'min-h-30 resize-y py-4', className)}
        {...props}
      />
      <FieldMessages hint={hint} error={error} hintId={hintId} errorId={errorId} />
    </div>
  );
}
