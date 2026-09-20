// D-100-06: the single ordered definition of the three-way stats filter (By Tournament,
// By Season, All Time), shared by /cards' tab bar and the trading card's uncontrolled Select
// so the two duplicated call sites cannot drift on order again.
export const STATS_FILTER_OPTIONS = [
  { id: 'by-tournament', label: 'By Tournament' },
  { id: 'by-season', label: 'By Season' },
  { id: 'all-time', label: 'All Time' },
] as const;
