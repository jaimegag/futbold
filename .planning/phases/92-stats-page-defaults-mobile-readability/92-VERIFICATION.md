---
phase: 92-stats-page-defaults-mobile-readability
verified: 2026-09-10T17:30:00Z
status: passed
score: 8/8 must-haves verified (3 items require human UAT before phase closes)
covered_files:
  - ".planning/REQUIREMENTS.md"
  - ".planning/phases/92-stats-page-defaults-mobile-readability/92-01-PLAN.md"
  - ".planning/phases/92-stats-page-defaults-mobile-readability/92-01-SUMMARY.md"
  - ".planning/phases/92-stats-page-defaults-mobile-readability/92-02-PLAN.md"
  - ".planning/phases/92-stats-page-defaults-mobile-readability/92-02-SUMMARY.md"
  - ".planning/phases/92-stats-page-defaults-mobile-readability/92-03-PLAN.md"
  - ".planning/phases/92-stats-page-defaults-mobile-readability/92-03-SUMMARY.md"
  - ".planning/phases/92-stats-page-defaults-mobile-readability/92-04-PLAN.md"
  - ".planning/phases/92-stats-page-defaults-mobile-readability/92-04-SUMMARY.md"
  - ".planning/phases/92-stats-page-defaults-mobile-readability/92-REVIEW.md"
  - "backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java"
  - "backend/src/main/java/com/futbold/stats/StatsService.java"
  - "backend/src/main/java/com/futbold/tournament/Tournament.java"
  - "backend/src/main/java/com/futbold/tournament/TournamentController.java"
  - "backend/src/main/java/com/futbold/tournament/TournamentDto.java"
  - "backend/src/main/java/com/futbold/tournament/TournamentRepository.java"
  - "backend/src/main/java/com/futbold/tournament/TournamentService.java"
  - "backend/src/main/resources/db/migration/V15__add_is_active_to_tournaments.sql"
  - "backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java"
  - "backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java"
  - "frontend/src/api/tournaments.ts"
  - "frontend/src/features/stats/PlayerMatchBreakdownDialog.test.tsx"
  - "frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx"
  - "frontend/src/features/stats/StatsPage.test.tsx"
  - "frontend/src/features/stats/StatsPage.tsx"
  - "frontend/src/features/tournament/TournamentPage.tsx"
  - "frontend/src/features/tournament/TournamentRowActions.tsx"
  - "frontend/src/features/tournament/TournamentTable.test.tsx"
  - "frontend/src/features/tournament/TournamentTable.tsx"
  - "frontend/src/features/tournament/useTournamentMutations.ts"
  - "frontend/src/types/tournament.ts"
covered_digest: "v1:sha256:ebea795c5a2c252340d8921bd585a448cd9d76042c2ce02b72a468bd976ae9ec"
behavior_unverified: 0
overrides_applied: 0
behavior_unverified_items: [] # none — the D-05 concurrency invariant is proven by a real IT
  # (secondActiveRowIsRejectedByTheDatabase, writing through the repository directly), not by
  # presence alone; CR-01's race is now caught inside the same catch block per the code review's
  # own fix and is re-verified on disk below.
human_verification:
  - test: "Flag a tournament active from the tournaments list, then open the Stats page fresh (full page load, not a client-side nav). Confirm the By Tournament dropdown opens on the flagged tournament. Clear the flag, reload, confirm it reverts to the newest-created tournament (D-06 fallback). With the Stats page already open, flag a DIFFERENT tournament from another tab and confirm the open page's selection does NOT change (D-08)."
    expected: "Fresh loads seed from the active flag (or the D-06 fallback when none is set); an already-open Stats page never gets silently re-seeded by a background activation elsewhere."
    why_human: "Requires a live dev backend+frontend, an authenticated manager session, a page reload, and a second browser tab — genuine end-to-end judgment jsdom/vitest cannot exercise. Deferred by 92-03's own plan to end-of-phase UAT (config.json workflow.human_verify_mode: end-of-phase) and not yet performed by anyone, including this verification."
  - test: "With the dev backend/frontend running, open the Stats page's By Season dropdown. Confirm (a) it opens on the newest season, and (b) selecting a season whose tournament has no imported stats renders the ordinary 'No stats available for this filter.' message — never a disabled/greyed/annotated option (D-11)."
    expected: "A statless season is selectable and ordinary, not signalled as broken or partial."
    why_human: "D-11 is a frontend rendering property that 92-02 (a backend-only plan) could not exercise; deferred to end-of-phase UAT per that plan's own Task 3 human-check. Not yet performed."
  - test: "Visually confirm the Star/StarOff row-action icons render in a neutral gray (text-muted-foreground / hover:text-foreground) on both branches, never the destructive red used by Delete and never the maroon BRAND_ACCENT_ACTIVE_CLASS used by the badge."
    expected: "Both Star and StarOff icons are visually neutral, distinguishable from Delete's red and the Active badge's maroon."
    why_human: "Color rendering is a visual property with no automated assertion in this repo (vitest cannot observe computed color); the underlying source was re-read directly in this verification (both branches share the identical className string) but has not been eyeballed in a running browser."
---

# Phase 92: Stats Page Defaults & Mobile Readability Verification Report

**Phase Goal:** The Stats page opens on the correct data by default — driven by a manager-flagged
active tournament rather than creation order — and its mobile match-breakdown overlay is fully
readable at phone widths.
**Verified:** 2026-09-10T17:30:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A manager can mark exactly one tournament active from a tournaments-list row action, and change which one it is (TOUR-06) | ✓ VERIFIED | `PATCH /api/tournaments/{id}/activate` and `/deactivate` exist on `TournamentController.java`; `TournamentControllerIT` methods `activateTournament_setsIsActiveTrue_returns200`, `activateTournament_clearsPreviouslyActive`, `deactivateTournament_clearsFlag_returns200` all pass (re-run live, this session: `mvn -B verify -Dit.test=TournamentControllerIT` → 5/5). Row control confirmed in `TournamentRowActions.tsx` (Star/StarOff toggle between Edit and Delete). |
| 2 | At most one tournament is ever active, enforced by the database independent of the service (TOUR-06) | ✓ VERIFIED | V15 migration's partial unique index `tournaments_is_active_unique ... WHERE is_active` confirmed in the migration file; `secondActiveRowIsRejectedByTheDatabase` writes through `TournamentRepository` directly (bypassing the service) and asserts `DataIntegrityViolationException` — re-run this session, passes. |
| 3 | The concurrent-activation race surfaces as HTTP 409, not a silent 500 (TOUR-06 edge, CR-01 from code review) | ✓ VERIFIED | Code review (`92-REVIEW.md`) found the original `activate()` used `save()` (not `saveAndFlush()`) for the target write, so a losing concurrent writer's constraint violation fired at commit time, outside the method's own `try/catch`, producing an unhandled 500. Re-read `TournamentService.java` directly (this session): the target write is now `tournamentRepository.saveAndFlush(tournament)` inside the try block (commit `86bfdd3`), with an inline comment explaining why. `TournamentPage.tsx`'s `handleActivate`/`handleDeactivate` now carry `onError` alerts mirroring `handleDelete`. Confirmed on disk, not just in the SUMMARY. |
| 4 | The Active badge renders on the active row on both the desktop table and the `md:hidden` mobile card, sourced from `BRAND_ACCENT_ACTIVE_CLASS` (TOUR-06, D-04) | ✓ VERIFIED | `grep -c 'data-testid="tournament-active-badge"' TournamentTable.tsx` = 2 (desktop + mobile); `TournamentTable.test.tsx` asserts exactly one badge renders and it is never nested inside the name button — re-run this session, passes (13 tests). |
| 5 | The Stats "By Tournament" dropdown preselects the active tournament rather than the most recently created one, with today's fallback when none is flagged (STAT-15) | ✓ VERIFIED | `defaultTournamentSelection` exported in `StatsPage.tsx`, wired into the existing seed-once effect (`seededTournaments` guard byte-unchanged). 7 unit tests in `StatsPage.test.tsx` cover empty/single/flagged-non-first/flagged-first-adjacency/none-flagged-fallback/undefined-isActive/never-more-than-one — re-run this session, all 7 pass. |
| 6 | The Stats "By Season" dropdown preselects the newest season, including a season whose tournament exists but has no imported stats (STAT-16) | ✓ VERIFIED | `TournamentRepository.findDistinctSeasons()` exists and is the sole source (`grep` confirms `PlayerMatchStatRepository`'s old stat-sourced query is deleted, no union). Diagnosed against the **live dev database** before the fix (92-02-SUMMARY's verbatim before/after pair: stat-sourced query missed a staged statless season, tournament-sourced query found it), and re-confirmed at the application layer after the fix (`GET /api/stats/seasons` returned the staged season). Regression IT `seasonWithTournamentButNoStats_appearsInSeasonList` re-run this session, passes. Staging row confirmed removed from dev DB by the plan's own Task 3. |
| 7 | Nothing in the player match-breakdown overlay escapes the dialog to the right at 360px/390px; per-match data reads without horizontal scrolling (UX-14) | ✓ VERIFIED | Live-browser proof (D-16), run by the orchestrator against the fabricated `futbold_demo` seed at 360px and 390px, found and fixed two real defects the executor/tests/review all missed (a `min-w-0` gap on one of `DialogContent`'s two grid children — a long opponent name overhung the dialog by 353px; the dialog title running under the close button). Both fixed in commit `1f25206`; re-read `PlayerMatchBreakdownDialog.tsx` this session confirms `min-w-0` now sits on both the outer `space-y-4 min-w-0` content div and the `hidden sm:block overflow-x-auto min-w-0` table wrapper, and `DialogTitle` carries `pr-8`. Screenshots `92-ux14-360.png`/`92-ux14-390.png` exist in the phase directory and were visually inspected this session — readable, no overflow, fabricated demo data only. |
| 8 | Below `sm`, the overlay shows one card per match carrying every field the six-column table carries (UX-14, D-13) | ✓ VERIFIED | `data-testid="breakdown-cards"` container (`sm:hidden`) and `breakdown-opponent` span confirmed in `PlayerMatchBreakdownDialog.tsx`; card markup carries date, opponent, goals, assists, minutes, position chips. 6 structural tests in `PlayerMatchBreakdownDialog.test.tsx` (negative-structural truncation proof, breakpoint-complement proof, field-parity, all-zero-minutes edge, order parity) re-run this session, all pass. |

**Score:** 8/8 truths verified (0 present-but-behavior-unverified). 3 separate human-verification
items remain open (see below) — these are UAT-scoped judgment checks the executing plans
explicitly deferred to end-of-phase, not failed or unverified truths.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../V15__add_is_active_to_tournaments.sql` | `is_active` column, no backfill, partial unique index | ✓ VERIFIED | Confirmed: `NOT NULL DEFAULT false`, no `UPDATE`, `CREATE UNIQUE INDEX tournaments_is_active_unique ... WHERE is_active`. |
| `TournamentService.java` (`activate`/`deactivate`) | Transactional clear-then-set, DB-level invariant, 409 on conflict | ✓ VERIFIED | Both methods present; `activate()` uses `saveAndFlush` for both the cleared row and the target (post-CR-01 fix), catch re-throws 409. |
| `TournamentController.java` (2 PATCH verbs) | `/activate`, `/deactivate` | ✓ VERIFIED | Both mappings present, no `SecurityConfig` change (existing blanket `PATCH /api/**` → MANAGER matcher covers them). |
| `TournamentDto.TournamentResponse.isActive` | Boxed `Boolean`, JSON key `isActive` | ✓ VERIFIED | Confirmed as last record component; absent from both request DTOs. |
| `frontend/.../TournamentRowActions.tsx` | Star/StarOff neutral toggle | ✓ VERIFIED (color: human-check) | Both branches share `text-muted-foreground hover:text-foreground`; visual neutrality not eyeballed live (see human_verification). |
| `frontend/.../TournamentTable.tsx` | Active badge, desktop + mobile | ✓ VERIFIED | 2 badge render sites, `BRAND_ACCENT_ACTIVE_CLASS` import confirmed, no re-hardcoded hex in new code (pre-existing unrelated comment excluded per 92-01-SUMMARY). |
| `TournamentRepository.findDistinctSeasons()` | Tournament-sourced season list | ✓ VERIFIED | Present with `IS NOT NULL` filter preserved, `ORDER BY ... DESC`. |
| `PlayerMatchStatRepository` (old season query) | Deleted, no union | ✓ VERIFIED | `grep -c 'findDistinctSeasons'` = 0 in this file; `grep -c 'union\|UNION'` = 0 in `TournamentRepository.java`. |
| `frontend/.../StatsPage.tsx` (`defaultTournamentSelection`) | Exported pure seeding helper | ✓ VERIFIED | Present, wired into the existing seed-once effect, `seededSeasons` effect and `sortedSeasons[0]`/`localeCompare` untouched. |
| `frontend/.../PlayerMatchBreakdownDialog.tsx` | Width override deleted, `min-w-0` clip, card stack | ✓ VERIFIED | `sm:max-w-3xl` is the sole `DialogContent` className; `min-w-0` present on both grid children; `sm:hidden` card stack present; `<table>` element itself untouched. |
| `92-ux14-360.png`, `92-ux14-390.png` | D-16 live-browser proof | ✓ VERIFIED | Both exist in the phase directory (159KB/166KB), contain only fabricated `futbold_demo` data, visually confirmed readable/non-overflowing this session. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| V15 partial unique index | `TournamentService.activate` | DB constraint backstops the service | ✓ WIRED | `secondActiveRowIsRejectedByTheDatabase` proves the index alone rejects a second row, independent of the service. |
| `TournamentResponse.isActive` | frontend `Tournament.isActive` | JSON key `isActive` | ✓ WIRED | IT asserts the raw `Map` body contains the key `isActive` (not `active`), pinning the Jackson boolean-bean naming trap. |
| `Tournament.isActive` | `defaultTournamentSelection` | `StatsPage.tsx` seed effect | ✓ WIRED | 7 unit tests exercise the helper directly against fixtures carrying `isActive`. |
| `queryKeys.tournaments.all` invalidation | `StatsPage`'s tournament query | shared query key, NOT re-seeding | ✓ WIRED (by design) | `seededTournaments` ref guard confirmed unchanged — an activate-elsewhere invalidation refreshes the underlying list without re-running the seed effect (D-08). Live cross-tab behavior itself is the deferred human-check above. |
| `TournamentRepository.findDistinctSeasons` | `StatsService.getDistinctSeasons` | direct field delegation | ✓ WIRED | `grep` confirms `tournamentRepository.findDistinctSeasons` call, zero remaining `statRepository.findDistinctSeasons` reference. |
| `DialogContent` (`display:grid`) | both grid-item children | `min-w-0` on each | ✓ WIRED | Confirmed both children carry `min-w-0` post-fix (this was NOT true as originally shipped by the plan-04 executor — see Gaps/Notes). |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|---------------------|--------|
| Active badge | `row.original.isActive` | `GET /api/tournaments` → `TournamentResponse.isActive` → real DB column | Yes | ✓ FLOWING |
| Stats "By Tournament" seed | `defaultTournamentSelection(tournaments)` | same `tournamentsApi.getAll()` query already used by the tournaments list | Yes | ✓ FLOWING |
| Stats "By Season" list | `GET /api/stats/seasons` | `TournamentRepository.findDistinctSeasons()` → real `tournaments.season` column | Yes | ✓ FLOWING |
| Mobile breakdown card fields | `row.{goals,assists,minutesPlayed,opponent,matchDate,positionMinutes}` | `statsApi.getPlayerStatBreakdown()` — same rows the sm+ table renders | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Backend unit tests | `cd backend && mvn -B test` | 59/59 pass | ✓ PASS |
| Backend integration tests (TOUR-06 + STAT-16) | `mvn -B verify -Dit.test=TournamentControllerIT,AggregateStatsControllerIT` | 24 tests, 0 failures | ✓ PASS |
| Full backend gate | `mvn -B verify` | 67/67, 7 IT classes, 0 `@Disabled` | ✓ PASS |
| Frontend lint | `npm run lint` | exit 0 | ✓ PASS |
| Frontend targeted unit tests (Phase 92 files) | `npm run test -- src/features/stats/StatsPage.test.tsx src/features/stats/PlayerMatchBreakdownDialog.test.tsx src/features/tournament/TournamentTable.test.tsx` | 26/26 pass | ✓ PASS |
| Full frontend unit suite | `npm run test` | 361/361 pass, 40 files | ✓ PASS |
| Frontend build (type-check) | `npm run build` | exit 0, `tsc -b && vite build` succeeds | ✓ PASS |

All backend and frontend gates were re-run live in this verification session (not taken on the
SUMMARYs' word) and are green as of 2026-09-10T17:30Z.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| TOUR-06 | 92-01 | Manager can mark exactly one tournament active, change which one | ✓ SATISFIED | Truths 1–4 above; REQUIREMENTS.md marks Complete. |
| STAT-15 | 92-03 | By Tournament dropdown preselects the active tournament | ✓ SATISFIED (1 human-check open) | Truth 5 above; live cross-tab/fresh-load behavior (D7 in 92-03-SUMMARY) deferred to UAT. |
| STAT-16 | 92-02 | By Season dropdown includes a statless season | ✓ SATISFIED (1 human-check open) | Truth 6 above; D-11's "ordinary, not greyed out" rendering deferred to UAT. |
| UX-14 | 92-04 | Mobile breakdown overlay readable at 360/390px | ✓ SATISFIED | Truths 7–8 above; D-16 live-browser proof actually performed (not deferred) and re-checked this session. |

No orphaned requirements — `.planning/REQUIREMENTS.md`'s traceability table maps all four IDs to
Phase 92 and each plan's frontmatter `requirements:` field matches exactly one ID (TOUR-06, STAT-16,
STAT-15, UX-14 respectively).

### Anti-Patterns Found

None. Scanned all nine backend/frontend files modified by this phase's plans for `TBD`/`FIXME`/`XXX`/
`TODO`/`HACK`/`PLACEHOLDER`/empty-implementation patterns — zero matches. No debt markers.

### Code-Review Findings — Re-Verified On Disk (not taken on the review's or SUMMARY's word)

| ID | Severity | Claimed resolution | Independently confirmed |
|----|----------|--------------------|--------------------------|
| CR-01 | Critical | `activate()`'s target write moved from `save()` to `saveAndFlush()` inside the try block; frontend mutations gained `onError` | ✓ Confirmed by direct source read of `TournamentService.java` (both the previously-active clear and the target set use `saveAndFlush`) and `TournamentPage.tsx` (`handleActivate`/`handleDeactivate` both pass `onError` alerts). Commit `86bfdd3` present in git log. |
| WR-01 | Warning | `PlayerViewController.getSeasons()` is a second, untested caller of the swapped season source; recorded as a named residual, not fixed | ✓ Confirmed: `PlayerViewController.java:101` calls `statsService.getDistinctSeasons()`; `PlayerViewControllerIT.java`'s `getSeasons_validToken_returns200` asserts only status/shape, no statless-season content assertion. This is an accepted residual per CLAUDE.md calibration (one dev/manager project, the underlying change is semantically consistent with D-10, `PlayerViewControllerIT` stays green) — not a blocker, but genuinely unclosed as the review itself states. |
| WR-02 | Warning | Suggested fix was "disable all Star/StarOff buttons while any mutation is pending"; resolution table instead records the `onError` addition (same commit as CR-01) as the fix | ⚠ Partially confirmed. Re-reading `TournamentTable.tsx`/`TournamentRowActions.tsx` this session: `isPending` is still derived per-row (`pendingActiveId === row.original.id`), so a second click on a *different* row's Star while the first request is in flight is still not blocked at the UI layer — the suggested "disable all rows" mitigation was not applied. What *was* applied (commit `86bfdd3`) is the `onError` alert, which means the race (if it happens) is now visibly surfaced rather than silently swallowed, which is the more load-bearing half of CR-01/WR-02 taken together. Judged acceptable under CLAUDE.md's calibration rules (single-manager project, low-severity race, now visible when it occurs) rather than a gap — but the review's own resolution table description ("Fixed... handleActivate/handleDeactivate now pass onError") slightly overstates WR-02's own suggested code as applied. Recorded as a named residual, not a blocker. |
| IN-01, IN-02 | Info | Not actioned | ✓ Consistent with calibration rules; no action expected. |

## Human Verification Required

3 items — see the `human_verification` frontmatter for full detail. Summary:

1. **STAT-15 live cross-tab/fresh-load seeding** (fresh load seeds to active tournament; clearing
   the flag reverts to newest-created; activating elsewhere does NOT re-seed an open Stats page).
   Deferred by plan 92-03 to end-of-phase UAT; not yet performed.
2. **STAT-16 D-11 rendering** (a statless season is selectable and renders the ordinary empty state,
   never greyed out/disabled/annotated). Deferred by plan 92-02 (backend-only, could not exercise
   frontend) to end-of-phase UAT; not yet performed.
3. **TOUR-06 Star/StarOff visual neutrality** (never destructive red, never maroon). Source-confirmed
   identical classNames on both branches; not eyeballed in a running browser.

None of these are failed or missing artifacts — all are genuine runtime/visual judgment calls the
executing plans explicitly and correctly routed to end-of-phase UAT rather than faking with a jsdom
assertion. Recommend performing all three in one sitting against the existing dev environment
(flag/clear a tournament from `/tournaments`, watch `/stats` react) before closing the phase.

## Gaps Summary

No blocking gaps. All four requirements' core mechanisms are implemented, tested, and re-verified
live in this session — both full test gates pass, the CR-01 critical finding is genuinely fixed on
disk (not just claimed), and the D-16 mobile-overlay proof is real (screenshots inspected, showing
the actual post-fix layout). Two narrow items are worth carrying forward as named residuals rather
than reopening the phase:

- **WR-01** (PlayerViewController's `getSeasons()` now rides the same source swap, untested) —
  accepted per calibration; a small follow-up IT assertion would close it cheaply if ever revisited.
- **WR-02** (no UI-side lockout of a second concurrent activate click on a different row) — the
  underlying failure mode is now visible (409 + alert) rather than silent, so the residual risk is
  cosmetic (an occasional needs-a-retry click), not data corruption or silent failure.

The phase's only genuinely open item is the 3-point human UAT list above, which existed by design
(explicitly deferred by two of the four plans) and simply has not been executed yet by anyone.

---

*Verified: 2026-09-10T17:30:00Z*
*Verifier: Claude (gsd-verifier)*


---

## UAT Outcome (added 2026-09-11T02:50:25Z)

All 3 human-verification items were tested by the operator against the live dev environment
(real `futbold` dev database, schema v15) and **all 3 passed** — see `92-UAT.md`.

1. **STAT-15 live seeding** — pass. Fresh load seeds from the active flag; clearing the flag
   reverts to the newest-created tournament (the accepted D-06 fallback); and an activation
   performed in a second tab did **not** re-seed an already-open Stats page (D-08).
2. **STAT-16 statless season** — pass. A newly created tournament carrying season `2026-27` with
   zero imported stats appeared in the By Season dropdown, opened as the newest season, was
   selectable and ordinary, and rendered the existing empty message (D-11). A null-season
   tournament produced no blank entry.
3. **TOUR-06 Star/StarOff neutrality** — pass. Both branches read neutral against Delete's
   destructive red and the Active badge's maroon.

`status` advanced from `human_needed` to `passed`. 0 gaps.
