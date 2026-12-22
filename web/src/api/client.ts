export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function fetchOk(path: string, init: RequestInit): Promise<Response> {
  const response = await fetch(`/api${path}`, init);

  if (!response.ok) {
    throw new ApiError(response.status, `Request failed with status ${String(response.status)}`);
  }

  return response;
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetchOk(path, init);

  return (await response.json()) as T;
}

export function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  return request<T>(path, {
    headers: { accept: 'application/json' },
    signal: signal ?? null,
  });
}

/** For requests that are sent and answered without content. */
export async function apiSend(method: 'POST' | 'DELETE', path: string): Promise<void> {
  await fetchOk(path, { method, headers: { accept: 'application/json' } });
}

export function apiDelete(path: string): Promise<void> {
  return apiSend('DELETE', path);
}

function send<T>(method: string, path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method,
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return send<T>('POST', path, body);
}

export function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return send<T>('PATCH', path, body);
}

export function apiPut<T>(path: string, body: unknown): Promise<T> {
  return send<T>('PUT', path, body);
}
