import type { Player, CreatePlayerDto, UpdatePlayerDto } from '@/types/player';
import { API_BASE } from './config';

const BASE = `${API_BASE}/api`;

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((body as { error?: string }).error ?? 'Request failed');
  }
  return res.json() as Promise<T>;
}

export const playersApi = {
  getAll: (): Promise<Player[]> =>
    fetch(`${BASE}/players`, { credentials: 'include' }).then(r => handleResponse<Player[]>(r)),

  getById: (id: number): Promise<Player> =>
    fetch(`${BASE}/players/${id}`, { credentials: 'include' }).then(r => handleResponse<Player>(r)),

  create: (dto: CreatePlayerDto): Promise<Player> =>
    fetch(`${BASE}/players`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
      credentials: 'include',
    }).then(r => handleResponse<Player>(r)),

  update: (id: number, dto: UpdatePlayerDto): Promise<Player> =>
    fetch(`${BASE}/players/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
      credentials: 'include',
    }).then(r => handleResponse<Player>(r)),

  deactivate: (id: number): Promise<Player> =>
    fetch(`${BASE}/players/${id}/deactivate`, { method: 'PATCH', credentials: 'include' })
      .then(r => handleResponse<Player>(r)),

  reactivate: (id: number): Promise<Player> =>
    fetch(`${BASE}/players/${id}/reactivate`, { method: 'PATCH', credentials: 'include' })
      .then(r => handleResponse<Player>(r)),

  delete: (id: number): Promise<void> =>
    fetch(`${BASE}/players/${id}`, { method: 'DELETE', credentials: 'include' })
      .then(r => { if (!r.ok) throw new Error('Delete failed'); }),

  uploadPhoto: (id: number, file: File): Promise<Player> => {
    const form = new FormData();
    form.append('file', file);
    return fetch(`${BASE}/players/${id}/photo`, { method: 'POST', body: form, credentials: 'include' })
      .then(r => handleResponse<Player>(r));
  },
};
