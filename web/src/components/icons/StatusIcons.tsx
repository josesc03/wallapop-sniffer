import type { ComponentPropsWithRef, ReactNode } from 'react';

/*
 * Iconos de estado y de cierre, copiados de los trazados del export de Figma (Alert / Toast).
 * Usan currentColor y son decorativos: el texto que los acompaña da el significado.
 */
type IconProps = Omit<ComponentPropsWithRef<'svg'>, 'children'>;

function Icon24({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" {...props}>
      {children}
    </svg>
  );
}

export function ErrorIcon(props: IconProps) {
  return (
    <Icon24 {...props}>
      <path d="M11 7H13V13H11V7ZM11 15H13V17H11V15Z" />
      <path d="M12 22C17.51 22 22 17.51 22 12C22 6.49 17.51 2 12 2C6.49 2 2 6.49 2 12C2 17.51 6.49 22 12 22ZM12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4Z" />
    </Icon24>
  );
}

export function SuccessIcon(props: IconProps) {
  return (
    <Icon24 {...props}>
      <path d="M12 22C6.49 22 2 17.51 2 12C2 6.49 6.49 2 12 2C17.51 2 22 6.49 22 12C22 17.51 17.51 22 12 22ZM12 4C7.59 4 4 7.59 4 12C4 16.41 7.59 20 12 20C16.41 20 20 16.41 20 12C20 7.59 16.41 4 12 4Z" />
      <path d="M10 16C9.74 16 9.49 15.9 9.29 15.71L6.29 12.71L7.7 11.3L9.99 13.59L15.28 8.3L16.69 9.71L10.69 15.71C10.49 15.91 10.24 16 9.98 16H10Z" />
    </Icon24>
  );
}

export function WarningIcon(props: IconProps) {
  return (
    <Icon24 {...props}>
      <path d="M11 9H13V15H11V9ZM11 17H13V19H11V17Z" />
      <path d="M12.87 2.51C12.52 1.88 11.47 1.88 11.12 2.51L1.13 20.51C0.96 20.82 0.96 21.2 1.14 21.5C1.32 21.81 1.65 21.99 2 21.99H22C22.35 21.99 22.68 21.8 22.86 21.5C22.948 21.35 22.994 21.18 22.996 21.01C22.998 20.83 22.954 20.66 22.87 20.51L12.87 2.51ZM3.7 20L12 5.06L20.3 20H3.7Z" />
    </Icon24>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <Icon24 {...props}>
      <path d="M11 11H13V17H11V11ZM11 7H13V9H11V7Z" />
      <path d="M12 22C17.51 22 22 17.51 22 12C22 6.49 17.51 2 12 2C6.49 2 2 6.49 2 12C2 17.51 6.49 22 12 22ZM12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4Z" />
    </Icon24>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" {...props}>
      <path d="M5.802 12.8L3 15.6L4.396 17L7.198 14.2L9.297 12.1L10 11.4L10.703 12.1L12.099 13.5L15.604 17L17 15.6L13.505 12.1L12.099 10.7L11.396 10L17 4.4L15.604 3L10 8.6L4.396 3L3 4.4L8.604 10L7.901 10.7L5.802 12.8Z" />
    </svg>
  );
}
