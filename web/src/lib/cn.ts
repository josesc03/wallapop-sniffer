import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/*
 * tailwind-merge no lee nuestro theme.css. Sin esta config interpreta `text-h1` como un color
 * y lo elimina al combinarlo con `text-primary`. Mantener sincronizado con src/styles/tokens/theme.css.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'display-lg',
        'display-sm',
        'h1',
        'h2',
        'h3',
        'h4',
        'body-lg',
        'body',
        'body-sm',
        'caption',
        'button',
        'data-sm',
      ],
      color: [
        'primary',
        'secondary',
        'muted',
        'link',
        'inverse',
        'error',
        'success',
        'warning',
        'info',
        'page',
        'subtle',
        'action-primary',
        'focus',
      ],
      radius: ['sm', 'md', 'lg', 'full'],
      shadow: ['sm', 'md', 'lg'],
    },
  },
});

/** Combina clases condicionales y resuelve conflictos de Tailwind. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
