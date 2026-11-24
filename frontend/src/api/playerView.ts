import { API_BASE } from './config';
import { handleResponse } from './client';
import type { Tournament, StandingsResponse, BracketResponse } from '@/types/tournament';
import type { Match } from '@/types/match';
import type { TopPerformerRow } from '@/types/stats';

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
  // Token filter options (AUTH-06, D-03), served by the public token endpoints so the
  // trading card's filters work for token viewers. The two are NOT scoped alike:
  // `getSeasons` is a global list (D-02 — a season exists because a tournament does),
  // while `getTournaments` was REVERSED to player-scoped in 93-01 (D-01/D-04) and now
  // returns only tournaments this player has a match_squads row in.
  getSeasons: (token: string): Promise<string[]> =>
    fetch(`${BASE}/${token}/seasons`, { credentials: 'include' }).then(r =>
      handleResponse<string[]>(r)
    ),
  getTournaments: (token: string): Promise<Tournament[]> =>
    fetch(`${BASE}/${token}/tournaments`, { credentials: 'include' }).then(r =>
      handleResponse<Tournament[]>(r)
    ),
  // 93-02 D-06/D-07: the tournament detail surface for a token holder — same shipped DTOs the
  // manager session endpoints return, no trimmed player-facing records.
  getTournamentDetail: (token: string, tournamentId: number): Promise<Tournament> =>
    fetch(`${BASE}/${token}/tournaments/${tournamentId}`, { credentials: 'include' }).then(r =>
      handleResponse<Tournament>(r)
    ),
  getTournamentStandings: (token: string, tournamentId: number): Promise<StandingsResponse> =>
    fetch(`${BASE}/${token}/tournaments/${tournamentId}/standings`, { credentials: 'include' }).then(r =>
      handleResponse<StandingsResponse>(r)
    ),
  getTournamentBracket: (token: string, tournamentId: number): Promise<BracketResponse> =>
    fetch(`${BASE}/${token}/tournaments/${tournamentId}/bracket`, { credentials: 'include' }).then(r =>
      handleResponse<BracketResponse>(r)
    ),
  getTournamentMatches: (token: string, tournamentId: number): Promise<Match[]> =>
    fetch(`${BASE}/${token}/tournaments/${tournamentId}/matches`, { credentials: 'include' }).then(r =>
      handleResponse<Match[]>(r)
    ),
  // 142 D-08: the token row is only playerId, playerName, goals and assists (TopPerformerRow).
  getTournamentTopPerformers: (token: string, tournamentId: number): Promise<TopPerformerRow[]> =>
    fetch(`${BASE}/${token}/tournaments/${tournamentId}/top-performers`, { credentials: 'include' }).then(r =>
      handleResponse<TopPerformerRow[]>(r)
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
  // 98-01 D-98-01/D-98-02: session-gated manager mirror of getTournaments above — same
  // Tournament[] shape, so both auth modes feed the same trading-card component code.
  getManagerTournaments: (playerId: number): Promise<Tournament[]> =>
    fetch(`${API_BASE}/api/players/${playerId}/view/tournaments`, { credentials: 'include' }).then(r =>
      handleResponse<Tournament[]>(r)
    ),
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
