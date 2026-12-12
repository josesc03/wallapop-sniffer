import type { ComponentPropsWithRef } from 'react';

/* Iconos de acciones copiados del export de Figma (Dropdown 17:291, Drawer 14:274). 24 × 24. */
type IconProps = Omit<ComponentPropsWithRef<'svg'>, 'children'>;

const base = { 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'currentColor' } as const;

export function EditIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M19.68 2.61C18.87 1.8 17.54 1.8 16.73 2.61L3.38 15.96C3.25 16.09 3.16 16.25 3.12 16.42L2.03 20.76C1.95 21.1 2.04 21.46 2.29 21.71C2.48 21.9 2.74 22 3 22C3.08 22 3.16 22 3.24 21.97L7.58 20.88C7.76 20.84 7.92 20.75 8.04 20.62L21.39 7.27C22.2 6.46 22.2 5.13 21.39 4.32L19.67 2.6L19.68 2.61ZM6.83 19.02L4.37 19.63L4.98 17.17L14.95 7.22L16.79 9.06L6.83 19.02ZM19.99 5.86L18.21 7.64L16.37 5.8L18.15 4.02C18.15 4.02 18.24 3.99 18.27 4.02L19.99 5.74C19.99 5.74 20.02 5.83 19.99 5.86Z" />
    </svg>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M20 2H10C8.9 2 8 2.9 8 4V14C8 15.1 8.9 16 10 16H20C21.1 16 22 15.1 22 14V4C22 2.9 21.1 2 20 2ZM20 14H10V4H20V14Z" />
      <path d="M14 20H4V10H6V8H4C2.9 8 2 8.9 2 10V20C2 21.1 2.9 22 4 22H14C15.1 22 16 21.1 16 20V18H14V20Z" />
    </svg>
  );
}

export function ShareIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M13 16V9H17L12 3L7 9H11V16H13Z" />
      <path d="M19 19H5V12H3V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V12H19V19Z" />
    </svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M17 6V4C17 2.9 16.1 2 15 2H9C7.9 2 7 2.9 7 4V6H2V8H4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8H22V6H17ZM9 4H15V6H9V4ZM6 20V8H18V20H6Z" />
      <path d="M9 10H11V18H9V10ZM13 10H15V18H13V10Z" />
    </svg>
  );
}

export function DockLeftIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM5 19V5H8V19H5ZM10 19V5H19V19H10Z" />
    </svg>
  );
}
