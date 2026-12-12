import { cva } from 'class-variance-authority';

/*
 * Base común de Text Input, Textarea y el trigger de Select (Figma 5:249 / 5:272 / 5:320).
 * Hover: el borde pasa de 1px a 2px. Se dibuja con una sombra interior de 1px para que el
 * contenido no se desplace. Error: aria-invalid (spec §8.4, color también en el placeholder).
 */
export const fieldControlStyles = cva([
  'w-full rounded-md border-(length:--field-border-width) border-(--field-border) bg-(--field-bg)',
  'px-4 font-body text-body text-(--field-fg) placeholder:text-(--field-placeholder)',
  'transition-shadow duration-150',
  'hover:not-disabled:shadow-[inset_0_0_0_1px_var(--field-border)]',
  'disabled:cursor-not-allowed disabled:border-(--field-border-disabled)',
  'disabled:text-(--field-fg-disabled) disabled:placeholder:text-(--field-fg-disabled)',
  'aria-invalid:border-(--field-error-border) aria-invalid:bg-(--field-error-bg)',
  'aria-invalid:text-(--field-error-fg) aria-invalid:placeholder:text-(--field-error-fg)',
  'aria-invalid:hover:not-disabled:shadow-[inset_0_0_0_1px_var(--field-error-border)]',
]);

/* Base común de Checkbox y Radio: caja de 20px, borde 1px → 2px en hover */
export const choiceControlStyles = cva([
  'size-5 shrink-0 cursor-pointer appearance-none bg-(--field-bg) bg-center bg-no-repeat',
  'border-(length:--field-border-width) border-(--field-border)',
  'hover:not-disabled:shadow-[inset_0_0_0_1px_var(--field-border)]',
  'disabled:cursor-not-allowed disabled:border-(--field-border-disabled)',
  'aria-invalid:border-(--field-error-border)',
]);
