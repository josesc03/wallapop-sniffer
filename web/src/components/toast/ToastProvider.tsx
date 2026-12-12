import * as ToastPrimitive from '@radix-ui/react-toast';
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { CloseIcon, statusIcons } from '@/components/icons';
import { cn } from '@/lib/cn';
import {
  DEFAULT_TOAST_DURATION,
  ToastContext,
  type ToastItem,
  type ToastOptions,
} from './toast-context';
import { toastVariants } from './toast-variants';

let nextId = 0;

interface ToastProviderProps {
  children: ReactNode;
  /** Nombre de la región para lectores de pantalla (Radix añade el atajo F8). */
  label?: string;
}

/**
 * Proveedor de toasts (Figma 5:596, spec §10.2) sobre Radix Toast:
 * - Región aria-live: errores `assertive` (type="foreground"), resto `polite`.
 * - El auto-cierre se pausa con hover y con foco; los errores no se cierran solos (WCAG 2.2.1).
 * - F8 lleva el foco a la región; Escape cierra el toast enfocado.
 */
export function ToastProvider({ children, label = 'Notifications' }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.map((t) => (t.id === id ? { ...t, open: false } : t)));
  }, []);

  const remove = useCallback((id: string) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((options: ToastOptions) => {
    nextId += 1;
    const id = `toast-${nextId}`;
    setToasts((current) => [...current, { ...options, id, open: true }]);
    return id;
  }, []);

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext value={value}>
      <ToastPrimitive.Provider label={label} swipeDirection="right">
        {children}
        {toasts.map(({ id, open, variant, title, message, duration }) => {
          const Icon = statusIcons[variant];
          return (
            <ToastPrimitive.Root
              key={id}
              open={open}
              onOpenChange={(isOpen) => {
                if (!isOpen) remove(id);
              }}
              type={variant === 'error' ? 'foreground' : 'background'}
              duration={duration ?? (variant === 'error' ? Infinity : DEFAULT_TOAST_DURATION)}
              className={cn(toastVariants({ variant }))}
            >
              <Icon className="size-6 shrink-0" />
              <div className="min-w-0 flex-1">
                {title != null && (
                  <ToastPrimitive.Title className="font-semibold">{title}</ToastPrimitive.Title>
                )}
                <ToastPrimitive.Description>{message}</ToastPrimitive.Description>
              </div>
              <ToastPrimitive.Close
                aria-label="Dismiss notification"
                className="-m-1 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm"
              >
                <CloseIcon className="size-5" />
              </ToastPrimitive.Close>
            </ToastPrimitive.Root>
          );
        })}
        <ToastPrimitive.Viewport className="fixed right-0 bottom-0 z-50 m-0 flex max-h-screen w-full max-w-[calc(var(--toast-width)+2rem)] list-none flex-col gap-2.5 p-4 outline-none" />
      </ToastPrimitive.Provider>
    </ToastContext>
  );
}
