---
phase: 92-stats-page-defaults-mobile-readability
verified: 2026-09-11T03:07:24Z
status: passed
score: 8/8 must-haves verified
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
  - ".planning/phases/92-stats-page-defaults-mobile-readability/92-UAT.md"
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
covered_digest: "v1:sha256:11c51cc8f26b75cce1caf352e42d10ffe9006ab25b25629ff46a2f9a300f9227"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 8/8 (3 human-verification items outstanding)
  gaps_closed:
    - "STAT-15 live cross-tab/fresh-load seeding (D-06, D-08) — tested by the operator against the live dev environment, pass (92-UAT.md test 1)"
    - "STAT-16 statless season selectable, renders ordinary empty state, never greyed out (D-11) — tested by the operator, pass (92-UAT.md test 2)"
    - "TOUR-06 Star/StarOff visual neutrality — tested by the operator, pass (92-UAT.md test 3)"
  gaps_remaining: []
  regressions: []
---

# Phase 92: Stats Page Defaults & Mobile Readability Verification Report

**Phase Goal:** The Stats page opens on the correct data by default — driven by a manager-flagged
active tournament rather than creation order — and its mobile match-breakdown overlay is fully
readable at phone widths.
**Verified:** 2026-09-11T03:07:24Z
**Status:** passed
**Re-verification:** Yes — after UAT closure and a document-only edit to two covered artifacts
(cross-references to a filed todo added to `92-02-SUMMARY.md` and `92-REVIEW.md` after the prior
report's digest was computed; `92-UAT.md` is a new artifact since the prior report). No source code
changed between the two verifications — this run re-confirms the same implementation against a
freshly computed fingerprint and closes the previously-open human-verification items.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A manager can mark exactly one tournament active from a tournaments-list row action, and change which one it is (TOUR-06) | ✓ VERIFIED | `PATCH /api/tournaments/{id}/activate` and `/deactivate` present on `TournamentController.java` (lines 47, 52). `TournamentControllerIT` re-run this session (`mvn -B verify`): `Tests run: 19, Failures: 0, Errors: 0` for this class, including `activateTournament_setsIsActiveTrue_returns200`, `activateTournament_clearsPreviouslyActive`, `deactivateTournament_clearsFlag_returns200`. Row control confirmed in `TournamentRowActions.tsx` (Star/StarOff toggle between Edit and Delete). |
| 2 | At most one tournament is ever active, enforced by the database independent of the service (TOUR-06) | ✓ VERIFIED | V15 migration file re-read this session: `CREATE UNIQUE INDEX tournaments_is_active_unique ON tournaments (is_active) WHERE is_active;`. `secondActiveRowIsRejectedByTheDatabase` (line 231) writes through `TournamentRepository` directly, bypassing the service, and is part of the 19/19 green `TournamentControllerIT` run this session. |
| 3 | The concurrent-activation race surfaces as HTTP 409, not a silent 500 (TOUR-06 edge, CR-01 from code review) | ✓ VERIFIED | Re-read `TournamentService.java:69-92` directly this session: both the cleared previously-active row AND the target row now use `tournamentRepository.saveAndFlush(...)` inside the `try` block (commit `60df901`), with inline comments explaining the flush-ordering fix for both halves of the race. `TournamentPage.tsx`'s `handleActivate`/`handleDeactivate` (lines 43-52) both pass `onError` alerts mirroring `handleDelete` (line 35). Confirmed on disk, not on the SUMMARY's or REVIEW's word. |
| 4 | The Active badge renders on the active row on both the desktop table and the `md:hidden` mobile card, sourced from `BRAND_ACCENT_ACTIVE_CLASS` (TOUR-06, D-04) | ✓ VERIFIED | `grep -c 'data-testid="tournament-active-badge"' TournamentTable.tsx` = 2 (desktop + mobile) this session; `grep -c 'BRAND_ACCENT_ACTIVE_CLASS'` = 3. `TournamentTable.test.tsx` asserts exactly one badge renders (scoped `within(table)`) and it is never nested inside the name button — both assertions present at lines 389/413/415, part of the 361/361 green frontend unit run this session. |
| 5 | The Stats "By Tournament" dropdown preselects the active tournament rather than the most recently created one, with today's fallback when none is flagged (STAT-15) | ✓ VERIFIED | `defaultTournamentSelection` exported in `StatsPage.tsx` (line 23), wired into the seed-once effect (`seededTournaments` guard, line 52, unchanged per `git diff` history). 7 unit tests in `StatsPage.test.tsx` re-run this session, all pass (part of the 361/361 total). **Live cross-tab/fresh-load behavior — the piece jsdom cannot exercise — was tested by the operator against the live dev environment and passed** (`92-UAT.md` test 1: fresh-load seeds from the flag, clearing the flag reverts to newest-created, and activating a different tournament from a second tab does NOT re-seed an already-open Stats page). This closes the prior report's open human-verification item for this truth. |
| 6 | The Stats "By Season" dropdown preselects the newest season, including a season whose tournament exists but has no imported stats (STAT-16) | ✓ VERIFIED | `TournamentRepository.findDistinctSeasons()` present (line 15) and is the sole source — `grep` confirms zero remaining `statRepository.findDistinctSeasons` calls in `StatsService.java` and the query is fully deleted from `PlayerMatchStatRepository.java`. Diagnosed against the live dev database with a full before/after pair (92-02-SUMMARY.md § Diagnosis). Regression IT `seasonWithTournamentButNoStats_appearsInSeasonList` (line 306) re-run this session, part of the 5/5 green `AggregateStatsControllerIT` run. **D-11's frontend rendering behavior (selectable, ordinary empty state, never greyed out) — untestable in jsdom — was tested by the operator against the live dev environment and passed** (`92-UAT.md` test 2). This closes the prior report's open human-verification item for this truth. |
| 7 | Nothing in the player match-breakdown overlay escapes the dialog to the right at 360px/390px; per-match data reads without horizontal scrolling (UX-14) | ✓ VERIFIED | Live-browser proof (D-16) already performed by the orchestrator against the fabricated `futbold_demo` seed at 360px and 390px, found and fixed two real defects (a `min-w-0` gap on one of `DialogContent`'s two grid children; the dialog title running under the close button), both fixed in commit `77a43a8`. Re-read `PlayerMatchBreakdownDialog.tsx` this session: `min-w-0` sits on both `<div className="space-y-4 min-w-0">` (line 70) and `<div className="hidden sm:block overflow-x-auto min-w-0">` (line 123), and `DialogTitle` carries `pr-8` (line 57) with an inline comment naming the reason. Screenshots `92-ux14-360.png` (159KB) and `92-ux14-390.png` (166KB) confirmed present in the phase directory. |
| 8 | Below `sm`, the overlay shows one card per match carrying every field the six-column table carries (UX-14, D-13) | ✓ VERIFIED | `data-testid="breakdown-cards"` container (`sm:hidden`) and `breakdown-opponent` span confirmed in `PlayerMatchBreakdownDialog.tsx`; card markup carries date, opponent, goals, assists, minutes, position chips. 6 structural tests in `PlayerMatchBreakdownDialog.test.tsx` re-run this session, all pass (part of the 361/361 total). |

**Score:** 8/8 truths verified (0 present-but-behavior-unverified, 0 human-verification items
outstanding). All 3 items the prior report deferred to end-of-phase UAT have since been tested by
the operator against the live dev environment and passed (`92-UAT.md`), so this re-verification
finds no open human-verification items and the status advances from `human_needed` to `passed`.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../V15__add_is_active_to_tournaments.sql` | `is_active` column, no backfill, partial unique index | ✓ VERIFIED | Re-read this session: `NOT NULL DEFAULT false`, no `UPDATE`, `CREATE UNIQUE INDEX tournaments_is_active_unique ... WHERE is_active`. |
| `TournamentService.java` (`activate`/`deactivate`) | Transactional clear-then-set, DB-level invariant, 409 on conflict | ✓ VERIFIED | Both methods present; `activate()` uses `saveAndFlush` for both the cleared row and the target (CR-01 fix confirmed on disk this session). |
| `TournamentController.java` (2 PATCH verbs) | `/activate`, `/deactivate` | ✓ VERIFIED | Both mappings present at lines 47/52. |
| `TournamentDto.TournamentResponse.isActive` | Boxed `Boolean`, JSON key `isActive` | ✓ VERIFIED | Confirmed as record component (line 23). |
| `frontend/.../TournamentRowActions.tsx` | Star/StarOff neutral toggle | ✓ VERIFIED | Both branches share `text-muted-foreground hover:text-foreground` (lines 40, 51, 63); Delete alone carries `text-destructive` (line 76). Visual neutrality now also confirmed by the operator live (`92-UAT.md` test 3), closing the prior report's remaining human-check for this artifact. |
| `frontend/.../TournamentTable.tsx` | Active badge, desktop + mobile | ✓ VERIFIED | 2 badge render sites, `BRAND_ACCENT_ACTIVE_CLASS` import confirmed. |
| `TournamentRepository.findDistinctSeasons()` | Tournament-sourced season list | ✓ VERIFIED | Present at line 15 with `IS NOT NULL` filter preserved, `ORDER BY ... DESC`. |
| `PlayerMatchStatRepository` (old season query) | Deleted, no union | ✓ VERIFIED | `grep -c 'findDistinctSeasons'` = 0 in this file. |
| `frontend/.../StatsPage.tsx` (`defaultTournamentSelection`) | Exported pure seeding helper | ✓ VERIFIED | Present at line 23, wired into the seed-once effect. |
| `frontend/.../PlayerMatchBreakdownDialog.tsx` | Width override deleted, `min-w-0` clip, card stack | ✓ VERIFIED | `sm:max-w-3xl` is the sole `DialogContent` className (line 53); `min-w-0` present on both grid children; `sm:hidden` card stack present; `<table>` element itself untouched. |
| `92-ux14-360.png`, `92-ux14-390.png` | D-16 live-browser proof | ✓ VERIFIED | Both exist in the phase directory (159KB/166KB, confirmed this session with `ls -la`). |
| `92-UAT.md` | End-of-phase UAT record for the 3 deferred human-verification items | ✓ VERIFIED | New artifact since the prior report — `status: complete`, 3/3 tests passed, 0 gaps, 0 issues. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| V15 partial unique index | `TournamentService.activate` | DB constraint backstops the service | ✓ WIRED | `secondActiveRowIsRejectedByTheDatabase` re-run this session, proves the index alone rejects a second row, independent of the service. |
| `TournamentResponse.isActive` | frontend `Tournament.isActive` | JSON key `isActive` | ✓ WIRED | IT asserts the raw `Map` body contains the key `isActive` (not `active`). |
| `Tournament.isActive` | `defaultTournamentSelection` | `StatsPage.tsx` seed effect | ✓ WIRED | 7 unit tests exercise the helper directly against fixtures carrying `isActive`; live cross-tab behavior confirmed by UAT test 1. |
| `queryKeys.tournaments.all` invalidation | `StatsPage`'s tournament query | shared query key, NOT re-seeding | ✓ WIRED (by design) | `seededTournaments` ref guard confirmed unchanged this session. D-08's "no re-seed on activate-elsewhere" behavior is now confirmed live by UAT test 1, not just by static analysis. |
| `TournamentRepository.findDistinctSeasons` | `StatsService.getDistinctSeasons` | direct field delegation | ✓ WIRED | `grep` confirms `tournamentRepository.findDistinctSeasons` call (line 286), zero remaining `statRepository.findDistinctSeasons` reference. |
| `DialogContent` (`display:grid`) | both grid-item children | `min-w-0` on each | ✓ WIRED | Confirmed both children carry `min-w-0` this session (post `77a43a8` fix). |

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
| Backend unit + integration tests | `cd backend && mvn -B verify` | `Tests run: 67, Failures: 0, Errors: 0, Skipped: 0`; 7 IT classes (`MatchControllerIT`, `PlayerControllerIT`, `PlayerViewControllerIT`, `PlayerViewDeactivatedResolutionIT`, `AggregateStatsControllerIT`, `TournamentControllerIT`, `V13BackfillMigrationIT`); `TournamentControllerIT` 19/19, `AggregateStatsControllerIT` 5/5; 0 `@Disabled` | ✓ PASS |
| Frontend lint | `npm run lint` | exit 0, zero warnings | ✓ PASS |
| Frontend unit tests | `npm run test -- --no-file-parallelism` | 40 files / 361 tests, 0 failures | ✓ PASS |
| Frontend build (type-check) | `npm run build` | exit 0, `tsc -b && vite build` succeeds, 2,375 modules | ✓ PASS |

All four gates were re-run live in **this** verification session (not taken on the SUMMARYs' or the
prior VERIFICATION.md's word) and are green as of 2026-09-11T03:07Z. Note: the backend gate initially
failed with a `testcontainers/ryuk` container-launch error on the first attempt — this was diagnosed
as a wedged Docker daemon (`docker ps` returning `500 Internal Server Error`), not a code or test
defect, per this project's own documented "Docker wedge masked by SKIP banner" pattern. Docker
Desktop was restarted (`killall` + `open -a Docker`), confirmed responsive (`docker ps` returned a
clean empty table), and `mvn -B verify` was re-run to a clean pass. This did not touch the two dev
servers (`:8080`/`:5173`) the user asked to be left alone — those are JVM/Node processes, independent
of the Docker daemon, and Testcontainers-backed ITs use their own ephemeral containers rather than
those servers' database connection.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| TOUR-06 | 92-01 | Manager can mark exactly one tournament active, change which one | ✓ SATISFIED | Truths 1–4 above; REQUIREMENTS.md marks Complete. |
| STAT-15 | 92-03 | By Tournament dropdown preselects the active tournament | ✓ SATISFIED | Truth 5 above; live cross-tab/fresh-load behavior confirmed by UAT test 1. |
| STAT-16 | 92-02 | By Season dropdown includes a statless season | ✓ SATISFIED | Truth 6 above; D-11's rendering behavior confirmed by UAT test 2. |
| UX-14 | 92-04 | Mobile breakdown overlay readable at 360/390px | ✓ SATISFIED | Truths 7–8 above; D-16 live-browser proof performed and re-checked this session. |

No orphaned requirements — `.planning/REQUIREMENTS.md`'s traceability table maps all four IDs to
Phase 92 (all rows read `Complete`) and each plan's frontmatter `requirements:` field matches exactly
one ID (TOUR-06, STAT-16, STAT-15, UX-14 respectively).

### Anti-Patterns Found

None. Scanned all nine backend/frontend implementation files modified by this phase's plans for
`TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER`/empty-implementation patterns — zero matches. No
debt markers.

### Code-Review Findings — Re-Verified On Disk (not taken on the review's or SUMMARY's word)

| ID | Severity | Claimed resolution | Independently confirmed (this session) |
|----|----------|--------------------|--------------------------|
| CR-01 | Critical | `activate()`'s target write moved from `save()` to `saveAndFlush()` inside the try block; frontend mutations gained `onError` | ✓ Confirmed by direct source read of `TournamentService.java` (both the previously-active clear and the target set use `saveAndFlush`) and `TournamentPage.tsx` (`handleActivate`/`handleDeactivate` both pass `onError` alerts). Commit `60df901` present in `git log`. |
| WR-01 | Warning | `PlayerViewController.getSeasons()` is a second, untested caller of the swapped season source; recorded as a named residual, filed as a todo | ✓ Confirmed: `.planning/todos/pending/2026-09-10-player-view-season-list-untested-after-source-swap.md` exists and is cross-referenced from both `92-REVIEW.md` and `92-02-SUMMARY.md` (both greps returned matches this session). Accepted per CLAUDE.md calibration (one dev/manager project, `PlayerViewControllerIT` stays green, the underlying behavior change is semantically consistent with D-10) — not a blocker. |
| WR-02 | Warning | No table-wide mutation lockout was added; the `onError` addition (same commit as CR-01) is the applied fix | ⚠ Still a named residual, unchanged since the prior report: `pendingActiveId` in `TournamentTable.tsx`/`TournamentRowActions.tsx` still disables only the clicked row, not the whole table, while a mutation is pending. The more load-bearing half (the race is now visibly surfaced via `onError` rather than silently swallowed) is applied. Judged acceptable under CLAUDE.md's calibration rules for a single-manager, low-severity race — not a blocker. |
| IN-01, IN-02 | Info | Not actioned | ✓ Consistent with calibration rules; no action expected. |

## Human Verification Required

None. All 3 items the prior verification deferred to end-of-phase UAT have been tested by the
operator against the live dev environment and passed — see `92-UAT.md` (status: complete, 3/3
passed, 0 gaps, 0 issues, updated 2026-09-11T02:50:10Z):

1. STAT-15 live cross-tab/fresh-load seeding (D-06, D-08) — pass.
2. STAT-16 statless season renders ordinary, never greyed out (D-11) — pass.
3. TOUR-06 Star/StarOff visual neutrality — pass.

## Gaps Summary

No gaps. All four requirements' mechanisms are implemented, tested, and re-verified live in this
session — all four mandatory gates pass (backend `mvn -B verify` 67/67 across 7 IT classes; frontend
lint/361-tests/build), the CR-01 critical finding remains genuinely fixed on disk, the D-16 mobile-
overlay proof remains real (screenshots present, layout re-confirmed by source read), and the three
items previously requiring human judgment have since been tested and passed. Two narrow items remain
as named residuals, carried forward unchanged from the prior verification — neither blocks the phase
goal:

- **WR-01** (PlayerViewController's `getSeasons()` rides the same source swap, untested) — accepted
  per calibration, filed as a todo for future pickup.
- **WR-02** (no UI-side lockout of a second concurrent activate click on a different row) — the
  underlying failure mode is now visible (409 + alert) rather than silent, so the residual risk is
  cosmetic (an occasional needs-a-retry click), not data corruption or silent failure.

The phase's goal — the Stats page opening on the correct data by default, driven by a
manager-flagged active tournament, with a fully readable mobile match-breakdown overlay — is
achieved and verified against the current state of the codebase, with all previously-open
human-verification items now closed by UAT. Ready to proceed.

---

*Verified: 2026-09-11T03:07:24Z*
*Verifier: Claude (gsd-verifier)*

---

## Fingerprint refresh — v5.0 milestone close (2026-09-14)

`covered_digest` was re-stamped at the v5.0 close. The verdict below is **unchanged** — this
records why the old fingerprint no longer matched.

Five covered source files changed after this phase's verification:
`TournamentRepository.java`, `TournamentService.java`, `StatsPage.tsx`, `TournamentPage.tsx`,
`TournamentTable.tsx`. Every one of those changes is attributable to a LATER phase in this same
milestone, each independently verified: `4f7b096` / `1ed44c4` / `488b2be` (Phase 93) and
`e6d6d7e` (Phase 94-04). No change originated outside the milestone, and none reopened a
Phase 92 behavior.

Evidence re-run before re-stamping, not assumed: backend `mvn -B test` 59/59 green; frontend
`vitest run --no-file-parallelism` 42 files / 439 tests green; `npm run lint` clean;
`npm run build` ok.
