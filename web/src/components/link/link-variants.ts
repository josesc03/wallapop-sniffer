import { cva, type VariantProps } from 'class-variance-authority';

export const linkVariants = cva(
  [
    'rounded-sm text-(--link-fg) decoration-(length:--link-underline-thickness) underline-offset-2',
    'transition-colors duration-150',
    'aria-disabled:cursor-not-allowed aria-disabled:text-(--link-fg-disabled) aria-disabled:no-underline',
  ],
  {
    variants: {
      variant: {
        /** Dentro de texto corrido: siempre subrayado. */
        inline: 'underline',
        /** Navegación, footer, tarjetas: el subrayado aparece en hover (Figma 5:166). */
        standalone:
          'inline-flex min-h-6 items-center no-underline hover:not-aria-disabled:underline',
      },
    },
    defaultVariants: { variant: 'standalone' },
  },
);

export type LinkVariantProps = VariantProps<typeof linkVariants>;
