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

export interface AggregateStat {
  playerId: number;
  playerName: string;
  appearances: number;
  goals: number;
  assists: number;
  minutesPlayed: number;
}
