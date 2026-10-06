// D-99-01/D-99-03/D-116-11: pitch order — y descending (back line and forward line each banded into
// one row), then x ascending. LW/RW (y=18) and ST (y=14) form the forward band, so the forward line is
// banded too and reads LW, ST, RW.
// Not taste: re-derived against the live PITCH coordinates in PositionBreakdownTable.tsx; the naive
// strict-y rule does not reproduce this order (see 99-CONTEXT.md D-99-03). Banding the back line is
// a judgment call, recorded here so it is not re-litigated.
export const POSITIONS = ['GK', 'LB', 'LCB', 'CB', 'RCB', 'RB', 'CDM', 'LM', 'CM', 'RM', 'LCM', 'CAM', 'RCM', 'LW', 'ST', 'RW'] as const;
export type Position = typeof POSITIONS[number];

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
