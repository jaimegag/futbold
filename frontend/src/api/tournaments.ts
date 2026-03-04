import type { Tournament, CreateTournamentDto, UpdateTournamentDto } from '@/types/tournament';

const BASE = '/api';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((body as { error?: string }).error ?? 'Request failed');
  }
  return res.json() as Promise<T>;
}

export const tournamentsApi = {
  getAll: (): Promise<Tournament[]> =>
    fetch(`${BASE}/tournaments`).then(r => handleResponse<Tournament[]>(r)),

  getById: (id: number): Promise<Tournament> =>
    fetch(`${BASE}/tournaments/${id}`).then(r => handleResponse<Tournament>(r)),

  create: (dto: CreateTournamentDto): Promise<Tournament> =>
    fetch(`${BASE}/tournaments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    }).then(r => handleResponse<Tournament>(r)),

  update: (id: number, dto: UpdateTournamentDto): Promise<Tournament> =>
    fetch(`${BASE}/tournaments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    }).then(r => handleResponse<Tournament>(r)),

  delete: (id: number): Promise<void> =>
    fetch(`${BASE}/tournaments/${id}`, { method: 'DELETE' })
      .then(r => { if (!r.ok) throw new Error('Delete failed'); }),
};
