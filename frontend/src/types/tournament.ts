export interface Tournament {
  id: number;
  name: string;
  format: 'LEAGUE' | 'CUP';
  season: string | null;
  startDate: string | null;  // ISO date "YYYY-MM-DD"
  endDate: string | null;    // ISO date "YYYY-MM-DD"
}

export interface CreateTournamentDto {
  name: string;
  format: string;
  season?: string | null;
  startDate?: string | null;
  endDate?: string | null;
}

export interface UpdateTournamentDto {
  name: string;
  format: string;
  season?: string | null;
  startDate?: string | null;
  endDate?: string | null;
}
