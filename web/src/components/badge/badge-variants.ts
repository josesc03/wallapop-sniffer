import { cva, type VariantProps } from 'class-variance-authority';

/* Figma 5:792: 24px de alto, radio 8px, 13px de padding lateral, Data / Small (Inter Bold 12px) */
export const badgeVariants = cva(
  'inline-flex h-6 items-center rounded-md px-3.25 font-body text-data-sm whitespace-nowrap',
  {
    variants: {
      variant: {
        primary: 'bg-(--badge-primary-bg) text-(--badge-primary-fg)',
        secondary: 'bg-(--badge-secondary-bg) text-(--badge-secondary-fg)',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
);

export type BadgeVariantProps = VariantProps<typeof badgeVariants>;
