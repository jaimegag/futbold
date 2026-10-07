export const CUP_ROUNDS = ['ROUND_OF_16', 'QUARTER_FINAL', 'SEMI_FINAL', 'THIRD_PLACE', 'FINAL'] as const;
export type CupRound = typeof CUP_ROUNDS[number];

export const CUP_ROUND_CAPACITY: Record<CupRound, number> = {
  ROUND_OF_16: 8,
  QUARTER_FINAL: 4,
  SEMI_FINAL: 2,
  THIRD_PLACE: 1,
  FINAL: 1,
};

export const CUP_ROUND_LABELS: Record<CupRound, string> = {
  ROUND_OF_16: 'Round of 16',
  QUARTER_FINAL: 'Quarter-Final',
  SEMI_FINAL: 'Semi-Final',
  THIRD_PLACE: '3rd Place',
  FINAL: 'Final',
};

// The two 9v9 formations a CSV import can store (D-117-02). Plan 02 owns the backend constants.
export const FORMATIONS = ['1-2-1-2-2-1', '1-3-2-3'] as const;
export type Formation = typeof FORMATIONS[number];
export const DEFAULT_FORMATION: Formation = '1-2-1-2-2-1';
export const FORMATION_LABELS: Record<Formation, string> = {
  '1-2-1-2-2-1': '1-2-1-2-2-1 (default)',
  '1-3-2-3': '1-3-2-3',
};

export interface Match {
  id: number;
  tournamentId: number;
  tournamentName: string;
  matchDate: string | null;   // ISO date "YYYY-MM-DD"; null for unscheduled matches
  opponent: string;
  venue: string | null;
  homeAway: 'HOME' | 'AWAY' | null;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  goalsFor: number | null;
  goalsAgainst: number | null;
  penaltyFor: number | null;
  penaltyAgainst: number | null;
  round: CupRound | null;
  // Stored per match by CSV import only (D-117-03); null or absent on a 9v9 match means 1-2-1-2-2-1 (D-117-02).
  formation?: Formation | null;
  result: 'W' | 'D' | 'L' | null;  // derived at read time, never stored
}

/**
 * Score with intertwined penalty notation: "2 (4) : 2 (3)".
 * Penalties shown only when BOTH penaltyFor and penaltyAgainst are non-null.
 * Returns "–" when either goal field is null (not yet played / no score).
 */
export function formatMatchScore(m: Pick<Match, 'goalsFor' | 'goalsAgainst' | 'penaltyFor' | 'penaltyAgainst'>): string {
  if (m.goalsFor == null || m.goalsAgainst == null) return '–';
  const pens = m.penaltyFor != null && m.penaltyAgainst != null;
  const home = `${m.goalsFor}${pens ? ` (${m.penaltyFor})` : ''}`;
  const away = `${m.goalsAgainst}${pens ? ` (${m.penaltyAgainst})` : ''}`;
  return `${home} : ${away}`;
}

export interface MatchEvent {
  id: number;
  matchId: number;
  eventType: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'SUBSTITUTION';
  playerId: number | null;
  playerName: string | null;
  guestPlayerName?: string | null;
  minute: number | null;
  assistPlayerId: number | null;
  assistPlayerName: string | null;
  assistGuestName?: string | null;
  playerOutId: number | null;
  playerOutName: string | null;
  playerOutGuestName?: string | null;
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
  penaltyFor?: number | null;
  penaltyAgainst?: number | null;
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
  guestPlayerName?: string | null;
  assistGuestName?: string | null;
  playerOutGuestName?: string | null;
}
