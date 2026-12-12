import { cva } from 'class-variance-authority';

/*
 * Figma 5:596: 500px de ancho, borde de 2px, radio 8px, sombra md.
 * Colores semánticos por tipo en lugar del Brand Gray de Figma ().
 */
export const toastVariants = cva(
  [
    'flex w-full items-center gap-3 rounded-md px-4 py-4.25 font-body text-body shadow-md',
    'border-(length:--toast-border-width)',
  ],
  {
    variants: {
      variant: {
        error: 'border-(--feedback-error-fg) bg-(--feedback-error-bg) text-(--feedback-error-fg)',
        success:
          'border-(--feedback-success-fg) bg-(--feedback-success-bg) text-(--feedback-success-fg)',
        warning:
          'border-(--feedback-warning-fg) bg-(--feedback-warning-bg) text-(--feedback-warning-fg)',
        info: 'border-(--feedback-info-fg) bg-(--feedback-info-bg) text-(--feedback-info-fg)',
      },
    },
  },
);
