export const CUP_ROUNDS = ['ROUND_OF_16', 'QUARTER_FINAL', 'SEMI_FINAL', 'FINAL'] as const;
export type CupRound = typeof CUP_ROUNDS[number];

export interface Match {
  id: number;
  tournamentId: number;
  tournamentName: string;
  matchDate: string;          // ISO date "YYYY-MM-DD"
  opponent: string;
  venue: string | null;
  homeAway: 'HOME' | 'AWAY' | null;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  goalsFor: number | null;
  goalsAgainst: number | null;
  round: CupRound | null;
  result: 'W' | 'D' | 'L' | null;  // derived at read time, never stored
}

export interface MatchEvent {
  id: number;
  matchId: number;
  eventType: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'SUBSTITUTION';
  playerId: number | null;
  playerName: string | null;
  minute: number | null;
  assistPlayerId: number | null;
  assistPlayerName: string | null;
  playerOutId: number | null;
  playerOutName: string | null;
  isOwnGoal: boolean;
}

export interface SquadEntry {
  playerId: number;
  playerName: string;
  playerActive: boolean;
  role: 'STARTER' | 'SUB';
}

export interface CreateMatchDto {
  tournamentId: number;
  matchDate: string;
  opponent: string;
  venue?: string | null;
  homeAway?: 'HOME' | 'AWAY' | null;
  round?: CupRound | null;
}

export interface UpdateMatchDto {
  matchDate: string;
  opponent: string;
  venue?: string | null;
  homeAway?: 'HOME' | 'AWAY' | null;
  round?: CupRound | null;
}

export interface UpdateScoreDto {
  goalsFor: number;
  goalsAgainst: number;
}

export interface UpdateStatusDto {
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
}

export interface MatchEventRequest {
  eventType: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'SUBSTITUTION';
  playerId: number | null;
  minute: number | null;
  assistPlayerId?: number | null;
  playerOutId?: number | null;
  isOwnGoal?: boolean;
}
