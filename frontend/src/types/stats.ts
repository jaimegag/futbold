export interface AggregateStatsParams {
  tournamentIds?: string[];
  seasons?: string[];
}

export interface PositionBreakdownParams {
  tournamentIds?: string[];
  seasons?: string[];
}

export interface PositionMinute {
  position: string;
  minutes: number;
}

export interface PlayerMatchStat {
  statId: number;
  playerId: number;
  playerName: string;
  goals: number;
  assists: number;
  minutesPlayed: number;
  source: 'EVENT_DERIVED' | 'MANUAL' | 'CSV_IMPORT';
  positionMinutes: PositionMinute[];
}

export interface SaveStatRow {
  playerId: number;
  goals: number;
  assists: number;
  minutesPlayed: number;
  source: 'EVENT_DERIVED' | 'MANUAL' | 'CSV_IMPORT';
  positionMinutes: PositionMinute[];
}

export interface SaveStatsRequest {
  stats: SaveStatRow[];
}

export interface MatchBreakdownRow {
  statId: number;
  matchId: number;
  opponent: string;
  matchDate: string;
  goals: number;
  assists: number;
  minutesPlayed: number;
  source: string;
  positionMinutes: PositionMinute[];
}

export interface AggregateStat {
  playerId: number;
  playerName: string;
  appearances: number;
  goals: number;
  assists: number;
  minutesPlayed: number;
  minPerGame: number | null;
  pctMinutes: number | null;
}

// 142 D-09: the one row type both tournament modes feed the Top Performers cards. Manager mode
// passes full AggregateStat rows; the token endpoint returns exactly these four fields.
export type TopPerformerRow = Pick<AggregateStat, 'playerId' | 'playerName' | 'goals' | 'assists'>;

export interface PlayerPositionBreakdown {
  playerId: number;
  playerName: string;
  positionMinutes: { position: string; minutes: number }[];
}
