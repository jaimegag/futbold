import type {
  Match,
  MatchEvent,
  SquadEntry,
  CreateMatchDto,
  UpdateMatchDto,
  UpdateScoreDto,
  UpdateStatusDto,
  MatchEventRequest,
} from '@/types/match';
import { API_BASE } from './config';

const BASE = `${API_BASE}/api`;

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((body as { error?: string }).error ?? 'Request failed');
  }
  return res.json() as Promise<T>;
}

export const matchesApi = {
  getAll: (): Promise<Match[]> =>
    fetch(`${BASE}/matches`, { credentials: 'include' }).then(r => handleResponse<Match[]>(r)),

  getById: (id: number): Promise<Match> =>
    fetch(`${BASE}/matches/${id}`, { credentials: 'include' }).then(r => handleResponse<Match>(r)),

  create: (dto: CreateMatchDto): Promise<Match> =>
    fetch(`${BASE}/matches`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
      credentials: 'include',
    }).then(r => handleResponse<Match>(r)),

  update: (id: number, dto: UpdateMatchDto): Promise<Match> =>
    fetch(`${BASE}/matches/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
      credentials: 'include',
    }).then(r => handleResponse<Match>(r)),

  updateScore: (id: number, dto: UpdateScoreDto): Promise<Match> =>
    fetch(`${BASE}/matches/${id}/score`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
      credentials: 'include',
    }).then(r => handleResponse<Match>(r)),

  updateStatus: (id: number, dto: UpdateStatusDto): Promise<Match> =>
    fetch(`${BASE}/matches/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
      credentials: 'include',
    }).then(r => handleResponse<Match>(r)),

  delete: (id: number): Promise<void> =>
    fetch(`${BASE}/matches/${id}`, { method: 'DELETE', credentials: 'include' })
      .then(r => { if (!r.ok) throw new Error('Delete failed'); }),

  getSquad: (matchId: number): Promise<SquadEntry[]> =>
    fetch(`${BASE}/matches/${matchId}/squad`, { credentials: 'include' }).then(r => handleResponse<SquadEntry[]>(r)),

  updateSquad: (
    matchId: number,
    squad: Array<{ playerId: number; role: string }>,
    unlock?: boolean,
  ): Promise<SquadEntry[]> =>
    fetch(`${BASE}/matches/${matchId}/squad${unlock ? '?unlock=true' : ''}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ squad }),
      credentials: 'include',
    }).then(r => handleResponse<SquadEntry[]>(r)),

  getEvents: (matchId: number): Promise<MatchEvent[]> =>
    fetch(`${BASE}/matches/${matchId}/events`, { credentials: 'include' }).then(r => handleResponse<MatchEvent[]>(r)),

  bulkReplaceEvents: (matchId: number, events: MatchEventRequest[]): Promise<MatchEvent[]> =>
    fetch(`${BASE}/matches/${matchId}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ events }),
      credentials: 'include',
    }).then(r => handleResponse<MatchEvent[]>(r)),
};
