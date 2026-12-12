import { cva } from 'class-variance-authority';

export const alertVariants = cva(
  [
    'flex items-center gap-3 rounded-md p-4 font-body text-body',
    'border-(length:--alert-border-width)',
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
