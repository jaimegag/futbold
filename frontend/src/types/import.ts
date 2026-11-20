import type { Formation } from './match';

export interface PositionMinute {
  position: string;
  minutes: number;
}

export interface PlayerOption {
  playerId: number;
  playerName: string;
}

export interface PlayerMapping {
  csvName: string;
  minutesPlayed: number;
  positionMinutes: PositionMinute[];
  status: 'MATCHED' | 'AMBIGUOUS' | 'UNRECOGNIZED';
  matchedPlayerId: number | null;
  matchedPlayerName: string | null;
  candidates: PlayerOption[];  // populated for AMBIGUOUS and UNRECOGNIZED
  isStarter: boolean;
}

export interface ScoreConflict {
  existingGoalsFor: number;
  existingGoalsAgainst: number;
  csvGoalsFor: number;
  csvGoalsAgainst: number;
}

export interface ParsedGoalEvent {
  minute: number;
  scorerCsvName: string | null;
  assisterCsvName: string | null;
  isOwnGoal: boolean;
}

export interface ParsedSubEvent {
  minute: number;
  playerInCsvName: string | null; // null for an OUT-only substitution line (Phase 97, IMPT-14)
  playerOutCsvName: string;
}

export interface ParseResponse {
  csvOpponent: string;
  csvMatchDate: string;    // "YYYY-MM-DD"
  csvGoalsFor: number;
  csvGoalsAgainst: number;
  playerMappings: PlayerMapping[];
  isReimport: boolean;
  manuallyEditedPlayerNames: string[];
  scoreConflict: ScoreConflict | null;
  goalEvents: ParsedGoalEvent[];
  subEvents: ParsedSubEvent[];
}

export interface MappedPlayerDto {
  playerId: number;
  minutesPlayed: number;
  positionMinutes: PositionMinute[];
  isStarter: boolean;
}

export interface ParsedGoalDto {
  minute: number;
  scorerPlayerId: number | null;
  scorerGuestName?: string | null;
  assisterPlayerId: number | null;
  assisterGuestName?: string | null;
  isOwnGoal: boolean;
}

export interface ParsedSubDto {
  minute: number;
  playerInId: number | null;
  playerInGuestName?: string | null;
  playerOutId: number | null;
  playerOutGuestName?: string | null;
}

export interface ConfirmRequest {
  mode: 'create' | 'attach';
  matchId?: number;
  tournamentId?: number;
  matchDate?: string;
  opponent?: string;
  formation?: Formation;   // sent only for a 9v9 import; omitted otherwise (D-117-12, D-117-13)
  updateScore: boolean;
  goalsFor?: number;
  goalsAgainst?: number;
  confirmOverwrite: boolean;
  players: MappedPlayerDto[];
  goals: ParsedGoalDto[];
  subs: ParsedSubDto[];
  filename: string;   // original CSV filename for import log
}

export interface ConfirmResponse {
  matchId: number;
  statsWritten: number;
  eventsWritten: number;
}

export interface ImportLogEntry {
  id: number;
  importedAt: string;   // ISO-8601 instant
  filename: string;
  rowCount: number;
  matchLabel: string | null;
}
