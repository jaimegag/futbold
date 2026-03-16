import type { ParseResponse, ConfirmRequest, ConfirmResponse, ImportLogEntry } from '@/types/import';

const BASE = '/api';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((body as { error?: string }).error ?? 'Request failed');
  }
  return res.json() as Promise<T>;
}

export const importsApi = {
  parse: (file: File, mode: 'create' | 'attach', matchId?: number): Promise<ParseResponse> => {
    const form = new FormData();
    form.append('file', file);
    const params = new URLSearchParams({ mode });
    if (matchId != null) params.set('matchId', String(matchId));
    return fetch(`${BASE}/import/parse?${params}`, { method: 'POST', body: form })
      .then(r => handleResponse<ParseResponse>(r));
  },

  confirm: (req: ConfirmRequest): Promise<ConfirmResponse> =>
    fetch(`${BASE}/import/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    }).then(r => handleResponse<ConfirmResponse>(r)),

  listLog: (): Promise<ImportLogEntry[]> =>
    fetch(`${BASE}/import-log`).then(r => handleResponse<ImportLogEntry[]>(r)),
};
