export interface Player {
  id: number;
  name: string;
  jerseyNumber: number;
  positions: string[];
  photoUrl: string | null;
  active: boolean;
}

export interface CreatePlayerDto {
  name: string;
  jerseyNumber: number;
  positions: string[];
}

export interface UpdatePlayerDto {
  name: string;
  jerseyNumber: number;
  positions: string[];
}
