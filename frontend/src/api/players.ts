import type { Player, CreatePlayerDto, UpdatePlayerDto } from '@/types/player';

const BASE = '/api';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((body as { error?: string }).error ?? 'Request failed');
  }
  return res.json() as Promise<T>;
}

export const playersApi = {
  getAll: (): Promise<Player[]> =>
    fetch(`${BASE}/players`).then(r => handleResponse<Player[]>(r)),

  create: (dto: CreatePlayerDto): Promise<Player> =>
    fetch(`${BASE}/players`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    }).then(r => handleResponse<Player>(r)),

  update: (id: number, dto: UpdatePlayerDto): Promise<Player> =>
    fetch(`${BASE}/players/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    }).then(r => handleResponse<Player>(r)),

  deactivate: (id: number): Promise<Player> =>
    fetch(`${BASE}/players/${id}/deactivate`, { method: 'PATCH' })
      .then(r => handleResponse<Player>(r)),

  reactivate: (id: number): Promise<Player> =>
    fetch(`${BASE}/players/${id}/reactivate`, { method: 'PATCH' })
      .then(r => handleResponse<Player>(r)),

  delete: (id: number): Promise<void> =>
    fetch(`${BASE}/players/${id}`, { method: 'DELETE' })
      .then(r => { if (!r.ok) throw new Error('Delete failed'); }),

  uploadPhoto: (id: number, file: File): Promise<Player> => {
    const form = new FormData();
    form.append('file', file);
    return fetch(`${BASE}/players/${id}/photo`, { method: 'POST', body: form })
      .then(r => handleResponse<Player>(r));
  },
};
