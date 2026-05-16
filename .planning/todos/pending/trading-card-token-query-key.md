---
title: "Fix: token missing from PlayerTradingCard useQuery key"
severity: critical
source: 34-REVIEW.md CR-01
component: frontend/src/features/player-detail/PlayerTradingCard.tsx
created: 2026-05-04
resolves_phase: 35
---

The `token` prop is not included in the `useQuery` key for the card stats fetch. If the same browser session loads the same player via the manager route and then via a public token link (or vice versa), TanStack Query returns the cached response from whichever loaded first — both share the identical key.

**Fix:** Add `token ?? 'manager'` as a discriminant in the query key array.

```ts
queryKey: ['player-detail', 'card-stats', playerId, token ?? 'manager', activeTab, effectiveTournamentId, effectiveSeason],
```
