export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api${path}`, {
    headers: { accept: 'application/json' },
    signal: signal ?? null,
  });

  if (!response.ok) {
    throw new ApiError(response.status, `Request failed with status ${String(response.status)}`);
  }

  return (await response.json()) as T;
}
