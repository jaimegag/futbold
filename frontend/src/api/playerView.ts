import { API_BASE } from './config';
import { handleResponse } from './client';
import type { Tournament } from '@/types/tournament';

const BASE = `${API_BASE}/api/player`;

export const playerViewApi = {
  getStats: (token: string, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
    const qs = new URLSearchParams();
    params?.tournamentIds?.forEach(id => qs.append('tournamentIds', id));
    params?.seasons?.forEach(s => qs.append('seasons', s));
    const query = qs.toString();
    return fetch(`${BASE}/${token}/stats${query ? '?' + query : ''}`, { credentials: 'include' }).then(r =>
      handleResponse<StatsResponse>(r)
    );
  },
  getMatchHistory: (token: string) =>
    fetch(`${BASE}/${token}/matches`, { credentials: 'include' }).then(r =>
      handleResponse<MatchHistoryResponse>(r)
    ),
  // Token-scoped filter options (AUTH-06, D-03) — global lists served by the
  // public token endpoints so the trading card's filters work for token viewers.
  getSeasons: (token: string): Promise<string[]> =>
    fetch(`${BASE}/${token}/seasons`, { credentials: 'include' }).then(r =>
      handleResponse<string[]>(r)
    ),
  getTournaments: (token: string): Promise<Tournament[]> =>
    fetch(`${BASE}/${token}/tournaments`, { credentials: 'include' }).then(r =>
      handleResponse<Tournament[]>(r)
    ),
  generateToken: (playerId: number) =>
    fetch(`${API_BASE}/api/player/${playerId}/token`, { method: 'POST', credentials: 'include' }).then(r =>
      handleResponse<TokenResponse>(r)
    ),
  getExistingToken: (playerId: number) =>
    fetch(`${API_BASE}/api/player/${playerId}/token`, { credentials: 'include' }).then(r =>
      r.status === 404 ? null : handleResponse<TokenResponse>(r)
    ),
  getManagerStats: (playerId: number, params?: { tournamentIds?: string[]; seasons?: string[] }) => {
    const qs = new URLSearchParams();
    params?.tournamentIds?.forEach(id => qs.append('tournamentIds', id));
    params?.seasons?.forEach(s => qs.append('seasons', s));
    const query = qs.toString();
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
  positions: string[];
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
  penaltyFor: number | null;
  penaltyAgainst: number | null;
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
