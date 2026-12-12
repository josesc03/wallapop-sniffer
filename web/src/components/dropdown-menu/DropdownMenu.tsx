import * as DropdownPrimitive from '@radix-ui/react-dropdown-menu';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface DropdownMenuItem {
  label: string;
  icon?: ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
  /** Type=Delete en Figma: color de error. Nunca debe ser el primer item (spec §12). */
  destructive?: boolean;
}

export interface DropdownMenuProps {
  trigger: ReactNode;
  items: DropdownMenuItem[];
  align?: 'start' | 'center' | 'end';
  className?: string;
}

/**
 * Dropdown Menu (Figma 17:291 + items 18:367) sobre Radix: flechas, typeahead, Escape y foco de
 * vuelta al disparador. Items de 40px, radio 8px, icono 20px y texto Body / Small.
 */
export function DropdownMenu({ trigger, items, align = 'start', className }: DropdownMenuProps) {
  return (
    <DropdownPrimitive.Root>
      <DropdownPrimitive.Trigger asChild>{trigger}</DropdownPrimitive.Trigger>
      <DropdownPrimitive.Portal>
        <DropdownPrimitive.Content
          align={align}
          sideOffset={8}
          collisionPadding={16}
          className={cn(
            'z-50 flex min-w-46 flex-col rounded-md p-4 shadow-sm',
            'border-(length:--border-subtle-width) border-(--overlay-border) bg-(--overlay-bg)',
            className,
          )}
        >
          {items.map(({ label, icon, onSelect, disabled, destructive }) => (
            <DropdownPrimitive.Item
              key={label}
              disabled={disabled}
              onSelect={onSelect}
              className={cn(
                'flex h-10 cursor-pointer items-center gap-3 rounded-md px-2.5 font-body text-body-sm outline-none select-none',
                '[&_svg]:size-5 [&_svg]:shrink-0',
                destructive
                  ? 'text-(--menu-item-danger-fg) data-disabled:text-(--menu-item-danger-fg-disabled) data-highlighted:bg-(--menu-item-danger-bg-hover)'
                  : 'text-(--overlay-fg) data-disabled:text-(--menu-item-fg-disabled) data-highlighted:bg-(--menu-item-bg-hover)',
                'data-disabled:cursor-not-allowed',
              )}
            >
              {icon}
              {label}
            </DropdownPrimitive.Item>
          ))}
        </DropdownPrimitive.Content>
      </DropdownPrimitive.Portal>
    </DropdownPrimitive.Root>
  );
}
