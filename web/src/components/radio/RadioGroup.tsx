import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { describedBy, FieldMessages } from '@/components/field';
import { cn } from '@/lib/cn';
import { RadioGroupContext } from './radio-context';

export interface RadioGroupProps extends Omit<
  ComponentPropsWithRef<'fieldset'>,
  'onChange' | 'defaultValue'
> {
  /** Texto del <legend>, obligatorio: da nombre al grupo (spec §9.1). */
  legend: ReactNode;
  /** `name` compartido por los radios; se genera si no se pasa. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  required?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  orientation?: 'vertical' | 'horizontal';
}

/** Agrupa Radio Buttons en un <fieldset> con <legend> (spec §9.1). */
export function RadioGroup({
  legend,
  name,
  value,
  defaultValue,
  onValueChange,
  required,
  disabled,
  hint,
  error,
  orientation = 'vertical',
  className,
  children,
  ...props
}: RadioGroupProps) {
  const baseId = useId();
  const hintId = `${baseId}-hint`;
  const errorId = `${baseId}-error`;
  const legendId = `${baseId}-legend`;
  const hasError = error != null;
  const messagesId = describedBy(hint != null && hintId, hasError && errorId);

  return (
    // role="radiogroup": admite aria-invalid / aria-required, que un radio suelto no admite
    <fieldset
      role="radiogroup"
      aria-labelledby={legendId}
      aria-invalid={hasError || undefined}
      aria-required={required || undefined}
      aria-describedby={messagesId}
      className={cn('flex flex-col gap-1', className)}
      disabled={disabled}
      {...props}
    >
      <legend
        id={legendId}
        className={cn(
          'mb-1 font-body text-body-sm text-(--field-label-fg)',
          disabled && 'text-(--field-label-fg-disabled)',
        )}
      >
        {legend}
      </legend>
      <RadioGroupContext
        value={{
          name: name ?? baseId,
          value,
          defaultValue,
          onValueChange,
          disabled,
          required,
          invalid: hasError,
          describedBy: messagesId,
        }}
      >
        <div className={cn('flex', orientation === 'vertical' ? 'flex-col' : 'flex-wrap gap-x-6')}>
          {children}
        </div>
      </RadioGroupContext>
      <FieldMessages hint={hint} error={error} hintId={hintId} errorId={errorId} />
    </fieldset>
  );
}
