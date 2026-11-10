---
phase: 92-stats-page-defaults-mobile-readability
reviewed: 2026-09-10T17:00:18Z
depth: standard
files_reviewed: 20
files_reviewed_list:
  - backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java
  - backend/src/main/java/com/futbold/stats/StatsService.java
  - backend/src/main/java/com/futbold/tournament/Tournament.java
  - backend/src/main/java/com/futbold/tournament/TournamentController.java
  - backend/src/main/java/com/futbold/tournament/TournamentDto.java
  - backend/src/main/java/com/futbold/tournament/TournamentRepository.java
  - backend/src/main/java/com/futbold/tournament/TournamentService.java
  - backend/src/main/resources/db/migration/V15__add_is_active_to_tournaments.sql
  - backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java
  - backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java
  - frontend/src/api/tournaments.ts
  - frontend/src/features/stats/PlayerMatchBreakdownDialog.test.tsx
  - frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx
  - frontend/src/features/stats/StatsPage.test.tsx
  - frontend/src/features/stats/StatsPage.tsx
  - frontend/src/features/tournament/TournamentPage.tsx
  - frontend/src/features/tournament/TournamentRowActions.tsx
  - frontend/src/features/tournament/TournamentTable.test.tsx
  - frontend/src/features/tournament/TournamentTable.tsx
  - frontend/src/features/tournament/useTournamentMutations.ts
  - frontend/src/types/tournament.ts
findings:
  critical: 1
  warning: 2
  info: 2
  total: 5
status: issues_found
---

# Phase 92: Code Review Report

**Reviewed:** 2026-09-10T17:00:18Z
**Depth:** standard
**Files Reviewed:** 20 (`frontend/src/types/tournament.ts` has no diff hunk in the reviewed range beyond the `isActive` field add already covered elsewhere; counted once)
**Status:** issues_found

## Summary

Reviewed the phase 92 diff (`556f3a693244d00a09a9910ee64ecd380953141e^..HEAD`) against the locked
decisions in `92-CONTEXT.md` (D-01…D-16). The mobile card-stack and dialog-width work (D-13/D-14/D-15)
is clean: `min-w-0` is correctly applied to both `DialogContent` grid children (the orchestrator's
follow-up fix, commit `77a43a8`, caught the one it missed), truncation is on a plain `<span>` never a
`<button>`/`<Badge>`, and the breakpoint split is a true complement. The season-list source swap
(D-09/D-10) is proven against live data with a real before/after pair, and the Stats-page seeding
helper (D-06/D-08/D-12) is a clean pure-function extraction with the seed-once ref guard untouched.

The one finding that changes the ship/no-ship calculus is in the exact area this review was asked to
scrutinize: `TournamentService.activate()`'s `catch (DataIntegrityViolationException e)` block cannot
actually fire for the scenario it exists to handle. The database-level invariant (V15's partial unique
index, D-05) genuinely holds — two active rows are impossible regardless — but the graceful "surface it
as 409" half of D-05 does not work for the realistic concurrent-activation race, and the new frontend
mutations have no error handler at all, so that race fails silently with no user-visible feedback. See
CR-01 below for the mechanism and a concrete repro.

## Critical Issues

### CR-01: `TournamentService.activate()`'s conflict handling cannot catch the race it was written for; the frontend has no error handler to surface it either way

**File:** `backend/src/main/java/com/futbold/tournament/TournamentService.java:69-92`
**Also:** `frontend/src/features/tournament/TournamentPage.tsx:40-46`

**Issue:** The method's own comment (lines 73-79) and `92-01-SUMMARY.md`'s "Rule 1" deviation both frame
`saveAndFlush()` + the `try/catch (DataIntegrityViolationException)` as making the at-most-one-active
invariant "surfaced as a 409" (per D-05 / ROADMAP criterion 2). It only does that for the one scenario
the new test (`activateTournament_clearsPreviouslyActive`) exercises — a single transaction switching
the active tournament, where Hibernate's flush ordering between two updates *inside the same
transaction* was the risk. `saveAndFlush(previouslyActive)` fixes exactly that.

It does **not** cover the realistic accidental case this phase's own success criterion names: two
concurrent `/activate` calls for two *different* tournaments (e.g. a manager double-clicking two
different rows' Star icons in quick succession — nothing in the UI prevents this, see below). Trace:

1. `tournament.setActive(true)` (line 86) is followed by `tournamentRepository.save(tournament)` — a
   plain `save()`, not `saveAndFlush()`. On an entity that is already managed (loaded via `findOrThrow`
   in the same persistence context), Spring Data's `save()` resolves to `em.merge()` on an attached
   instance, which does **not** force an immediate flush.
2. With no further JPA operation in the method after that `save()`, Hibernate defers the actual
   `UPDATE ... SET is_active = true` to the transaction's commit-time flush — which happens in the
   `@Transactional` AOP advice, **after** `activate()`'s method body (including its `try/catch`) has
   already returned normally.
3. If a second `/activate` request for a different tournament committed in between, the commit-time
   flush trips the V15 partial unique index — but the resulting `DataIntegrityViolationException` (or
   its wrapped form) is thrown from the transaction-commit machinery, outside the method's `try` block,
   so the `catch` at line 88 never sees it.
4. `GlobalExceptionHandler` (`backend/src/main/java/com/futbold/config/GlobalExceptionHandler.java`)
   has handlers only for `ResponseStatusException` and `MethodArgumentNotValidException` — no handler
   for a bare `DataIntegrityViolationException` — so this becomes an unhandled 500, not the 409 the
   design promises.
5. Independent confirmation that the catch block is never actually exercised: the phase's own
   `secondActiveRowIsRejectedByTheDatabase` test (`TournamentControllerIT.java`) proves the index itself
   rejects a second row by calling `repo.saveAndFlush(...)` **directly against the repository**,
   explicitly bypassing `TournamentService.activate()` "to prove the V15 partial unique index itself...
   not just the service's clear-then-set logic." No test calls the `/activate` HTTP endpoint twice
   concurrently for two different tournaments and asserts a 409 — because it would not get one.

The database invariant itself is safe (the partial unique index is a closed property independent of
this code), so no data corruption results. What breaks is the "surfaced as 409" half of D-05, plus the
user experience: `TournamentPage.tsx:40-46`'s `handleActivate`/`handleDeactivate` call `.mutate(id)`
with no `onError` — unlike this same file's `handleDelete` (line 34-38), which does
`onError: (err) => alert(...)`. So on the rare occasion this race is lost, the request fails with a raw
500 and the manager sees nothing — no alert, no toast, just an inert button that goes back to enabled.
`pendingActiveId` (line 48-52) only disables the *one row that was clicked*, not other rows, so nothing
in the UI stops a second click on a different tournament while the first request is in flight.

**Fix:** Force the flush that actually matters inside the try block (so the exception is catchable
where it's handled), and add an `onError` to the two new mutations matching the existing `handleDelete`
convention:
```java
// TournamentService.java
tournament.setActive(true);
return toResponse(tournamentRepository.saveAndFlush(tournament));   // was: .save(tournament)
```
```tsx
// TournamentPage.tsx
const handleActivate = (tournament: Tournament) => {
  activateTournament.mutate(tournament.id, {
    onError: (err) => alert(err instanceof Error ? err.message : 'Failed to activate tournament.'),
  });
};

const handleDeactivate = (tournament: Tournament) => {
  deactivateTournament.mutate(tournament.id, {
    onError: (err) => alert(err instanceof Error ? err.message : 'Failed to deactivate tournament.'),
  });
};
```

## Warnings

### WR-01: `92-02-SUMMARY.md`'s "single consumer" claim for the season-list source swap is incorrect — a second, pre-existing caller was not re-verified against D-10/D-11

**File:** `backend/src/main/java/com/futbold/playerview/PlayerViewController.java:97-105`
**Also referenced by:** `backend/src/main/java/com/futbold/stats/StatsService.java:285-286`

**Issue:** `92-02-SUMMARY.md`'s Integration Points section states *"`GET /api/stats/seasons`
(`AggregateStatsController:21`) is the single consumer of `findDistinctSeasons()`, so D-10's source
swap has exactly one caller."* That is factually wrong: `PlayerViewController.getSeasons()` (the
token-gated player-facing `GET /api/player/{token}/seasons` endpoint) also calls
`statsService.getDistinctSeasons()`, unconditionally, for the same underlying data. This endpoint
predates this phase and was not touched by any of the four plans, and no test for it (in
`PlayerViewControllerIT`) was extended to check season-list contents after the source swap — only
status codes are asserted there.

In practice the behavior change is probably benign or even desirable (a statless season now appears to
a player-token holder too, consistent with D-11's "selectable, ordinary empty state" reasoning, and
`getTournaments()` on the same controller already exposes the full unfiltered tournament list including
`season` to any token holder — so this isn't a new information disclosure). But the phase's own written
verification claim is false, and the change to this second surface was never explicitly reasoned about
or tested — it just happened to ride along.

**Fix:** Correct the "single consumer" claim in the SUMMARY (or, if this SUMMARY is treated as an
immutable historical record, note the correction in a follow-up), and add a quick assertion to
`PlayerViewControllerIT`'s existing `getSeasons_validToken_returns200` test confirming a statless-season
tournament's season string is present in the response body — mirroring
`AggregateStatsControllerIT#seasonWithTournamentButNoStats_appearsInSeasonList`.

### WR-02: Nothing prevents two concurrent `/activate` calls for different tournaments from the UI — same root cause as CR-01, called out separately because it's the reachability path

**File:** `frontend/src/features/tournament/TournamentPage.tsx:48-52`

**Issue:** `pendingActiveId` is derived from whichever single mutation (`activateTournament` or
`deactivateTournament`) is currently pending, and is used only to disable the *one row* matching that
id (`TournamentTable.tsx` → `isPending={pendingActiveId === row.original.id}` /
`isPending={pendingActiveId === tournament.id}`). A manager can click "Set as Active" on tournament A,
then — before the response returns — click "Set as Active" on tournament B; nothing disables B's
button in that window. This is what makes CR-01's race a realistic accident rather than a theoretical
one. A cheap mitigation independent of the backend fix: disable **all** Star/StarOff buttons in the
table (not just the pending row's) while either mutation is in flight.

**Fix:**
```tsx
// TournamentRowActions.tsx — pass a table-wide "any mutation pending" flag in addition to the
// per-row one, or simplify pendingActiveId's consumer to disable every row while pending:
disabled={activateTournament.isPending || deactivateTournament.isPending}
```

## Info

### IN-01: `Tournament.java`'s `is_active` column doubles as both a DB flag and a JPA-managed boolean with no version/optimistic-lock field — worth knowing, not worth building for

**File:** `backend/src/main/java/com/futbold/tournament/Tournament.java:43-45`

**Issue:** `Tournament` has no `@Version` field, so the race in CR-01 is invisible at the entity level —
Hibernate has no optimistic-lock mechanism that would itself turn a lost race into a checked
`OptimisticLockException`. This isn't something to add for this project (one dev, one manager, and
CR-01's `saveAndFlush()` fix is the proportionate response per CLAUDE.md's calibration rules) — noting
it only so a future reader doesn't assume optimistic locking is already covering this class of race.

### IN-02: `V15__add_is_active_to_tournaments.sql` correctly implements D-03 (no backfill) and D-05 (partial unique index) with no issues found

**File:** `backend/src/main/resources/db/migration/V15__add_is_active_to_tournaments.sql:1-4`

Confirmed clean: `ALTER TABLE ... DEFAULT false` requires no backfill UPDATE, and
`CREATE UNIQUE INDEX ... ON tournaments (is_active) WHERE is_active` is a correct partial index — it
only ever contains `true` rows, so at most one can exist by construction, independent of any
application code path. No finding here; recorded for completeness since this was a specifically
flagged area of scrutiny.

---

_Reviewed: 2026-09-10T17:00:18Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_

---

## Resolution (applied at phase close)

| ID | Verdict | Action |
|----|---------|--------|
| CR-01 | **Confirmed** — verified independently against the source before acting | Fixed in `60df901`. `activate()` now uses `saveAndFlush` for the target write, bringing the constraint violation inside the existing catch so the race surfaces as 409. Fixed at the service layer per CLAUDE.md's canonical CRUD pattern; deliberately did NOT add a global `DataIntegrityViolationException` handler, which would change behaviour for every endpoint. |
| WR-01 | **Confirmed** — `PlayerViewController.getSeasons()` does call `statsService.getDistinctSeasons()` | `92-02-SUMMARY.md` corrected with a "Correction" section. Recorded as a NAMED RESIDUAL **and filed as a todo** (`.planning/todos/pending/2026-09-10-player-view-season-list-untested-after-source-swap.md`) so it survives milestone archival: the player-view season list's behaviour changed without a test written for it. Not a suspected defect — the new sourcing is semantically consistent with D-10 on that surface too, and `PlayerViewControllerIT` (11 tests) is green. |
| WR-02 | **Confirmed** | Fixed in `60df901`. `handleActivate`/`handleDeactivate` now pass `onError`, mirroring `handleDelete` in the same file. |
| INFO-01, INFO-02 | Not actioned | Per CLAUDE.md's calibration rules (one gap-closure round, then named residuals). |

Gates after the fixes: backend `mvn -B verify` 67 tests / 0 failures / 7 IT classes; frontend lint
clean, build clean, 361 tests.

**Note on the review's own accuracy:** the review states the dialog work "correctly applies
`min-w-0` to both `DialogContent` grid children". That was true at review time only because the
D-16 browser check had already found and fixed the missing one (`77a43a8`) before this review ran.
As originally shipped by the executor, `min-w-0` was on one of the two.
