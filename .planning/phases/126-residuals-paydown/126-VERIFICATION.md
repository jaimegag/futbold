---
phase: 126-residuals-paydown
verified: 2026-10-23T14:38:00Z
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
covered_digest: "v3:sha256:ce928c76d499948d557e4857a73decd70b67b629a3704285a5bef946284000b8"
covered_files_note: "REQUIREMENTS.md, ROADMAP.md and STATE.md deliberately excluded per CLAUDE.md § Verification fingerprints; requirement evidence is in the report body. Phase review/UAT/security/validation docs are evidence, not covered inputs. Same covered set as the prior report; no covered file was renamed or deleted. Phase 128's useMatchMutations.ts / useImportMutations.ts are cited as evidence for the WR-01 resolution but are not covered inputs, because no Phase 126 must-have rests on them."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: "5/5 roadmap success criteria; 34/34 plan truths"
  trigger: "Prior report (commit 864073d1) read stale after Phases 127 and 128 edited six covered files: TournamentService.java, CardsPage.test.tsx, PlayerTradingCard.tsx, GetLinkDialog.test.tsx, TournamentForm.test.tsx, TournamentForm.tsx"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  intended_later_changes:
    - "128 / D-128-10 (126 IN-03): lock note in TournamentForm.tsx gained a trailing period so it is byte-identical to TournamentService.SQUAD_SIZE_FIXED_MESSAGE; keep-in-sync comments added at both sites; TournamentForm.test.tsx LOCK_NOTE updated to the period form"
    - "128 / D-128-09 (126 IN-02): comment-only addition at PlayerTradingCard.tsx:233-234; comparator unchanged"
    - "128 / D-128-01 (126 WR-01): useCreateMatch, useDeleteMatch and useConfirmImport now invalidate queryKeys.tournaments.all, with tests; this closes the stale-lock window the prior report carried as advisory"
    - "127: lastSeasonPositionMinutes: [] added to Player fixtures in CardsPage.test.tsx and GetLinkDialog.test.tsx (type follow-through, no assertion change)"
---

# Phase 126: Residuals Paydown Verification Report

**Phase Goal:** The v5.9 and v5.10 named residuals this milestone took on are closed rather than carried forward, each with the smallest change that closes it and no new guard.
**Verified:** 2026-10-23T14:38:00Z at HEAD `d5e065c4`
**Status:** passed
**Re-verification:** Yes. The prior report (passed, commit `864073d1`) went stale because Phases 127 and 128 edited six covered files. Every must-have was re-derived from the current code.

## What changed since the prior report

`git diff 864073d1 HEAD` over the covered files:

| File | Change | Source | Effect on Phase 126 evidence |
|------|--------|--------|------------------------------|
| `TournamentService.java` | +1 comment line at :29 ("Keep byte-identical to the lock note ... (D-128-10)") | 128, 126 IN-03 | None. The constant (:30-31), the 409 check (:90-95) and `hasMatches` (:476) are unchanged. Line numbers moved by +1. |
| `TournamentForm.tsx` | Lock note now ends with a period, plus a JSX keep-in-sync comment (:243-244) | 128, 126 IN-03 | Intended. The note text now matches the backend 409 body exactly. MATCH-16 quotes the note inside a sentence without a final period, and the wording itself is unchanged, so the lock is still met. The lock behavior (`squadSizeLocked` :56, disabled `SelectTrigger` :231) is unchanged, so UAT test 1 still covers it. |
| `TournamentForm.test.tsx` | `LOCK_NOTE` now has the period; the 409 root-error test uses `LOCK_NOTE` | 128, 126 IN-03 | Assertions now pin the period form. 7/7 pass. |
| `PlayerTradingCard.tsx` | +2 comment lines (:233-234) | 128, 126 IN-02 | None. The comparator at :235 is unchanged. |
| `CardsPage.test.tsx`, `GetLinkDialog.test.tsx` | `lastSeasonPositionMinutes: []` added to fixtures | 127 | Type follow-through only. R7 is unchanged. |

Outside the covered set, Phase 128 added `tournaments.all` invalidations to `useMatchMutations.ts` (create, delete) and `useImportMutations.ts` (confirm), with tests in `useMatchMutations.test.ts` and `useImportMutations.test.ts`. This closes 126 WR-01, which the prior report carried as advisory. `126-REVIEW-DISPOSITION.md` now reads `open: 0`, with all five findings `fixed`.

None of these changes reopens a residual Phase 126 closed.

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A 9v9 CSV attached to a 7v7 tournament's match is refused with a message pointing at a 9v9 tournament's match (IMPT-21). A confirm-level test proves NULL squad size is 7 by adding `null` to an existing parameterized case (TEST-27) | ✓ VERIFIED | `CsvImportService.java:315` carries " — import it into a 9v9 tournament's match instead." The create-mode tail at :317 is unchanged. The refusal is wired at :353 via `existing != null`. `@NullSource` is on the existing `confirm_attachMode_translatesByTheAttachedMatchTournament(Integer)` (`CsvImportServiceTest.java:501-504`). The file was not changed since the prior report. My re-run: surefire `CsvImportServiceTest` 63 tests, 0 failures, 0 errors. |
| 2 | On the trading card, a rounded-pct tie is broken by raw minutes before pitch order (CARD-27) | ✓ VERIFIED | `PlayerTradingCard.tsx:235` `sort((a, b) => b.pct - a.pct \|\| b.minutes - a.minutes)`, unchanged. Only comments were added above it (IN-02). The CB 331 vs ST 334 case is at `PlayerTradingCard.test.tsx:1014`. My re-run: 31/31. The red check is carried from the original run, since the test file and comparator are unchanged. |
| 3 | No matches: squad size is editable. With a match: the Edit form shows it read-only with the note, and the backend refuses a changed size with 409 (MATCH-16). Confirmed in a real browser | ✓ VERIFIED | Backend: `MatchRepository.existsByTournamentId` (:23) is used at `TournamentService.java:93` (the 409, called at :74 before any setter; `int stored` unboxes, so the comparison is numeric) and at :476 (`hasMatches` in `toResponse`). My re-run: failsafe `TournamentControllerIT` 32 tests, 0 failures, 0 errors. The IT pins the 409 body with the period (:154). Frontend: `squadSizeLocked = editingTournament?.hasMatches === true` (:56), `SelectTrigger disabled` (:231), and the note (:244) is now byte-identical to the backend message. My re-run: TournamentForm.test.tsx 7/7. Real browser: 126-UAT.md test 1 pass. The lock behavior it observed is unchanged; only a trailing period was added to the note. |
| 4 | A committed test covers a Get Link Regenerate that fails in the same session (TEST-28) | ✓ VERIFIED | `GetLinkDialog.test.tsx:1135` R7 is unchanged. 127 only extended fixtures. My re-run: 32/32. |
| 5 | The mapping doc's two 11v11 sentences are reworded and the 1-3-2-3 LB/RB carve-out is written (DOC-29). The four archived SUMMARYs use `requirements-completed` (DOC-30) | ✓ VERIFIED | `docs/POSITION-MAPPING.md` was not changed since the prior report: :98 ("This page lists no 11v11 mappings yet"), :164-165 (11v11 refusal scope), :77 (1-3-2-3 carve-out), :139 (attach-mode quote), :146 (the Fix bullet's "only while the tournament has no matches"). `summary-extract --fields requirements_completed` re-run at HEAD gives [IMPT-19, IMPT-20], [TOOL-03, TOOL-04], [DOC-25], [DOC-25]. `grep -rln '^requirements-addressed:' .planning/` finds nothing. The doc-link gate ran in a clean worktree of HEAD: 6 passed, 0 failed (orchestrator run this session). |

**Score:** 5/5 roadmap criteria. Plan truths: 34/34. 0 present-but-behavior-unverified.

**"No new guard" (goal clause):** `git diff --stat 864073d1 HEAD -- .github scripts backend/pom.xml backend/src/main/resources/db docs` is empty, and the prior report established the same back to the phase base `8db7dce3`. ✓
**"Smallest change" (goal clause):** No migration (V18 is still the latest), no endpoint, no new client query from Phase 126. ✓

### Plan must-have truths (summary)

| Plan | Truths | Result |
|------|--------|--------|
| 126-01 (MATCH-16 backend) | 9 | 9 VERIFIED. 8 are proven by TournamentControllerIT (32/32, my re-run). The backstop list-ordering truth: `findAll` is still `findAllByOrderByCreatedAtDesc()` (`TournamentService.java:34`), mapped through `toResponse`, and the operator observed newest-first in UAT test 4. Direct observation qualifies a backstop truth, and the code path is unchanged. |
| 126-02 (IMPT-21, TEST-27) | 7 | 7 VERIFIED (CsvImportServiceTest 63/0, my re-run; the files are unchanged) |
| 126-03 (CARD-27, TEST-28) | 6 | 6 VERIFIED (vitest, my re-run). `cardBadges.ts` and `GetLinkDialog.tsx` were not touched by 127 or 128 in a way that affects these truths (neither is in the 864073d1..HEAD diff) |
| 126-04 (MATCH-16 frontend) | 7 | 7 VERIFIED. The note-text truth said the note reads exactly "...delete the matches to change it" with no period. D-128-10 intentionally added a period to match the backend message, so I record this as an intended later change, not a regression. The D-126-07 browser truth is closed by UAT test 1. This plan's FLAGGED 60s staleness edge is now closed by Phase 128 (WR-01). |
| 126-05 (DOC-29, DOC-30) | 7 | 7 VERIFIED (summary-extract and doc-links; the doc is unchanged) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../match/MatchRepository.java` | `existsByTournamentId` | ✓ VERIFIED | :23; used at TournamentService :93, :476 |
| `backend/.../tournament/TournamentDto.java` | `Boolean hasMatches` | ✓ VERIFIED | :24 |
| `backend/.../tournament/TournamentService.java` | hasMatches; 409 before setters | ✓ VERIFIED | `SQUAD_SIZE_FIXED_MESSAGE` :30-31, call :74, check :90-95 |
| `backend/.../match/MatchService.java` | read-time 9v9 formation gate unchanged | ✓ VERIFIED | :316, unchanged |
| `backend/.../tournament/TournamentControllerIT.java` | hasMatches, 409 and same-size tests | ✓ VERIFIED | 32/32 |
| `backend/.../csvimport/CsvImportService.java` | per-mode refusal tail | ✓ VERIFIED | :315, :317, :353 |
| `backend/.../csvimport/CsvImportServiceTest.java` | NullSource row | ✓ VERIFIED | :502; 63/63 |
| `frontend/.../PlayerTradingCard.tsx` (+ test) | minutes tie-break | ✓ VERIFIED | :235; 31/31 |
| `frontend/.../GetLinkDialog.test.tsx` | R7 | ✓ VERIFIED | :1135; 32/32 |
| `frontend/src/types/tournament.ts` | `hasMatches: boolean` | ✓ VERIFIED | :11 |
| `frontend/.../TournamentForm.tsx` (+ test) | disabled Select + note | ✓ VERIFIED | :56, :231, :244; 7/7 |
| `docs/POSITION-MAPPING.md` | 11v11 rewording, carve-out | ✓ VERIFIED | :77, :98, :164 |
| Four archived SUMMARYs | `requirements-completed` | ✓ VERIFIED | summary-extract reads all four |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| TournamentService | MatchRepository | `existsByTournamentId` | ✓ WIRED | toResponse and the update check |
| TournamentDto JSON | `types/tournament.ts` | `hasMatches` | ✓ WIRED | The IT pins the raw key |
| CsvImportService.confirm | reject9v9ColumnsInA7v7Tournament | `existing != null` | ✓ WIRED | :353 |
| PlayerTradingCard | selectCardBadges | sorted copy | ✓ WIRED | :235 |
| TournamentPage | TournamentForm | `editingTournament` from tournaments.all | ✓ WIRED | Unchanged |
| Match/import mutations | tournaments.all | `invalidateQueries` | ✓ WIRED (added by 128) | `useMatchMutations.ts:21,81`, `useImportMutations.ts:38`; tested |
| 118/120 SUMMARYs | summary-extract | `requirements-completed` | ✓ WIRED | Re-run output |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| TournamentForm `squadSizeLocked` | `editingTournament.hasMatches` | `GET /api/tournaments` → `toResponse` → `existsByTournamentId` | Yes. The IT proves false→true after a match insert, and since 128 the cache is invalidated on match create, delete and import | ✓ FLOWING |

### Behavioral Spot-Checks (run by this verifier at HEAD `d5e065c4`)

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| IMPT-21 / TEST-27 + MATCH-16 backend | `mvn -B -q verify -Dtest=CsvImportServiceTest -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=TournamentControllerIT` (`docker info` ok) | exit 0; surefire 63/0/0; failsafe 32/0/0 (report files timestamped this run) | ✓ PASS |
| CARD-27 / TEST-28 / MATCH-16 form + 128 invalidations | `npx vitest run --no-file-parallelism` on TournamentForm, PlayerTradingCard, GetLinkDialog, CardsPage, useMatchMutations, useImportMutations, useTournamentMutations tests | 7 files, 88/88 | ✓ PASS |
| DOC-30 | `gsd-tools query summary-extract <f> --fields requirements_completed` ×4 | all four non-empty, with the correct IDs | ✓ PASS |
| Full gates (orchestrator, this session, at HEAD) | `mvn -B verify`; `npm run lint`, `npm run build`, `npm run test -- --no-file-parallelism`; doc-links in a clean worktree | 201 unit + 118 IT green; lint/build exit 0; 53 files / 670 tests; 6 passed / 0 failed | ✓ accepted |

### Probe Execution

Step 7c is not applicable. No plan or summary declares a probe, and this is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| IMPT-21 | 126-02 | Attach-mode 7v7 refusal points at a 9v9 tournament's match | ✓ SATISFIED | SC1 |
| TEST-27 | 126-02 | NULL squad size proven as 7 via the existing parameterized case | ✓ SATISFIED | SC1 |
| CARD-27 | 126-03 | Rounded-pct tie broken by raw minutes before pitch order | ✓ SATISFIED | SC2 |
| MATCH-16 | 126-01, 126-04 | Squad size locked once matches exist; note; 409 | ✓ SATISFIED | SC3. The note now ends with a period (D-128-10, intended). |
| TEST-28 | 126-03 | Committed test for a same-session failed Regenerate | ✓ SATISFIED | SC4 |
| DOC-29 | 126-05 | 11v11 sentences reworded; 1-3-2-3 carve-out | ✓ SATISFIED | SC5 |
| DOC-30 | 126-05 | Four SUMMARYs use `requirements-completed` | ✓ SATISFIED | SC5 |

All 7 IDs are claimed by a plan's `requirements:` field. REQUIREMENTS.md maps exactly these 7 to Phase 126 (lines 77-83), with no orphans. Each Status cell is the enum value `Complete`.

### Prohibitions

The prior report's 18-item disposition still holds:

- The wired-test items stay ✓ verified, and their tests were re-run green above.
- The four judgment-tier items (no new guard, no format inference from CSV, no new error UI for the 409, no doc/front-matter guard) and the eight diff-evidenced test-tier items were accepted by the operator in 126-UAT.md test 5. None of 127/128's changes touches them. 128 added cache invalidations, not a client query, API call or endpoint, so 126-04's "MUST NOT add a client query" prohibition still holds. No guard, CI step or migration was added. No prohibition is left flagged.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| The six changed covered files | – | TBD/FIXME/XXX | none | – |
| All 126 review findings (WR-01, IN-01..IN-04) | – | – | resolved | All `fixed` in 126-REVIEW-DISPOSITION.md (open: 0); WR-01, IN-02, IN-03 by Phase 128 |

### Advisory (New Scope, Unevidenced)

None. The prior report's only advisory (WR-01) is now fixed by Phase 128 (commits `2943968c`, `d9e31bf8`, `3f4a9a1b`), with tests asserting the `tournaments.all` invalidation.

### Human Verification Required

None. 126-UAT.md (5/5 pass) still covers the browser behavior. The only user-visible change since then is a trailing period on the lock note, and the test pins it.

### Gaps Summary

No gaps. Each of the seven residuals still has its substantive, wired fix at HEAD, and the targeted tests pass in this verifier's own runs. The six covered files that went stale were changed on purpose: Phase 128 fixed review findings IN-02 and IN-03, and Phase 127 extended fixture types. None of those changes reopens a closed residual. The only evidence that shifted is the exact lock-note string, which now ends with a period to match the backend 409. That is an intended change, and both sides are pinned by tests.

---

_Verified: 2026-10-23T14:38:00Z_
_Verifier: Claude (gsd-verifier)_
