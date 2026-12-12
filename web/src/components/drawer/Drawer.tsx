import * as DialogPrimitive from '@radix-ui/react-dialog';
import type { ReactNode } from 'react';
import { DockLeftIcon } from '@/components/icons';
import { cn } from '@/lib/cn';

export interface DrawerProps {
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Botones de la variante Actions=Visible, alineados abajo a la derecha. */
  actions?: ReactNode;
  /** Elemento que abre el panel (en Figma, el Toggle Button 33:384 con el icono dock-left). */
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: 'left' | 'right';
  /** Nombre accesible del botón de cerrar (para traducirlo). */
  closeLabel?: string;
  className?: string;
}

/**
 * Drawer (Figma 14:274): panel lateral de 400px sobre Radix Dialog, con el mismo
 * comportamiento que el Modal (foco atrapado, Escape, fondo inerte). El botón dock-left de la
 * cabecera cierra el panel.
 */
export function Drawer({
  title,
  description,
  children,
  actions,
  trigger,
  open,
  onOpenChange,
  side = 'right',
  closeLabel = 'Close panel',
  className,
}: DrawerProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {trigger != null && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-(--overlay-backdrop)" />
        <DialogPrimitive.Content
          className={cn(
            'fixed inset-y-0 z-50 flex w-[min(var(--drawer-width),100vw)] flex-col overflow-y-auto',
            'border-(--overlay-border) bg-(--overlay-bg) text-(--overlay-fg)',
            'border-(length:--border-subtle-width)',
            // Radio solo en el lado que da al contenido: X 0 0 X a la derecha, 0 X X 0 a la izquierda
            side === 'right' ? 'right-0 rounded-l-lg border-r-0' : 'left-0 rounded-r-lg border-l-0',
            className,
          )}
          {...(description == null && { 'aria-describedby': undefined })}
        >
          <header className="flex items-start justify-between gap-4 pt-9 pr-9 pl-6">
            <DialogPrimitive.Close
              aria-label={closeLabel}
              className="-m-1 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm [&_svg]:size-6"
            >
              <DockLeftIcon />
            </DialogPrimitive.Close>
            <div className="flex flex-col gap-3">
              <DialogPrimitive.Title className="font-display text-h3">
                {title}
              </DialogPrimitive.Title>
              {description != null && (
                <DialogPrimitive.Description className="font-body text-body-sm text-(--overlay-fg-secondary)">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
          </header>
          {children != null && (
            <div className="mt-9 px-6 font-body text-body [&_small]:mt-3 [&_small]:block [&_small]:text-caption [&_small]:text-(--overlay-fg-secondary)">
              {children}
            </div>
          )}
          {actions != null && (
            <footer className="mt-auto flex flex-wrap justify-end gap-3 px-6 pt-6 pb-6">
              {actions}
            </footer>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
