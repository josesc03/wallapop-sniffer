import { cva, type VariantProps } from 'class-variance-authority';

/*
 * Hover y pressed solo se aplican si el botón está habilitado, tanto con `disabled` nativo
 * como con `aria-disabled` (asChild → <a>). Spec §8.3: un control deshabilitado no muestra
 * hover ni pressed.
 */
export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 rounded-md px-6 py-3',
    'font-body text-button whitespace-nowrap select-none',
    'cursor-pointer transition-colors duration-150',
    'disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
  ],
  {
    variants: {
      variant: {
        primary: [
          'bg-(--button-primary-bg) text-(--button-primary-fg)',
          'hover:not-disabled:not-aria-disabled:bg-(--button-primary-bg-hover)',
          'active:not-disabled:not-aria-disabled:bg-(--button-primary-bg-pressed)',
          'disabled:bg-(--button-primary-bg-disabled) aria-disabled:bg-(--button-primary-bg-disabled)',
        ],
        secondary: [
          'border-(length:--button-border-width) border-(--button-secondary-fg)',
          'bg-(--button-secondary-bg) text-(--button-secondary-fg)',
          'hover:not-disabled:not-aria-disabled:bg-(--button-secondary-bg-hover)',
          'active:not-disabled:not-aria-disabled:bg-(--button-secondary-bg-pressed)',
          'disabled:border-(--button-secondary-fg-disabled) disabled:text-(--button-secondary-fg-disabled)',
          'aria-disabled:border-(--button-secondary-fg-disabled) aria-disabled:text-(--button-secondary-fg-disabled)',
        ],
        ghost: [
          'bg-transparent text-(--button-ghost-fg)',
          'hover:not-disabled:not-aria-disabled:bg-(--button-ghost-bg-hover)',
          'active:not-disabled:not-aria-disabled:bg-(--button-ghost-bg-pressed)',
          'disabled:text-(--button-ghost-fg-disabled) aria-disabled:text-(--button-ghost-fg-disabled)',
        ],
        /*
         * Botones de marca de terceros: solo para enlaces a ese servicio, con su
         * logotipo como primer hijo. Mismas medidas y estados que el resto; disabled al 40 %.
         */
        github: [
          'bg-(--button-github-bg) text-(--button-brand-fg) [&_svg]:size-4 [&_svg]:shrink-0',
          'hover:not-disabled:not-aria-disabled:bg-(--button-github-bg-hover)',
          'active:not-disabled:not-aria-disabled:bg-(--button-github-bg-pressed)',
          'disabled:opacity-40 aria-disabled:opacity-40',
        ],
        linkedin: [
          'bg-(--button-linkedin-bg) text-(--button-brand-fg) [&_svg]:size-4 [&_svg]:shrink-0',
          'hover:not-disabled:not-aria-disabled:bg-(--button-linkedin-bg-hover)',
          'active:not-disabled:not-aria-disabled:bg-(--button-linkedin-bg-pressed)',
          'disabled:opacity-40 aria-disabled:opacity-40',
        ],
      },
    },
    defaultVariants: { variant: 'primary' },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
