export class ApiError extends Error {
  readonly status: number;
  readonly url: string;
  constructor(status: number, message: string, url = '') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.url = url;
  }
}

export async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(res.status, (body as { error?: string }).error ?? 'Request failed', res.url);
  }
  return res.json() as Promise<T>;
}
