import type { SortingState } from '@tanstack/react-table';

// The stats table is sorted at all times, so the default is a constant the state starts from.
// StatsPage owns the sort state (STAT-28, D-01) and this is the one definition of its starting value.
export const DEFAULT_SORTING: SortingState = [{ id: 'goals', desc: true }];
