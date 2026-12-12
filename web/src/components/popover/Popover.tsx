import * as PopoverPrimitive from '@radix-ui/react-popover';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface PopoverProps {
  /** Elemento que abre el popover (un botón). */
  trigger: ReactNode;
  title: ReactNode;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * Popover (Figma 17:295) sobre Radix: se abre con clic, Escape o clic fuera lo cierran y el
 * foco vuelve al disparador. Título H4 y texto Body / Small en Brand Gray.
 */
export function Popover({
  trigger,
  title,
  children,
  side = 'bottom',
  align = 'start',
  open,
  onOpenChange,
  className,
}: PopoverProps) {
  const titleId = useId();
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side={side}
          align={align}
          sideOffset={8}
          collisionPadding={16}
          // El título da nombre al dialog (axe: aria-dialog-name)
          aria-labelledby={titleId}
          className={cn(
            'z-50 flex w-max max-w-80 flex-col gap-2.5 rounded-md p-4 shadow-sm',
            'border-(length:--border-subtle-width) border-(--overlay-border) bg-(--overlay-bg)',
            className,
          )}
        >
          <p id={titleId} className="font-display text-h4 text-(--overlay-fg)">
            {title}
          </p>
          <div className="font-body text-body-sm text-(--overlay-fg-secondary)">{children}</div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
