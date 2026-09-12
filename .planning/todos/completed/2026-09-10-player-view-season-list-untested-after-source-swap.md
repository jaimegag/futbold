---
created: 2026-09-10T00:00:00.000Z
title: The player view's season list changed sourcing in Phase 92 with no test — StatsService.getDistinctSeasons has two consumers, the plan identified one
area: testing
resolves_phase: null  # not owned by a planned phase yet — pick up in v5.0 or file into one
do_at: v5.0. One IT in PlayerViewControllerIT; land it alongside any other player-view work rather than as a phase of its own.
files:
  - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
  - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
  - backend/src/main/java/com/futbold/stats/StatsService.java
origin:
  phase: 92
  finding: WR-01 (92-REVIEW.md)
  recorded_in:
    - .planning/phases/92-stats-page-defaults-mobile-readability/92-REVIEW.md
    - .planning/phases/92-stats-page-defaults-mobile-readability/92-02-SUMMARY.md
---

## Problem

Phase 92 plan 92-02 (STAT-16) re-sourced the season list from `PlayerMatchStat` to
`tournaments.season`, deleting the stat-sourced query outright. Its `key_links` asserted this was a
**single-consumer chain**:

> "AggregateStatsController.getDistinctSeasons is the only caller, so the source swap has exactly
> one blast radius."

That is factually wrong. `StatsService.getDistinctSeasons()` has **two** callers:

1. `AggregateStatsController` → the manager Stats page's By Season dropdown (the intended target,
   covered by `AggregateStatsControllerIT.seasonWithTournamentButNoStats_appearsInSeasonList`).
2. `PlayerViewController.getSeasons()` (`GET /api/player/{token}/seasons`) → the **public player
   view's** season list. Not identified during planning, not named in `key_links`, and not verified
   as part of STAT-16.

So the public player-view surface changed behaviour in Phase 92 and nothing asserts the new
behaviour on that surface.

## Why this is a residual and not a defect

The player view's season list is now sourced from `tournaments.season` exactly as the manager
page's is. That is semantically consistent with D-10's own rationale — *a season exists because a
tournament exists, not because a CSV was imported* — and is very likely an improvement there too: a
player whose season has a tournament but no imported stats now sees the season rather than a gap.
`PlayerViewControllerIT` (11 tests) is green against the change.

**The gap is test coverage on the second surface, not suspected breakage.**

## What closing this looks like

One integration test in `PlayerViewControllerIT`, mirroring the assertion 92-02 already added on
the manager side: create a tournament carrying a season string and zero imported stats, then assert
`GET /api/player/{token}/seasons` includes that season.

This is a single IT against an existing surface with an existing fixture pattern — it does not need
a phase, a plan, or a discussion. Land it next time anything touches the player view.

## Why it was filed

It was recorded in two phase documents, both of which are archived into
`.planning/milestones/` at milestone close. Without a todo it would have been archived out of
sight rather than carried forward — the operator asked for it to survive the archive.

## Calibration note

Per CLAUDE.md's calibration rules this is deliberately scoped to **one test**, not a
second-consumer audit, a call-graph guard, or a lint rule forbidding multi-consumer service
methods. The accident class here is "a plan asserted a blast radius it did not verify" — the
proportionate response is to cover the surface that actually changed, not to build machinery that
would have caught the wrong claim.

---

## Resolution — closed by Phase 93, plan 93-01 (2026-09-12)

Folded into 93-01 as decision **D-05** ("`GET /api/player/{token}/seasons` stays GLOBAL"), which is
what made it landable alongside the player-scoping work rather than needing a phase of its own —
exactly the `do_at: v5.0` disposition this todo recorded.

The requested IT exists: `getSeasons_includesSeasonFromTournamentWithNoImportedStats` in
`backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java:417`, which asserts the
second (player-view) consumer of `StatsService.getDistinctSeasons()` returns a season whose
tournament has no imported stats — the behaviour Phase 92's source swap changed and left unasserted.

Green under `mvn -B verify` (7 IT classes, 85 IT tests, 0 failures) at Phase 93 close.

Closed manually rather than by `close_phase_todos`, which matches only `resolves_phase` and this
todo was deliberately filed with `resolves_phase: null` before Phase 93 existed.
