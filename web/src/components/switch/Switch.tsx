import type { ComponentPropsWithRef, ReactNode } from 'react';
import { describedBy, FieldMessages, useFieldIds } from '@/components/field';
import { cn } from '@/lib/cn';

export interface SwitchProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'role'> {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
}

/**
 * Switch (Figma 5:424): checkbox nativo con role="switch" ().
 * Pista de 40 × 24px y bola de 18px: Brand apagado, Brand White sobre Brand encendido.
 * La bola es un <span> hermano (peer) en vez de ::before, que no es fiable sobre <input>.
 */
export function Switch({
  label,
  hint,
  error,
  id,
  disabled,
  className,
  wrapperClassName,
  'aria-describedby': ariaDescribedBy,
  ...props
}: SwitchProps) {
  const { fieldId, hintId, errorId } = useFieldIds(id);
  const hasError = error != null;

  return (
    <div className={cn('flex flex-col gap-1', wrapperClassName)}>
      <label
        htmlFor={fieldId}
        className={cn(
          'inline-flex min-h-11 cursor-pointer items-center gap-2.5 font-body text-body text-(--field-label-fg)',
          disabled && 'cursor-not-allowed text-(--field-label-fg-disabled)',
        )}
      >
        <span className="relative inline-flex shrink-0">
          <input
            type="checkbox"
            role="switch"
            id={fieldId}
            disabled={disabled}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy(
              ariaDescribedBy,
              hint != null && hintId,
              hasError && errorId,
            )}
            className={cn(
              'peer h-6 w-10 cursor-pointer appearance-none rounded-full bg-(--field-bg)',
              'border-(length:--field-border-width) border-(--field-border)',
              'transition-colors duration-150',
              'hover:not-disabled:shadow-[inset_0_0_0_1px_var(--field-border)]',
              'checked:bg-(--control-selected)',
              'disabled:cursor-not-allowed disabled:border-(--field-border-disabled)',
              'disabled:checked:bg-(--control-selected-disabled)',
              'aria-invalid:border-(--field-error-border)',
              className,
            )}
            {...props}
          />
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-0.75 left-1 size-4.5 rounded-full bg-(--control-selected)',
              'transition-transform duration-150',
              'peer-checked:translate-x-3.5 peer-checked:bg-(--switch-thumb-on)',
              'peer-disabled:bg-(--control-selected-disabled)',
              'peer-disabled:peer-checked:bg-[color-mix(in_srgb,var(--switch-thumb-on)_var(--disabled-mix),transparent)]',
            )}
          />
        </span>
        {label}
      </label>
      <FieldMessages hint={hint} error={error} hintId={hintId} errorId={errorId} />
    </div>
  );
}
