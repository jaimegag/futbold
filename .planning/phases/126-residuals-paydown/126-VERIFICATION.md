---
phase: 126-residuals-paydown
verified: 2026-10-24T01:40:16Z
status: passed
score: 5/5 roadmap success criteria verified; 34/34 plan truths verified (1 backstop truth by observed behavior in UAT)
covered_files:
  - ".planning/milestones/v5.10-phases/120-import-guard-for-non-9v9-tournaments/120-01-SUMMARY.md"
  - ".planning/milestones/v5.9-phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-01-SUMMARY.md"
  - ".planning/milestones/v5.9-phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-02-SUMMARY.md"
  - ".planning/milestones/v5.9-phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-03-SUMMARY.md"
  - ".planning/phases/126-residuals-paydown/126-01-PLAN.md"
  - ".planning/phases/126-residuals-paydown/126-01-SUMMARY.md"
  - ".planning/phases/126-residuals-paydown/126-02-PLAN.md"
  - ".planning/phases/126-residuals-paydown/126-02-SUMMARY.md"
  - ".planning/phases/126-residuals-paydown/126-03-PLAN.md"
  - ".planning/phases/126-residuals-paydown/126-03-SUMMARY.md"
  - ".planning/phases/126-residuals-paydown/126-04-PLAN.md"
  - ".planning/phases/126-residuals-paydown/126-04-SUMMARY.md"
  - ".planning/phases/126-residuals-paydown/126-05-PLAN.md"
  - ".planning/phases/126-residuals-paydown/126-05-SUMMARY.md"
  - "backend/src/main/java/com/futbold/csvimport/CsvImportService.java"
  - "backend/src/main/java/com/futbold/match/MatchRepository.java"
  - "backend/src/main/java/com/futbold/match/MatchService.java"
  - "backend/src/main/java/com/futbold/tournament/TournamentDto.java"
  - "backend/src/main/java/com/futbold/tournament/TournamentService.java"
  - "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java"
  - "backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java"
  - "docs/POSITION-MAPPING.md"
  - "frontend/src/features/cards/CardsPage.test.tsx"
  - "frontend/src/features/import/ImportDialog.test.tsx"
  - "frontend/src/features/match/MatchesPage.test.tsx"
  - "frontend/src/features/player-detail/PlayerDetailPage.test.tsx"
  - "frontend/src/features/player-detail/PlayerTradingCard.test.tsx"
  - "frontend/src/features/player-detail/PlayerTradingCard.tsx"
  - "frontend/src/features/roster/GetLinkDialog.test.tsx"
  - "frontend/src/features/stats/StatsPage.test.tsx"
  - "frontend/src/features/tournament/TournamentDetailPage.test.tsx"
  - "frontend/src/features/tournament/TournamentForm.test.tsx"
  - "frontend/src/features/tournament/TournamentForm.tsx"
  - "frontend/src/features/tournament/TournamentPage.test.tsx"
  - "frontend/src/features/tournament/TournamentTable.test.tsx"
  - "frontend/src/lib/statsFilterOptions.test.ts"
  - "frontend/src/types/tournament.ts"
covered_digest: "v3:sha256:e9dcbb0b06e2f08a2d02c6be8d566d67509175064f7b33ffade490fdad097a6c"
covered_files_note: "REQUIREMENTS.md, ROADMAP.md and STATE.md deliberately excluded per CLAUDE.md § Verification fingerprints; requirement evidence is in the report body. Phase review/UAT/security/validation docs are evidence, not covered inputs. Same 37-file covered set as the prior report (commit 2f7c222d); every file still exists, none renamed. Phase 128's useMatchMutations.ts, useImportMutations.ts and TournamentTable.tsx are cited as evidence but are not covered inputs, because no Phase 126 must-have rests on them."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: "5/5 roadmap success criteria; 34/34 plan truths"
  trigger: "Prior report (commit 2f7c222d) read stale after Phase 128 commit 6903e25c (128 IN-05) added a test to frontend/src/features/tournament/TournamentTable.test.tsx, the only covered file changed in 2f7c222d..HEAD"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  intended_later_changes:
    - "128 / IN-05 (6903e25c): TournamentTable.test.tsx gained one test for the antisymmetric start-date sort with a name tiebreak (+55 lines, nothing removed). Phase 126's only stake in that file, the hasMatches: false fixture field (:16), is unchanged"
    - "Carried from the prior refresh: 128 D-128-10 (lock note period), D-128-09 (comparator comment), D-128-01 (tournaments.all invalidations closing 126 WR-01), 127 fixture follow-through"
---

# Phase 126: Residuals Paydown Verification Report

**Phase Goal:** The v5.9 and v5.10 named residuals this milestone took on are closed rather than carried forward, each with the smallest change that closes it and no new guard.
**Verified:** 2026-10-24T01:40:16Z at HEAD `e697ecc9`
**Status:** passed
**Re-verification:** Yes. The prior report (passed, commit `2f7c222d`) went stale because Phase 128's review-fix commit `6903e25c` changed one covered file. All failed-item scrutiny is moot (the prior report had no gaps), so every passed must-have got a regression check against the current code, and the behavior-bearing ones were re-run.

## What changed since the prior report

`git diff --stat 2f7c222d HEAD` over all 37 covered files:

| File | Change | Source | Effect on Phase 126 evidence |
|------|--------|--------|------------------------------|
| `frontend/src/features/tournament/TournamentTable.test.tsx` | +55 lines: one new test, "orders tied start dates by name ascending, with missing dates last, in both directions" (:85) | 128 IN-05 | None. Phase 126 touched this file only to add `hasMatches: false` to the `makeTournament` fixture (126-04 Task 3). That field is still at :16. No existing assertion changed. 14/14 pass in my run. |

Outside the covered set, `2f7c222d..HEAD` also changed:

- `TournamentTable.tsx` (128 IN-05): a `startDateSortingFn` comparator, and the accessor now maps a missing date to `null`. It does not read `hasMatches` or call any API. 126-04's "TournamentTable byte-identical to `5d502f77`" check was a phase-time diff assertion meaning "Phase 126 added no surface here". A later phase's sort fix does not reopen it, and the prohibition behind it ("MUST NOT add a client query") still holds, because a comparator is not a query.
- `useMatchMutations.ts` (128 WR-01): `stats.match` invalidations added to `useUpdateSquad` and `useBulkReplaceEvents`. The `tournaments.all` invalidations that close 126 WR-01 are still at :21 and :81, and in `useImportMutations.ts` at :38.
- `roster/PlayerTable.tsx` and `roster/columns.tsx` (128 IN-03): not part of any Phase 126 must-have.
- The backend, `docs/`, `.github/` and `scripts/` are unchanged (`git diff --quiet 2f7c222d HEAD -- backend` exits 0).

None of these changes reopens a residual Phase 126 closed.

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A 9v9 CSV attached to a 7v7 tournament's match is refused with a message pointing at a 9v9 tournament's match (IMPT-21). A confirm-level test proves NULL squad size is 7 by adding `null` to an existing parameterized case (TEST-27) | ✓ VERIFIED | `CsvImportService.java:315` " — import it into a 9v9 tournament's match instead."; `@NullSource` on the existing parameterized attach-mode test (`CsvImportServiceTest.java:502`). Backend unchanged since the prior report. My re-run at HEAD: surefire `CsvImportServiceTest` 63 tests, 0 failures, 0 errors. |
| 2 | On the trading card, a rounded-pct tie is broken by raw minutes before pitch order (CARD-27) | ✓ VERIFIED | `PlayerTradingCard.tsx:235` `sort((a, b) => b.pct - a.pct \|\| b.minutes - a.minutes)`, unchanged. My re-run: `PlayerTradingCard.test.tsx` 31/31, including the CB 331 vs ST 334 case. The red check is carried from the original run, since the comparator and its test are unchanged. |
| 3 | No matches: squad size is editable. With a match: the Edit form shows it read-only with the note, and the backend refuses a changed size with 409 (MATCH-16). Confirmed in a real browser | ✓ VERIFIED | Backend: `MatchRepository.existsByTournamentId` (:23) used at `TournamentService.java:93` (409 with `SQUAD_SIZE_FIXED_MESSAGE`, :30, :94) and :476 (`hasMatches` in `toResponse`). My re-run: failsafe `TournamentControllerIT` 32 tests, 0 failures, 0 errors. Frontend: `squadSizeLocked = editingTournament?.hasMatches === true` (`TournamentForm.tsx:56`), driven by `hasMatches: boolean` (`types/tournament.ts:11`). My re-run: `TournamentForm.test.tsx` 7/7, `TournamentPage.test.tsx` 6/6. Real browser: 126-UAT.md test 1 passed, and the lock behavior it observed is unchanged. |
| 4 | A committed test covers a Get Link Regenerate that fails in the same session (TEST-28) | ✓ VERIFIED | R7 in `GetLinkDialog.test.tsx`, unchanged since the prior report. My re-run: the file passes within the 7-file run below. |
| 5 | The mapping doc's two 11v11 sentences are reworded and the 1-3-2-3 LB/RB carve-out is written (DOC-29). The four archived SUMMARYs use `requirements-completed` (DOC-30) | ✓ VERIFIED | `docs/POSITION-MAPPING.md` unchanged since the prior report (anchors :77, :98, :139, :146, :164-165 as recorded there). `summary-extract --fields requirements_completed` re-run at HEAD: 120-01 [IMPT-19, IMPT-20], 118-01 [TOOL-03, TOOL-04], 118-02 [DOC-25], 118-03 [DOC-25]. `grep -rln '^requirements-addressed:' .planning/` finds nothing (exit 1). |

**Score:** 5/5 roadmap criteria. Plan truths: 34/34. 0 present-but-behavior-unverified.

**"No new guard" (goal clause):** `git diff --stat 2f7c222d HEAD -- backend docs .github scripts` is empty. The prior reports established the same back to the phase base `8db7dce3`. ✓
**"Smallest change" (goal clause):** No migration, no endpoint and no new client query from Phase 126. ✓

### Plan must-have truths (summary)

| Plan | Truths | Result |
|------|--------|--------|
| 126-01 (MATCH-16 backend) | 9 | 9 VERIFIED. TournamentControllerIT 32/32 (my re-run). The backstop list-ordering truth: `findAllByOrderByCreatedAtDesc()` mapped through `toResponse` is unchanged, and the operator observed newest-first in UAT test 4. Direct observation qualifies a backstop truth. |
| 126-02 (IMPT-21, TEST-27) | 7 | 7 VERIFIED (CsvImportServiceTest 63/0, my re-run; the files are unchanged) |
| 126-03 (CARD-27, TEST-28) | 6 | 6 VERIFIED (PlayerTradingCard 31/31, GetLinkDialog green, my re-run) |
| 126-04 (MATCH-16 frontend) | 7 | 7 VERIFIED. The fixture-field truth still holds in all eleven fixtures, including `TournamentTable.test.tsx:16`, the file that triggered this refresh. The note-text truth's trailing period remains the intended D-128-10 change recorded by the prior refresh. The browser truth is closed by UAT test 1. |
| 126-05 (DOC-29, DOC-30) | 7 | 7 VERIFIED (summary-extract re-run; the doc is unchanged) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../match/MatchRepository.java` | `existsByTournamentId` | ✓ VERIFIED | :23; used at TournamentService :93, :476 |
| `backend/.../tournament/TournamentDto.java` | `Boolean hasMatches` | ✓ VERIFIED | unchanged |
| `backend/.../tournament/TournamentService.java` | hasMatches; 409 before setters | ✓ VERIFIED | :30, :93-94, :476 |
| `backend/.../match/MatchService.java` | read-time 9v9 formation gate unchanged | ✓ VERIFIED | unchanged |
| `backend/.../tournament/TournamentControllerIT.java` | hasMatches, 409 and same-size tests | ✓ VERIFIED | 32/32 |
| `backend/.../csvimport/CsvImportService.java` | per-mode refusal tail | ✓ VERIFIED | :315 |
| `backend/.../csvimport/CsvImportServiceTest.java` | NullSource row | ✓ VERIFIED | :502; 63/63 |
| `frontend/.../PlayerTradingCard.tsx` (+ test) | minutes tie-break | ✓ VERIFIED | :235; 31/31 |
| `frontend/.../GetLinkDialog.test.tsx` | R7 | ✓ VERIFIED | green |
| `frontend/src/types/tournament.ts` | `hasMatches: boolean` | ✓ VERIFIED | :11 |
| `frontend/.../TournamentForm.tsx` (+ test) | disabled Select + note | ✓ VERIFIED | :56; 7/7 |
| `frontend/.../TournamentTable.test.tsx` | `hasMatches` fixture field | ✓ VERIFIED | :16; 14/14 |
| `docs/POSITION-MAPPING.md` | 11v11 rewording, carve-out | ✓ VERIFIED | unchanged |
| Four archived SUMMARYs | `requirements-completed` | ✓ VERIFIED | summary-extract reads all four |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| TournamentService | MatchRepository | `existsByTournamentId` | ✓ WIRED | toResponse (:476) and the update check (:93) |
| TournamentDto JSON | `types/tournament.ts` | `hasMatches` | ✓ WIRED | The IT pins the raw key |
| CsvImportService.confirm | reject9v9ColumnsInA7v7Tournament | `existing != null` | ✓ WIRED | unchanged |
| PlayerTradingCard | selectCardBadges | sorted copy | ✓ WIRED | :235 |
| TournamentPage | TournamentForm | `editingTournament` from tournaments.all | ✓ WIRED | TournamentPage.test.tsx 6/6 |
| Match/import mutations | tournaments.all | `invalidateQueries` | ✓ WIRED (added by 128) | `useMatchMutations.ts:21,81`, `useImportMutations.ts:38`; tests 8/8 and 1/1 |
| 118/120 SUMMARYs | summary-extract | `requirements-completed` | ✓ WIRED | Re-run output above |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| TournamentForm `squadSizeLocked` | `editingTournament.hasMatches` | `GET /api/tournaments` → `toResponse` → `existsByTournamentId` | Yes. The IT proves false→true after a match insert, and the cache is invalidated on match create, delete and import | ✓ FLOWING |

### Behavioral Spot-Checks (run by this verifier at HEAD `e697ecc9`)

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| IMPT-21 / TEST-27 + MATCH-16 backend | `mvn -B -q verify -Dtest=CsvImportServiceTest -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=TournamentControllerIT` (`docker info` ok) | exit 0; surefire 63/0/0; failsafe 32/0/0 (report files timestamped 21:39 local this run) | ✓ PASS |
| CARD-27 / TEST-28 / MATCH-16 form + the triggering file + 128 invalidations | `npx vitest run --no-file-parallelism` on TournamentTable, TournamentForm, TournamentPage, PlayerTradingCard, GetLinkDialog, useMatchMutations, useImportMutations tests | 7 files, 99/99 | ✓ PASS |
| DOC-30 | `gsd-tools query summary-extract <f> --fields requirements_completed` ×4 | all four non-empty, with the correct IDs | ✓ PASS |
| Full gates (orchestrator, at HEAD) | frontend lint, build, 673 vitest tests with `--no-file-parallelism`; backend `mvn -B verify` | green | ✓ accepted |

### Probe Execution

Step 7c is not applicable. No plan or summary declares a probe, and this is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| IMPT-21 | 126-02 | Attach-mode 7v7 refusal points at a 9v9 tournament's match | ✓ SATISFIED | SC1 |
| TEST-27 | 126-02 | NULL squad size proven as 7 via the existing parameterized case | ✓ SATISFIED | SC1 |
| CARD-27 | 126-03 | Rounded-pct tie broken by raw minutes before pitch order | ✓ SATISFIED | SC2 |
| MATCH-16 | 126-01, 126-04 | Squad size locked once matches exist; note; 409 | ✓ SATISFIED | SC3. The note ends with a period (D-128-10, intended). |
| TEST-28 | 126-03 | Committed test for a same-session failed Regenerate | ✓ SATISFIED | SC4 |
| DOC-29 | 126-05 | 11v11 sentences reworded; 1-3-2-3 carve-out | ✓ SATISFIED | SC5 |
| DOC-30 | 126-05 | Four SUMMARYs use `requirements-completed` | ✓ SATISFIED | SC5 |

All 7 IDs are claimed by a plan's `requirements:` field, and REQUIREMENTS.md maps exactly these 7 to Phase 126, with no orphans (traceability unchanged since the prior report).

### Prohibitions

The prior report's 18-item disposition still holds:

- The wired-test items stay ✓ verified. Their tests were re-run green above.
- The four judgment-tier items and the eight diff-evidenced test-tier items were accepted by the operator in 126-UAT.md test 5. The only post-report change, 128 IN-05, adds a sort comparator and a test. It adds no guard, CI step, migration, client query, API call or endpoint, so none of those prohibitions is touched. No prohibition is left flagged.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `TournamentTable.test.tsx` (the one changed covered file) | – | TBD/FIXME/XXX | none | – |
| All 126 review findings (WR-01, IN-01..IN-04) | – | – | resolved | All `fixed` in 126-REVIEW-DISPOSITION.md (`open: 0`) |

### Advisory (New Scope, Unevidenced)

None.

### Human Verification Required

None. 126-UAT.md (`status: complete`, 5/5 pass) still covers the browser behavior, and nothing user-visible on the Phase 126 surface changed since then. The start-date sort change is Phase 128 scope, not Phase 126.

### Gaps Summary

No gaps. The staleness came from one file: Phase 128 commit `6903e25c` added a test to `TournamentTable.test.tsx`. Phase 126's only stake in that file, the `hasMatches` fixture field, is intact, and the suite passes. Every one of the seven residuals still has its fix in place and wired at HEAD. The targeted backend and frontend tests pass in this verifier's own runs. Report fingerprint regenerated over the same 37-file covered set.

---

_Verified: 2026-10-24T01:40:16Z_
_Verifier: Claude (gsd-verifier)_
