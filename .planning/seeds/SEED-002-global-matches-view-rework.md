---
seed_id: SEED-002
slug: global-matches-view-rework
title: Rework the global /matches view when the flat cross-tournament list stops being usable
status: resolved
created: 2026-08-23
origin: v4.3 scoping — converted from UX-F1, a standing PROJECT.md deferred candidate since v3.5
trigger_when: The flat cross-tournament match list at /matches becomes unwieldy as seasons and
  tournaments accumulate — scrolling to find a match, or the page feeling like an undifferentiated
  dump rather than a view.
audit_acknowledged:
  milestone: v4.3
  at: 2026-08-31
  status: dormant
resolved:
  milestone: v5.0
  at: 2026-09-14
  by: Phase 94 (Matches View Rework), requirement UX-15
  note: >-
    Promoted and shipped AHEAD of this seed's own trigger. The trigger never fired — the dataset
    was 2 tournaments and 5 matches — but Phase 93 changed how matches are reached, so the operator
    scoped the rework anyway. This seed is closed by delivery, not by the trigger firing.
---

# SEED-002 — Global `/matches` view rework

## Trigger

Fires when the operator finds `/matches` **actually** unusable in daily use — not on a count
threshold. The wording at v4.3 scoping was: *"punt any rework until it really grows out of hand as
seasons and tournaments accumulate."*

Concrete signals to watch for:

- Finding a specific match means scrolling past seasons you do not care about.
- The page reads as an undifferentiated dump rather than a view with a point of view.
- You start navigating via a tournament instead, because `/matches` is not worth opening.

## Why this is a seed, not a backlog item

It sat in PROJECT.md's deferred-candidate list from v3.5 (2026-07-12) to v4.3 (2026-08-23) — over
a month — and got re-read at every milestone scoping without ever being actionable, because the
triggering condition had not arrived. A deferred bullet is inert; a seed is scanned by
`/gsd-new-milestone` step 2.5 and asks the question itself.

It was briefly pulled into v4.3 scope under "tackle all the deferred candidates", then explicitly
pulled back out — which is exactly the signal that it is trigger-bound rather than backlog.

## Current state (2026-08-23)

`frontend/src/features/match/MatchesPage.tsx` is 77 lines. It runs one `useQuery` for **all**
matches and renders a single flat `MatchTable`. No filtering, no grouping, no pagination, no
season scoping. So the "grows unbounded" concern recorded in `v3.5-REQUIREMENTS.md:45` is literal,
not hypothetical — the page shows every match ever recorded, in one list.

Today that is fine: 2 tournaments, 5 matches in the demo dataset.

## Options considered at v4.3 scoping (none chosen)

1. **Filter + group** — keep the route, add tournament/season/result filtering and group rows by
   tournament. Reuses the v2.8 filter patterns. Answers the unbounded-growth complaint without
   removing anything.

2. **Recency-scoped default** — default to the current season with an explicit "show all" escape
   hatch. Smaller; no new filter components.

3. **Remove and redirect** — the option v3.5 considered and declined. Note this now costs more
   than it did then: Phase 82 built origin-aware back navigation across four entry paths into
   match detail, and `/matches` is one of them.

Do not treat this list as a decision. It records what was on the table so the next pass starts
warm rather than re-deriving it.

## Related

- `v3.5-REQUIREMENTS.md:45` — the original "redundant with per-tournament lists and grows
  unbounded" framing, and line 57 where removal was considered and declined.

- Phase 82 (`.planning/milestones/v4.2-phases/82-frontend-ux-fixes/`) — origin-aware back
  navigation; raises the cost of option 3.

- `frontend/src/features/match/MatchesPage.tsx`, `MatchTable.tsx`
