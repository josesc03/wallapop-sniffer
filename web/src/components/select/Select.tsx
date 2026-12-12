import * as SelectPrimitive from '@radix-ui/react-select';
import type { ReactNode } from 'react';
import {
  describedBy,
  FieldLabel,
  FieldMessages,
  fieldControlStyles,
  useFieldIds,
} from '@/components/field';
import { cn } from '@/lib/cn';

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface SelectProps {
  label: ReactNode;
  options: SelectOption[];
  placeholder?: ReactNode;
  /** Con `name`, Radix añade un <select> oculto y el valor viaja en el envío del formulario. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  id?: string;
  className?: string;
  wrapperClassName?: string;
}

function ChevronDown() {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 8" fill="none" className="h-2 w-3 shrink-0">
      <path
        d="M1 1.5 6 6.5l5-5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Select (Figma 5:320 + menú 31:313) sobre Radix Select: teclado, typeahead y ARIA de listbox.
 * Trigger de 58px como en Figma. Menú con borde de 2px, items de 48px separados por líneas.
 */
export function Select({
  label,
  options,
  placeholder,
  name,
  value,
  defaultValue,
  onValueChange,
  disabled,
  required,
  hint,
  error,
  id,
  className,
  wrapperClassName,
}: SelectProps) {
  const { fieldId, hintId, errorId } = useFieldIds(id);
  const hasError = error != null;

  return (
    <div className={cn('flex flex-col gap-2', wrapperClassName)}>
      <FieldLabel htmlFor={fieldId} disabled={disabled}>
        {label}
      </FieldLabel>
      <SelectPrimitive.Root
        name={name}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
        required={required}
      >
        <SelectPrimitive.Trigger
          id={fieldId}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy(hint != null && hintId, hasError && errorId)}
          className={cn(
            fieldControlStyles(),
            'group flex h-14.5 cursor-pointer items-center justify-between gap-2 text-left',
            'data-placeholder:text-(--field-placeholder) aria-invalid:data-placeholder:text-(--field-error-fg)',
            'disabled:data-placeholder:text-(--field-fg-disabled)',
            className,
          )}
        >
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon className="text-(--field-placeholder) group-disabled:text-(--field-fg-disabled) group-aria-invalid:text-(--field-error-fg)">
            <ChevronDown />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            className={cn(
              'z-50 w-(--radix-select-trigger-width) overflow-hidden rounded-md bg-(--field-bg)',
              'border-(length:--select-menu-border-width) border-(--field-border)',
              'max-h-[min(14.375rem,var(--radix-select-content-available-height))]',
            )}
          >
            <SelectPrimitive.Viewport
              className={cn(
                'divide-y divide-(--field-border) px-3 py-1',
                // Barra de scroll de Figma: ver la utilidad select-scrollbar en globals.css
                'select-scrollbar',
              )}
            >
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={cn(
                    'my-1 flex h-12 cursor-pointer items-center px-3.25 font-body text-body text-(--field-fg) outline-none select-none',
                    'active:bg-(--select-item-bg-pressed) data-highlighted:bg-(--select-item-bg-hover)',
                    'data-disabled:cursor-not-allowed data-disabled:text-(--field-label-fg-disabled)',
                    'data-disabled:active:bg-transparent',
                  )}
                >
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
      <FieldMessages hint={hint} error={error} hintId={hintId} errorId={errorId} />
    </div>
  );
}
