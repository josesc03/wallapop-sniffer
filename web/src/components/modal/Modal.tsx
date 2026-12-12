import * as DialogPrimitive from '@radix-ui/react-dialog';
import type { ReactNode, RefObject } from 'react';
import { CloseIcon } from '@/components/icons';
import { cn } from '@/lib/cn';

export interface ModalProps {
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Botones de la variante Actions=Visible (p. ej. Secondary "Cancel" + Primary "Confirm"). */
  actions?: ReactNode;
  /** Elemento que abre el modal; opcional si se controla con open/onOpenChange. */
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Modal requerido: sin cierre por Escape, clic fuera ni botón de cerrar. Solo para confirmar
   * acciones destructivas (spec §12); debe incluir `actions` con una salida explícita.
   */
  required?: boolean;
  /**
   * Elemento que recibe el foco al cerrar cuando el modal se abre sin `trigger` (modo
   * controlado). Sin él, el foco caería en <body>.
   */
  returnFocusRef?: RefObject<HTMLElement | null>;
  /** Nombre accesible del botón de cerrar (para traducirlo). */
  closeLabel?: string;
  className?: string;
}

/**
 * Modal (Figma 12:196) sobre Radix Dialog: foco atrapado y devuelto al disparador, Escape
 * cierra, el fondo queda inerte y el título es el nombre accesible. 480px, radio 12px.
 */
export function Modal({
  title,
  description,
  children,
  actions,
  trigger,
  open,
  onOpenChange,
  required = false,
  closeLabel = 'Close dialog',
  returnFocusRef,
  className,
}: ModalProps) {
  const block = (event: Event) => {
    if (required) event.preventDefault();
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {trigger != null && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-(--overlay-backdrop)" />
        <DialogPrimitive.Content
          onCloseAutoFocus={(event) => {
            if (returnFocusRef?.current) {
              event.preventDefault();
              returnFocusRef.current.focus();
            }
          }}
          onEscapeKeyDown={block}
          onPointerDownOutside={block}
          onInteractOutside={block}
          className={cn(
            'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[min(var(--modal-width),calc(100vw-2rem))] -translate-1/2 flex-col overflow-y-auto rounded-lg',
            'border-(length:--border-subtle-width) border-(--overlay-border) bg-(--overlay-bg) text-(--overlay-fg)',
            className,
          )}
          {...(description == null && { 'aria-describedby': undefined })}
        >
          <header className="flex flex-col gap-3 px-9 pt-9 pr-16">
            <DialogPrimitive.Title className="font-display text-h4">{title}</DialogPrimitive.Title>
            {description != null && (
              <DialogPrimitive.Description className="font-body text-body-sm text-(--overlay-fg-secondary)">
                {description}
              </DialogPrimitive.Description>
            )}
          </header>
          {children != null && (
            <div className="mt-8 px-6 font-body text-body [&_small]:mt-3 [&_small]:block [&_small]:text-caption [&_small]:text-(--overlay-fg-secondary)">
              {children}
            </div>
          )}
          {actions != null ? (
            <footer className="mt-9 flex flex-wrap justify-end gap-3 px-6 pb-9">{actions}</footer>
          ) : (
            <div className="pb-6" />
          )}
          {!required && (
            <DialogPrimitive.Close
              aria-label={closeLabel}
              className="absolute top-7 right-6 inline-flex size-8 cursor-pointer items-center justify-center rounded-sm"
            >
              <CloseIcon className="size-5" />
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
