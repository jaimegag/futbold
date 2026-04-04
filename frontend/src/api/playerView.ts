import { API_BASE } from './config';

const BASE = `${API_BASE}/api/player`;

interface PlayerApiError extends Error {
  code?: string;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    const err = new Error(
      (body as { error?: string }).error ?? 'Request failed'
    ) as PlayerApiError;
    err.code = (body as { error?: string }).error;
    throw err;
  }
  return res.json() as Promise<T>;
}

export const playerViewApi = {
  getStats: (token: string, params?: { tournamentId?: number; season?: string }) => {
    const query = params
      ? new URLSearchParams(
          Object.entries(params)
            .filter(([, v]) => v != null)
            .map(([k, v]) => [k, String(v)])
        ).toString()
      : '';
    return fetch(`${BASE}/${token}/stats${query ? '?' + query : ''}`, { credentials: 'include' }).then(r =>
      handleResponse<StatsResponse>(r)
    );
  },
  getMatchHistory: (token: string) =>
    fetch(`${BASE}/${token}/matches`, { credentials: 'include' }).then(r =>
      handleResponse<MatchHistoryResponse>(r)
    ),
  generateToken: (playerId: number) =>
    fetch(`${API_BASE}/api/player/${playerId}/token`, { method: 'POST', credentials: 'include' }).then(r =>
      handleResponse<TokenResponse>(r)
    ),
  getExistingToken: (playerId: number) =>
    fetch(`${API_BASE}/api/player/${playerId}/token`, { credentials: 'include' }).then(r =>
      r.status === 404 ? null : handleResponse<TokenResponse>(r)
    ),
  getManagerStats: (playerId: number, params?: { tournamentId?: number; season?: string }) => {
    const query = params
      ? new URLSearchParams(
          Object.entries(params)
            .filter(([, v]) => v != null)
            .map(([k, v]) => [k, String(v)])
        ).toString()
      : '';
    return fetch(`${API_BASE}/api/players/${playerId}/view/stats${query ? '?' + query : ''}`, { credentials: 'include' })
      .then(r => handleResponse<StatsResponse>(r));
  },
  getManagerMatchHistory: (playerId: number) =>
    fetch(`${API_BASE}/api/players/${playerId}/view/matches`, { credentials: 'include' }).then(r => handleResponse<MatchHistoryResponse>(r)),
};

// Types matching backend PlayerViewDto
export interface PlayerInfo {
  id: number;
  name: string;
  jerseyNumber: number;
  photoUrl: string | null;
}

export interface PositionMinute {
  position: string;
  minutes: number;
}

export interface StatsResponse {
  player: PlayerInfo;
  appearances: number;
  goals: number;
  assists: number;
  minutesPlayed: number;
  positionBreakdown: PositionMinute[];
}

export interface MatchEventEntry {
  eventType: string;
  minute: number | null;
}

export interface MatchEntry {
  matchId: number;
  matchDate: string;
  opponent: string;
  result: string | null;
  goalsFor: number | null;
  goalsAgainst: number | null;
  playerGoals: number;
  playerAssists: number;
  playerMinutes: number;
  positionMinutes: PositionMinute[];
  events: MatchEventEntry[];
}

export interface MatchHistoryResponse {
  player: PlayerInfo;
  matches: MatchEntry[];
}

export interface TokenResponse {
  playerId: number;
  token: string;
  expiresAt: string;
}
