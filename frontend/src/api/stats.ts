import type { PlayerMatchStat, SaveStatsRequest, AggregateStat, MatchBreakdownRow, PlayerPositionBreakdown } from '@/types/stats';

const BASE = '/api';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((body as { error?: string }).error ?? 'Request failed');
  }
  return res.json() as Promise<T>;
}

export const statsApi = {
  getMatchStats: (matchId: number): Promise<PlayerMatchStat[]> =>
    fetch(`${BASE}/matches/${matchId}/stats`).then(r => handleResponse<PlayerMatchStat[]>(r)),

  saveMatchStats: (matchId: number, req: SaveStatsRequest): Promise<PlayerMatchStat[]> =>
    fetch(`${BASE}/matches/${matchId}/stats`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    }).then(r => handleResponse<PlayerMatchStat[]>(r)),

  resetStatToEvents: (matchId: number, statId: number): Promise<PlayerMatchStat> =>
    fetch(`${BASE}/matches/${matchId}/stats/${statId}/reset`, { method: 'POST' })
      .then(r => handleResponse<PlayerMatchStat>(r)),

  getAggregateStats: (params?: { tournamentId?: number; season?: string }): Promise<AggregateStat[]> => {
    const query = params
      ? new URLSearchParams(
          Object.entries(params)
            .filter(([, v]) => v != null)
            .map(([k, v]) => [k, String(v)])
        ).toString()
      : '';
    return fetch(`${BASE}/stats${query ? '?' + query : ''}`).then(r =>
      handleResponse<AggregateStat[]>(r)
    );
  },

  getSeasons: (): Promise<string[]> =>
    fetch(`${BASE}/stats/seasons`).then(r => handleResponse<string[]>(r)),

  getPlayerStatBreakdown: (playerId: number): Promise<MatchBreakdownRow[]> =>
    fetch(`${BASE}/players/${playerId}/stats`).then(r => handleResponse<MatchBreakdownRow[]>(r)),

  getPositionBreakdown: (params?: { tournamentId?: number; season?: string }): Promise<PlayerPositionBreakdown[]> => {
    const query = params
      ? new URLSearchParams(
          Object.entries(params)
            .filter(([, v]) => v != null)
            .map(([k, v]) => [k, String(v)])
        ).toString()
      : '';
    return fetch(`${BASE}/stats/position-breakdown${query ? '?' + query : ''}`).then(r =>
      handleResponse<PlayerPositionBreakdown[]>(r)
    );
  },
};
