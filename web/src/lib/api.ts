import type { Lang, MessageKey } from './i18n';

export interface Alert {
  id: string;
  url: string;
  title: string;
  target_price: number;
  last_price: number | null;
  status: 'active' | 'removed';
  created_at: string;
}

export interface ItemPreview {
  url: string;
  title: string;
  price: number;
}

/** Error de la API: lleva una clave de traducción en lugar de un texto fijo. */
export class ApiError extends Error {
  readonly status: number;
  readonly key: MessageKey;

  constructor(key: MessageKey, status: number) {
    super(key);
    this.status = status;
    this.key = key;
  }
}

/** La API responde en inglés; se traducen por texto exacto los mensajes conocidos. */
const KNOWN_MESSAGES: Record<string, MessageKey> = {
  'Not signed in.': 'err.unauthorized',
  'You must accept the privacy policy.': 'err.privacy',
  'Too many requests. Try again later.': 'err.tooManyLinks',
  'Too many checks. Try again in a few minutes.': 'err.tooManyChecks',
  'This link is invalid or has expired.': 'err.linkInvalid',
  'You already have an alert for this item.': 'err.duplicate',
  'Alert not found.': 'err.alertNotFound',
  'Invalid unsubscribe link.': 'err.unsubscribeInvalid',
};

const PROBE_CODES = ['invalid_url', 'not_found', 'no_price', 'unreadable', 'unavailable'] as const;

function errorKey(detail: unknown): MessageKey {
  if (typeof detail === 'string') {
    if (detail.startsWith('Limit of')) return 'err.limit';
    return KNOWN_MESSAGES[detail] ?? 'err.generic';
  }
  if (Array.isArray(detail)) return 'err.invalid';
  const code = (detail as { code?: string } | null)?.code;
  const match = PROBE_CODES.find((c) => c === code);
  return match ? (`err.${match}` as MessageKey) : 'err.generic';
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(errorKey(data?.detail), response.status);
  return data as T;
}

export const api = {
  requestLink: (email: string, acceptPrivacy: boolean, lang: Lang) =>
    request<undefined>('POST', '/api/auth/request-link', {
      email,
      accept_privacy: acceptPrivacy,
      lang,
    }),
  verify: (token: string) => request<{ email: string }>('POST', '/api/auth/verify', { token }),
  logout: () => request<undefined>('POST', '/api/auth/logout'),
  me: () => request<{ email: string }>('GET', '/api/me'),
  deleteAccount: () => request<undefined>('DELETE', '/api/me'),
  probe: (url: string) => request<ItemPreview>('POST', '/api/alerts/probe', { url }),
  createAlert: (url: string, targetPrice: number, lang: Lang) =>
    request<Alert>('POST', '/api/alerts', { url, target_price: targetPrice, lang }),
  listAlerts: () => request<Alert[]>('GET', '/api/alerts'),
  deleteAlert: (id: string) => request<undefined>('DELETE', `/api/alerts/${id}`),
  unsubscribe: (token: string) => request<undefined>('POST', '/api/unsubscribe', { token }),
};

/** Texto traducido de cualquier error capturado en un `catch`. */
export function errorMessage(error: unknown, t: (key: MessageKey) => string): string {
  return t(error instanceof ApiError ? error.key : 'err.generic');
}
