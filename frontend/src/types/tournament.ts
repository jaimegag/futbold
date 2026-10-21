export interface Tournament {
  id: number;
  name: string;
  format: 'LEAGUE' | 'CUP';
  season: string | null;
  startDate: string | null;  // ISO date "YYYY-MM-DD"
  endDate: string | null;    // ISO date "YYYY-MM-DD"
  gameDuration: number | null;
  squadSize: number | null;
  isActive: boolean;
  hasMatches: boolean;       // true once the tournament has a match, which fixes its squad size (D-126-04)
}

export interface CreateTournamentDto {
  name: string;
  format: string;
  season?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  gameDuration: number;
  squadSize: number;
}

export interface UpdateTournamentDto {
  name: string;
  format: string;
  season?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  gameDuration: number;
  squadSize: number;
}

export interface StandingsRow {
  standingId: number | null;
  teamName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  isOurTeam: boolean;
}

export interface StandingsResponse {
  rows: StandingsRow[];
}

export interface CreateStandingRequest {
  teamName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
}

export interface UpdateStandingRequest {
  teamName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
}

export interface BracketMatch {
  id: number;
  type: 'OUR_MATCH' | 'EXTERNAL';
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  homePenalty: number | null;
  awayPenalty: number | null;
  isOurTeamHome: boolean;
  matchId: number | null;
}

export interface BracketRound {
  roundName: string;
  matches: BracketMatch[];
}

export interface BracketResponse {
  rounds: BracketRound[];
}

export interface CreateExternalMatchRequest {
  round: string;
  homeTeam: string;
  awayTeam: string;
  homeScore?: number | null;
  awayScore?: number | null;
  homePenalty?: number | null;
  awayPenalty?: number | null;
}

export interface UpdateExternalMatchRequest {
  round: string;
  homeTeam: string;
  awayTeam: string;
  homeScore?: number | null;
  awayScore?: number | null;
  homePenalty?: number | null;
  awayPenalty?: number | null;
}
