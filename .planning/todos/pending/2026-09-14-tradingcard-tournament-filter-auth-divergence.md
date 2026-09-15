---
created: 2026-09-14T00:00:00.000Z
title: "PlayerTradingCard's By Tournament filter offers different options to token vs manager viewers (v5.0 audit WARNING-2)"
area: frontend
resolves_phase: null
do_at: >-
  Needs a product call on whether the two auth modes SHOULD diverge before any code change —
  not a drive-by fix. Pick up alongside any other PlayerTradingCard or player-view filter work.
files:
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/api/playerView.ts
origin:
  milestone: v5.0
  finding: WARNING-2 (v5.0-MILESTONE-AUDIT.md, cross-phase integration check)
  recorded_in:
    - .planning/milestones/v5.0-MILESTONE-AUDIT.md
---

## Problem

`PlayerTradingCard.tsx:156-159` picks its tournament option list by auth mode:

```ts
queryKey: token ? queryKeys.players.viewTournaments(token) : queryKeys.tournaments.all,
queryFn: () => (token ? playerViewApi.getTournaments(token) : tournamentsApi.getAll()),
```

That branch predates Phase 93. It was written (AUTH-06) when `/api/player/{token}/tournaments`
returned a **global** list, so both modes offered the same options. Phase 93-01 (D-01/D-04)
reversed that endpoint to player-scoped — tournaments the player has a `match_squads` row in.

So the same component now offers **different option sets depending on who is looking**: a token
viewer sees only tournaments the player actually played in; a manager viewing the same card still
sees every tournament. No Phase 93 plan claims `PlayerTradingCard` as a surface, so this was never
deliberated — it is a side effect of the endpoint reversal reaching a consumer an earlier phase built.

## Why this is not obviously a defect

The token-mode behavior is arguably better: a tournament the player never played in has no stats to
filter to, so offering it is a dead option. The divergence may be the right end state. What is
missing is the decision and a test, not necessarily a code change.

## The call to make

1. **Accept the divergence** — document it at the call site and add a test pinning both modes'
   option sets, so it stops looking accidental.
2. **Converge on player-scoped** — have the manager branch also scope to played-in tournaments.
3. **Converge on global** — reverse the token branch back for this surface only.

## Verification when closed

A test in `PlayerTradingCard.test.tsx` that seeds a player with a `match_squads` row in one of two
tournaments and asserts the By Tournament option set for BOTH auth modes, pinning whichever
behavior is chosen.

## Related

- `.planning/milestones/v5.0-MILESTONE-AUDIT.md` — WARNING-2, the finding this todo files
- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java:107-116` — the reversal
