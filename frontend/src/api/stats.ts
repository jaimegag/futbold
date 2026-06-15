import type { PlayerMatchStat, SaveStatsRequest, AggregateStat, MatchBreakdownRow, PlayerPositionBreakdown, AggregateStatsParams, PositionBreakdownParams } from '@/types/stats';
import { API_BASE } from './config';
import { handleResponse } from './client';

const BASE = `${API_BASE}/api`;

export const statsApi = {
  getMatchStats: (matchId: number): Promise<PlayerMatchStat[]> =>
    fetch(`${BASE}/matches/${matchId}/stats`, { credentials: 'include' }).then(r => handleResponse<PlayerMatchStat[]>(r)),

  saveMatchStats: (matchId: number, req: SaveStatsRequest): Promise<PlayerMatchStat[]> =>
    fetch(`${BASE}/matches/${matchId}/stats`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
      credentials: 'include',
    }).then(r => handleResponse<PlayerMatchStat[]>(r)),

  resetStatToEvents: (matchId: number, statId: number): Promise<PlayerMatchStat> =>
    fetch(`${BASE}/matches/${matchId}/stats/${statId}/reset`, { method: 'POST', credentials: 'include' })
      .then(r => handleResponse<PlayerMatchStat>(r)),

  getAggregateStats: (params?: AggregateStatsParams): Promise<AggregateStat[]> => {
    const qs = new URLSearchParams();
    params?.tournamentIds?.forEach(id => qs.append('tournamentIds', id));
    params?.seasons?.forEach(s => qs.append('seasons', s));
    const query = qs.toString();
    return fetch(`${BASE}/stats${query ? '?' + query : ''}`, { credentials: 'include' }).then(r =>
      handleResponse<AggregateStat[]>(r)
    );
  },

  getSeasons: (): Promise<string[]> =>
    fetch(`${BASE}/stats/seasons`, { credentials: 'include' }).then(r => handleResponse<string[]>(r)),

  getPlayerStatBreakdown: (playerId: number, params?: { tournamentIds?: string[]; seasons?: string[] }): Promise<MatchBreakdownRow[]> => {
    const qs = new URLSearchParams();
    params?.tournamentIds?.forEach(id => qs.append('tournamentIds', id));
    params?.seasons?.forEach(s => qs.append('seasons', s));
    const query = qs.toString();
    return fetch(`${BASE}/players/${playerId}/stats${query ? '?' + query : ''}`, { credentials: 'include' }).then(r => handleResponse<MatchBreakdownRow[]>(r));
  },

  getPositionBreakdown: (params?: PositionBreakdownParams): Promise<PlayerPositionBreakdown[]> => {
    const qs = new URLSearchParams();
    params?.tournamentIds?.forEach(id => qs.append('tournamentIds', id));
    params?.seasons?.forEach(s => qs.append('seasons', s));
    const query = qs.toString();
    return fetch(`${BASE}/stats/position-breakdown${query ? '?' + query : ''}`, { credentials: 'include' }).then(r =>
      handleResponse<PlayerPositionBreakdown[]>(r)
    );
  },
};
