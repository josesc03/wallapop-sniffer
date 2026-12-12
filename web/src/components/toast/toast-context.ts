import { createContext, useContext, type ReactNode } from 'react';
import type { Status } from '@/components/icons';

export interface ToastOptions {
  variant: Status;
  message: ReactNode;
  title?: ReactNode;
  /**
   * Milisegundos hasta el cierre automático. Por defecto 5 s; los errores no se cierran solos
   * (Infinity) para cumplir WCAG 2.2.1. El contador se pausa con hover y con foco (Radix).
   */
  duration?: number;
}

export interface ToastItem extends ToastOptions {
  id: string;
  open: boolean;
}

export interface ToastContextValue {
  /** Muestra un toast y devuelve su id. */
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast() must be used inside <ToastProvider>');
  return context;
}

export const DEFAULT_TOAST_DURATION = 5000;
