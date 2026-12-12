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

/** Error de la API con un mensaje listo para mostrar al usuario. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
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
  if (!response.ok) {
    // La API devuelve detail como texto o como { code, message }
    const detail = data?.detail;
    const message =
      typeof detail === 'string'
        ? detail
        : Array.isArray(detail)
          ? 'Please check the data you entered.'
          : (detail?.message ?? 'Something went wrong. Try again.');
    throw new ApiError(message, response.status);
  }
  return data as T;
}

export const api = {
  requestLink: (email: string, acceptPrivacy: boolean) =>
    request<undefined>('POST', '/api/auth/request-link', { email, accept_privacy: acceptPrivacy }),
  verify: (token: string) => request<{ email: string }>('POST', '/api/auth/verify', { token }),
  logout: () => request<undefined>('POST', '/api/auth/logout'),
  me: () => request<{ email: string }>('GET', '/api/me'),
  deleteAccount: () => request<undefined>('DELETE', '/api/me'),
  probe: (url: string) => request<ItemPreview>('POST', '/api/alerts/probe', { url }),
  createAlert: (url: string, targetPrice: number) =>
    request<Alert>('POST', '/api/alerts', { url, target_price: targetPrice }),
  listAlerts: () => request<Alert[]>('GET', '/api/alerts'),
  deleteAlert: (id: string) => request<undefined>('DELETE', `/api/alerts/${id}`),
  unsubscribe: (token: string) => request<undefined>('POST', '/api/unsubscribe', { token }),
};
