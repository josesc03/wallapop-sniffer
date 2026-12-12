import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { choiceControlStyles } from '@/components/field';
import { cn } from '@/lib/cn';
import { useRadioGroup } from './radio-context';

export interface RadioProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'name' | 'value' | 'checked'
> {
  value: string;
  label: ReactNode;
}

/**
 * Radio Button nativo (Figma 5:398): círculo de 20px; seleccionado muestra un punto de 10px.
 * Va siempre dentro de <RadioGroup>, que aporta name, valor y estado de error.
 */
export function Radio({ value, label, id, disabled, className, onChange, ...props }: RadioProps) {
  const group = useRadioGroup();
  const generatedId = useId();
  const radioId = id ?? generatedId;
  const isDisabled = disabled ?? group.disabled;
  const controlled = group.value !== undefined;

  return (
    <label
      htmlFor={radioId}
      className={cn(
        'inline-flex min-h-11 cursor-pointer items-center gap-2 font-body text-body text-(--field-label-fg)',
        isDisabled && 'cursor-not-allowed text-(--field-label-fg-disabled)',
      )}
    >
      <input
        type="radio"
        id={radioId}
        name={group.name}
        value={value}
        disabled={isDisabled}
        required={group.required}
        aria-describedby={group.describedBy}
        {...(controlled
          ? { checked: group.value === value }
          : group.defaultValue !== undefined && { defaultChecked: group.defaultValue === value })}
        onChange={(event) => {
          onChange?.(event);
          if (event.target.checked) group.onValueChange?.(value);
        }}
        className={cn(
          choiceControlStyles(),
          'rounded-full',
          group.invalid && 'border-(--field-error-border)',
          'checked:bg-[radial-gradient(circle,var(--control-selected)_5px,transparent_5.5px)]',
          'disabled:checked:bg-[radial-gradient(circle,var(--control-selected-disabled)_5px,transparent_5.5px)]',
          className,
        )}
        {...props}
      />
      {label}
    </label>
  );
}
