---
phase: 126-residuals-paydown
verified: 2026-10-22T02:59:12Z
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
covered_digest: "v3:sha256:630697476378e2cd98e7aec68b5d24633da0de90196c34e18944c1f3c26249e3"
covered_files_note: "REQUIREMENTS.md, ROADMAP.md and STATE.md deliberately excluded per CLAUDE.md § Verification fingerprints; requirement evidence is in the report body. Phase review/UAT/security/validation docs are evidence, not covered inputs."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "4/5 roadmap success criteria (SC3 real-browser half pending); 33/34 plan truths, 1 insufficient_spec"
  trigger: "Prior report went stale after comment-only edits to three covered files (d9294d47 review IN-01, e0577a35 review IN-04)"
  gaps_closed:
    - "SC3 'Confirmed in a real browser' (D-126-07): 126-UAT.md test 1 pass"
    - "126-01 backstop truth (GET /api/tournaments still newest-first): 126-UAT.md test 4 pass (observed behavior)"
    - "IN-01 prose fix applied (d9294d47), wording verified in the diff; IN-04 rewrap applied (e0577a35)"
    - "Prohibition review: operator accepted the judgment-tier verdicts and diff-evidenced test-tier items (126-UAT.md test 5 pass)"
  gaps_remaining: []
  regressions: []
advisory:
  - finding: "WR-01: no match create/delete/import mutation invalidates queryKeys.tournaments.all, so TournamentForm's hasMatches lock can stay on for up to the 60s staleTime after the last match is deleted"
    category: other
    reason: "Raised by 126-REVIEW, still present in code (useMatchMutations.ts:18,72; useImportMutations.ts:26-34 have no tournaments.all invalidation). Operator ran the flow in UAT (test 2) and the select was NOT greyed out, so the window did not reproduce; the backend 409 stays authoritative. The file was not modified since the prior report and no deterministic red evidence exists, so per the re-verification evidence gate it is advisory, not blocking. Disposition is still 'open' in 126-REVIEW-DISPOSITION.md; if it is meant to stay unfixed, consider setting it to 'deferred' with a reason so the milestone audit reads it as a named residual rather than an untriaged finding."
    evidence_status: "none provided (UAT observation did not reproduce)"
---

# Phase 126: Residuals Paydown Verification Report

**Phase Goal:** The v5.9 and v5.10 named residuals this milestone took on are closed rather than carried forward, each with the smallest change that closes it and no new guard.
**Verified:** 2026-10-22T02:59:12Z
**Status:** passed
**Re-verification:** Yes. The prior report (human_needed, 2026-10-22T01:55:00Z) went stale only because of comment-only edits after it was written. All five of its human items are now resolved in 126-UAT.md (5/5 pass).

## What changed since the prior report

`git diff 9492f915 HEAD -- backend frontend docs scripts .github` touches three files, and every changed line is a `//` comment:

- `MatchService.java:313-315`, `TournamentService.java:84-85`, `TournamentControllerIT.java:219-221`. Each now says the read-time formation gate covers "data changed before MATCH-16 shipped and any hand-written SQL change". That is accurate: before this phase a 9→7 edit on a tournament with matches was allowed. IN-01 is fixed.
- The IT comment now wraps at 105/99/103/51 characters (measured), so IN-04 is fixed.
- The gate expression `Integer.valueOf(9).equals(m.getTournament().getSquadSize()) ? m.getFormation() : null` is unchanged.

Everything else in the diff is phase docs (REVIEW, DISPOSITION, SECURITY, UAT, VALIDATION).

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A 9v9 CSV attached to a 7v7 tournament's match is refused with a message pointing at a 9v9 tournament's match (IMPT-21); a confirm-level test proves NULL squad size is 7 by adding `null` to an existing parameterized case (TEST-27) | ✓ VERIFIED | `CsvImportService.java:315` has the tail " — import it into a 9v9 tournament's match instead.", wired at `:353` via `existing != null`. `@NullSource` sits on the existing parameterized attach case (`CsvImportServiceTest.java:502`, `:601`). My re-run: surefire `CsvImportServiceTest` tests=63, failures=0, errors=0. |
| 2 | On the trading card, a rounded-pct tie is broken by raw minutes before pitch order (CARD-27) | ✓ VERIFIED | `PlayerTradingCard.tsx:233` `sort((a, b) => b.pct - a.pct \|\| b.minutes - a.minutes)`. My re-run: PlayerTradingCard.test.tsx 31/31. The red check that the tie-break case fails on the old comparator is carried from the prior report (file unchanged since). |
| 3 | No matches: squad size is editable. With a match: the Edit form shows it read-only with the exact note, and the backend refuses a changed size with 409 (MATCH-16). Confirmed in a real browser | ✓ VERIFIED | Backend: `MatchRepository.existsByTournamentId` (line 23), used in `TournamentService.java:92` (the 409 check, run at :73 before any setter) and `:475` (`hasMatches` in `toResponse`). My re-run: failsafe `TournamentControllerIT` tests=32, failures=0, errors=0. Frontend: `TournamentForm.tsx:56` `squadSizeLocked = editingTournament?.hasMatches === true`; TournamentForm.test.tsx 7/7 in my run. Real browser: 126-UAT.md test 1 pass (1280px and 390px, lock, note, rename, scratch 7/9/11). |
| 4 | A committed test covers a Get Link Regenerate that fails in the same session (TEST-28) | ✓ VERIFIED | `GetLinkDialog.test.tsx` R7 (unchanged since the prior report). My re-run: 32/32. |
| 5 | The mapping doc's two 11v11 sentences are reworded and the 1-3-2-3 LB/RB carve-out is written (DOC-29); the four archived SUMMARYs use `requirements-completed` (DOC-30) | ✓ VERIFIED | `POSITION-MAPPING.md:98` and `:164` carry the new wording. `summary-extract --fields requirements_completed` re-run at HEAD gives [IMPT-19, IMPT-20], [TOOL-03, TOOL-04], [DOC-25], [DOC-25]. `grep -rn '^requirements-addressed:' .planning/` finds nothing (the remaining hits are prose in phase-126 docs). Doc-link gate in a clean throwaway worktree of HEAD (`e82c1899`): 6 passed, 0 failed, DOC-LINKS PASSED. |

**Score:** 5/5 roadmap criteria. Plan truths: 34/34. 0 present-but-behavior-unverified.

**"No new guard" (goal clause):** `git diff --stat 8db7dce3 HEAD -- .github scripts backend/pom.xml` is still empty. ✓
**"Smallest change" (goal clause):** No migration (V18 is still the latest), no endpoint, no new client query. The only change since the prior report is comment text. ✓

### Plan must-have truths (summary)

| Plan | Truths | Result |
|------|--------|--------|
| 126-01 (MATCH-16 backend) | 9 | 9 VERIFIED. 8 by TournamentControllerIT (32/32, my re-run). The backstop list-ordering truth: `findAll` is still `findAllByOrderByCreatedAtDesc()...map(this::toResponse)` (`TournamentService.java:33`), and the operator observed newest-first in UAT test 4. Direct observation qualifies a backstop truth. |
| 126-02 (IMPT-21, TEST-27) | 7 | 7 VERIFIED (CsvImportServiceTest 63/0, my re-run) |
| 126-03 (CARD-27, TEST-28) | 6 | 6 VERIFIED (vitest, my re-run) |
| 126-04 (MATCH-16 frontend) | 7 | 7 VERIFIED. The D-126-07 browser truth is closed by UAT test 1. |
| 126-05 (DOC-29, DOC-30) | 7 | 7 VERIFIED (summary-extract and doc-links, my re-run) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../match/MatchRepository.java` | `existsByTournamentId` | ✓ VERIFIED | Line 23; used at TournamentService:92, :475 |
| `backend/.../tournament/TournamentDto.java` | `Boolean hasMatches` | ✓ VERIFIED | Line 24 |
| `backend/.../tournament/TournamentService.java` | hasMatches; 409 before setters | ✓ VERIFIED | `SQUAD_SIZE_FIXED_MESSAGE` :29, check :73/:89-93 |
| `backend/.../match/MatchService.java` | read-time 9v9 formation gate unchanged; IN-01 comment | ✓ VERIFIED | Comment-only diff |
| `backend/.../tournament/TournamentControllerIT.java` | hasMatches, 409 and same-size tests | ✓ VERIFIED | 32/32; comment-only diff since the prior report |
| `backend/.../csvimport/CsvImportService.java` | per-mode refusal tail | ✓ VERIFIED | :315, :353 |
| `backend/.../csvimport/CsvImportServiceTest.java` | NullSource row | ✓ VERIFIED | 63/63 |
| `frontend/.../PlayerTradingCard.tsx` (+ test) | minutes tie-break | ✓ VERIFIED | :233; 31/31 |
| `frontend/.../GetLinkDialog.test.tsx` | R7 | ✓ VERIFIED | 32/32 |
| `frontend/src/types/tournament.ts` | `hasMatches: boolean` | ✓ VERIFIED | Line 11 |
| `frontend/.../TournamentForm.tsx` (+ test) | disabled Select + note | ✓ VERIFIED | :56; 7/7 |
| `docs/POSITION-MAPPING.md` | 11v11 rewording, carve-out | ✓ VERIFIED | :98, :164 |
| four archived SUMMARYs | `requirements-completed` | ✓ VERIFIED | summary-extract reads all four |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| TournamentService | MatchRepository | `existsByTournamentId` | ✓ WIRED | toResponse and the update check |
| TournamentDto JSON | `types/tournament.ts` | `hasMatches` | ✓ WIRED | The IT pins the raw key |
| CsvImportService.confirm | reject9v9ColumnsInA7v7Tournament | `existing != null` | ✓ WIRED | :353 |
| PlayerTradingCard | selectCardBadges | sorted copy | ✓ WIRED | :233 |
| TournamentPage | TournamentForm | `editingTournament` from tournaments.all | ✓ WIRED | Unchanged since the prior report |
| 118/120 SUMMARYs | summary-extract | `requirements-completed` | ✓ WIRED | Re-run output |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| TournamentForm `squadSizeLocked` | `editingTournament.hasMatches` | `GET /api/tournaments` → `toResponse` → `existsByTournamentId` | Yes (the IT proves false→true after a match insert) | ✓ FLOWING. Cached up to 60s with no invalidation on match mutations; see Advisory WR-01 |

### Behavioral Spot-Checks (run by this verifier at HEAD `e82c1899`)

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| IMPT-21 / TEST-27 + MATCH-16 backend | `mvn -B -q verify -Dtest=CsvImportServiceTest -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=TournamentControllerIT` (Docker up) | exit 0; surefire 63/0/0; failsafe 32/0/0 | ✓ PASS |
| CARD-27 / TEST-28 / MATCH-16 form | `npx vitest run --no-file-parallelism` on TournamentForm, PlayerTradingCard, GetLinkDialog tests | 3 files, 70/70 | ✓ PASS |
| DOC-30 | `gsd-tools query summary-extract <f> --fields requirements_completed` ×4 | all four non-empty, correct IDs | ✓ PASS |
| Doc-link gate | `bash scripts/__tests__/doc-links.test.sh` in a clean `git worktree` of HEAD | 6 passed, 0 failed | ✓ PASS |
| Full gates (orchestrator, at the commit before the two comment edits) | lint, build, vitest 659; `mvn verify` 201 unit + 114 IT | all green; the later edits are comment-only and `test-compile` succeeded | ✓ accepted |

### Probe Execution

Step 7c is not applicable. No plan or summary declares a probe, and this is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| IMPT-21 | 126-02 | Attach-mode 7v7 refusal points at a 9v9 tournament's match | ✓ SATISFIED | SC1 |
| TEST-27 | 126-02 | NULL squad size proven as 7 via the existing parameterized case | ✓ SATISFIED | SC1 |
| CARD-27 | 126-03 | Rounded-pct tie broken by raw minutes before pitch order | ✓ SATISFIED | SC2 |
| MATCH-16 | 126-01, 126-04 | Squad size locked once matches exist; note; 409 | ✓ SATISFIED | SC3, including the UAT browser confirmation. The v5.9 residual it closes (a stale `matches.all` decision letting a size change through on a tournament with matches) is now closed on the backend by the 409. WR-01 is a new, fail-safe-direction UI staleness, not that residual. |
| TEST-28 | 126-03 | Committed test for a same-session failed Regenerate | ✓ SATISFIED | SC4 |
| DOC-29 | 126-05 | 11v11 sentences reworded; 1-3-2-3 carve-out | ✓ SATISFIED | SC5 |
| DOC-30 | 126-05 | Four SUMMARYs use `requirements-completed` | ✓ SATISFIED | SC5 |

All 7 IDs are claimed by a plan's `requirements:` field. REQUIREMENTS.md maps exactly these 7 to Phase 126, with no orphans. Each traceability Status cell is the enum value `Complete`.

### Prohibitions

The table in the prior report (18 items) still holds, because no code beyond comments changed. Its dispositions are:

- The wired-test items stay ✓ verified, and their tests were re-run green above.
- The four judgment-tier items (no new guard, no format inference from CSV, no new error UI for the 409, no doc/front-matter guard) and the eight diff-evidenced test-tier items were **accepted by the operator in 126-UAT.md test 5**. Per CLAUDE.md calibration rule 5, acceptance is the remedy, not a new checker. No prohibition is left flagged.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Changed lines since the prior report (3 comment hunks) | – | TBD/FIXME/XXX/TODO/HACK/placeholder | none | – |
| `frontend/src/features/match/useMatchMutations.ts`, `frontend/src/features/import/useImportMutations.ts` | 12-23, 68-73; 25-35 | Match mutations do not invalidate `tournaments.all` (WR-01) | 📋 Advisory | Lock may persist up to 60s after the last match is deleted. Did not reproduce in UAT. The backend is authoritative. |
| `TournamentService.java` / `TournamentForm.tsx` | 29-30 / 243 | Lock message hand-copied twice (IN-03) | ℹ️ Info | None today |
| `PlayerTradingCard.tsx` | 233 | pct key redundant with minutes (IN-02) | ℹ️ Info | Behavior correct |

Recorded process deviation: the execute:wave:post `ui.safety-gate` (no 126-UI-SPEC.md) was waived by the operator, with CONTEXT D-126-05 as the design contract. The D-126-07 real-browser check it would have backed has now passed (UAT test 1).

### Advisory (New Scope, Unevidenced)

| # | Finding | Category | Why Advisory |
|---|---------|----------|--------------|
| 1 | WR-01: stale `hasMatches` lock window (no `tournaments.all` invalidation on match create/delete/import) | other | The files were not modified since the prior report. It is not a carried-forward `gaps:` entry. No deterministic red evidence, and the UAT observation did not reproduce it. Its disposition in 126-REVIEW-DISPOSITION.md is still `open`. If it is to stay unfixed, mark it `deferred` with a reason so it reads as a named residual at the milestone audit. |

### Human Verification Required

None. All five items in the prior report were resolved in 126-UAT.md (status: complete, 5 passed, 0 issues).

### Gaps Summary

No gaps. Each of the seven residuals has a substantive fix, wired end-to-end. The targeted tests pass in this verifier's own runs at HEAD. The SC3 real-browser clause, the backstop ordering truth and the prohibition acknowledgement are closed by UAT. The two edits since the prior report are comment-only, and both close review findings (IN-01, IN-04). The phase added no guard, migration, endpoint or client query. WR-01 remains as advisory only (see above).

---

_Verified: 2026-10-22T02:59:12Z_
_Verifier: Claude (gsd-verifier)_
