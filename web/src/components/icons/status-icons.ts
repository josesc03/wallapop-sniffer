import { ErrorIcon, InfoIcon, SuccessIcon, WarningIcon } from './StatusIcons';

export const statusIcons = {
  error: ErrorIcon,
  success: SuccessIcon,
  warning: WarningIcon,
  info: InfoIcon,
} as const;

export type Status = keyof typeof statusIcons;
