---
title: "Fix: seasons/tournaments queries fire unconditionally in controlled (grid) mode"
severity: warning
source: 34-REVIEW.md WR-01
component: frontend/src/features/player-detail/PlayerTradingCard.tsx
created: 2026-05-04
resolves_phase: 35
---

The `useQuery` calls for seasons and tournaments run on every render regardless of `isControlled`. In the `/cards` grid, every card instance subscribes to these queries even though controlled mode never uses them — redundant network traffic and cache subscriptions per card.

**Fix:** Add `enabled: !isControlled` to both queries.

```ts
const { data: seasons = [] } = useQuery({
  queryKey: ['stats-seasons'],
  queryFn: statsApi.getSeasons,
  enabled: !isControlled,
});

const { data: tournaments = [] } = useQuery({
  queryKey: ['tournaments'],
  queryFn: tournamentsApi.getAll,
  enabled: !isControlled,
});
```
