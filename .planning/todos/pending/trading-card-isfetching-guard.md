---
title: "Fix: isLoading used instead of isFetching — stale stats shown on tab switch"
severity: warning
source: 34-REVIEW.md WR-02
component: frontend/src/features/player-detail/PlayerTradingCard.tsx
created: 2026-05-04
resolves_phase: 35
---

`isLoading` is only `true` on the very first fetch. On re-fetches (e.g. switching from "All Time" to "By Season"), `isLoading` is `false` while `cardStats` still holds the previous tab's data — the card silently shows stale numbers until the new fetch resolves.

**Fix:** Replace `isLoading` with `isFetching` in the stat value guards:

```ts
value: isFetching ? '—' : (cardStats?.goals ?? 0),
// same for assists and appearances
```

Or keep `isLoading` for the initial load and overlay a subtle opacity/spinner when `isFetching && !isLoading` to signal a background refresh without blanking the values.
