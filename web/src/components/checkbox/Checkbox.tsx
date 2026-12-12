import { useEffect, useRef, type ComponentPropsWithRef, type ReactNode } from 'react';
import { choiceControlStyles, describedBy, FieldMessages, useFieldIds } from '@/components/field';
import { cn } from '@/lib/cn';
import { mergeRefs } from '@/lib/merge-refs';

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  label: ReactNode;
  /** Estado mixto (p. ej. "seleccionar todo" con selección parcial). */
  indeterminate?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
}

/**
 * Checkbox nativo (Figma 5:369): caja de 20px, radio 4px.
 * La fila completa (caja + etiqueta) es el objetivo táctil de 44px (spec §9.1).
 */
export function Checkbox({
  label,
  indeterminate = false,
  hint,
  error,
  id,
  disabled,
  className,
  wrapperClassName,
  ref,
  'aria-describedby': ariaDescribedBy,
  ...props
}: CheckboxProps) {
  const { fieldId, hintId, errorId } = useFieldIds(id);
  const innerRef = useRef<HTMLInputElement>(null);
  const hasError = error != null;

  // `indeterminate` solo existe como propiedad del DOM, no como atributo HTML
  useEffect(() => {
    if (innerRef.current) innerRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <div className={cn('flex flex-col gap-1', wrapperClassName)}>
      <label
        htmlFor={fieldId}
        className={cn(
          'inline-flex min-h-11 cursor-pointer items-center gap-2 font-body text-body text-(--field-label-fg)',
          disabled && 'cursor-not-allowed text-(--field-label-fg-disabled)',
        )}
      >
        <input
          ref={mergeRefs(innerRef, ref)}
          type="checkbox"
          id={fieldId}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy(
            ariaDescribedBy,
            hint != null && hintId,
            hasError && errorId,
          )}
          className={cn(
            choiceControlStyles(),
            'rounded-sm [background-size:0.75rem]',
            'checked:border-(--control-selected) checked:bg-(--control-selected) checked:bg-(image:--checkbox-check)',
            'indeterminate:border-(--control-selected) indeterminate:bg-(--control-selected) indeterminate:bg-(image:--checkbox-dash)',
            'disabled:checked:border-transparent disabled:checked:bg-(--control-selected-disabled) disabled:checked:bg-(image:--checkbox-check-disabled)',
            'disabled:indeterminate:border-transparent disabled:indeterminate:bg-(--control-selected-disabled) disabled:indeterminate:bg-(image:--checkbox-dash-disabled)',
            className,
          )}
          {...props}
        />
        {label}
      </label>
      <FieldMessages hint={hint} error={error} hintId={hintId} errorId={errorId} />
    </div>
  );
}
