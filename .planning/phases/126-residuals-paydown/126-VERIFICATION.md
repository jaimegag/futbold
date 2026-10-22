---
phase: 126-residuals-paydown
verified: 2026-10-22T01:55:00Z
status: human_needed
score: 4/5 roadmap success criteria verified (SC3 automated half verified, real-browser half pending); 33/34 plan truths verified, 1 insufficient_spec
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
covered_digest: "v3:sha256:163f870fe3652ff4bd1442fa31d0619bedd53523f3cf8aa735a30ad0cdd51201"
covered_files_note: "REQUIREMENTS.md, ROADMAP.md and STATE.md deliberately excluded per CLAUDE.md § Verification fingerprints; requirement evidence is in the report body."
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "D-126-07 real-browser check (harvested from 126-04-PLAN Task 2 <human-check>). WHERE: http://localhost:5173/tournaments, desktop Chrome at 1280px, then 390px (DevTools device toolbar), logged in as manager. (1) Click the pencil (aria-label 'Edit NAME') of a tournament that has matches. (2) Click its Squad Size select. (3) Change the Name, Save changes, reopen Edit and restore the name. (4) Add tournament 'UAT 126 scratch' with any size, open its Edit dialog, change Squad Size to 7, save, reopen. (5) Repeat step 1 at 390px. (6) Delete 'UAT 126 scratch' by hand (native confirm() blocks automation)."
    expected: "(1) Squad Size label and select in their usual place, select greyed out, muted line 'Squad size is fixed once matches exist — delete the matches to change it' directly under it. (2) Nothing opens. (3) Dialog closes with no error, new name shows in the table. (4) Scratch select opens with 7, 9 and 11, no note; reopening after save shows 7. (5) Note wraps inside the dialog, no horizontal scroll. (6) Scratch row gone."
    why_human: "ROADMAP SC3 says 'Confirmed in a real browser'. jsdom has no layout engine, so no vitest test shows the disabled styling, the note placement or its wrap at 390px."
  - test: "WR-01 decision (stale hasMatches). WHERE: http://localhost:5173/matches then http://localhost:5173/tournaments, 1280px. Create a scratch tournament, add one match to it, open /tournaments and its Edit dialog (locked), then delete that match on /matches and return to /tournaments within 60 seconds and open the Edit dialog again."
    expected: "Decide: either (a) the Squad Size select is unlocked (would require the 3-line fix in 126-REVIEW WR-01: invalidate queryKeys.tournaments.all in useCreateMatch, useDeleteMatch and the import confirm onSuccess, plus one spy test), or (b) accept the up-to-60s stale lock as a named residual. Code read predicts the select stays LOCKED until the 60s staleTime expires or the page reloads."
    why_human: "126-04-PLAN recorded this window as a FLAGGED assumption 'review at UAT' and 126-REVIEW raised it as WR-01 (disposition: open). It intermittently contradicts SC3's first clause ('A tournament with no matches lets the manager change its squad size') in exactly the direction the lock note tells the manager to take. Accepting or fixing it is an operator call under CLAUDE.md calibration rule 2 (one gap-closure round)."
  - test: "IN-01 cheap prose fix (CLAUDE.md rule 2 exemption: prose fixes are fixed, not carried). Reword the comment at backend/src/main/java/com/futbold/match/MatchService.java:313-314, the comment at backend/src/main/java/com/futbold/tournament/TournamentService.java:82-85 and the IT comment at backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java:219-221."
    expected: "Each says the read-time formation gate matters for data written before MATCH-16 (a 9 -> 7 edit made on a tournament with matches before this deploy) or by a hand-written SQL change — not 'only' the latter."
    why_human: "Comment wording is not test-observable. The current comments are factually incomplete: production data edited before MATCH-16 still relies on the gate. Operator confirms the fix is applied (or records why not)."
  - test: "Backstop truth (126-01 ordering edge, verification: backstop): confirm GET /api/tournaments still returns rows newest-first now that hasMatches is added per row."
    expected: "TournamentService.findAll is tournamentRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse) — the map adds hasMatches per row and never sorts or filters. A quick look at /tournaments with two tournaments of different ages confirms it."
    why_human: "Truth is tagged verification: backstop; no test exercises list ordering (grep of TournamentControllerIT finds none), and presence + wiring never qualifies for a backstop truth."
  - test: "Prohibition review (ADR-550 D4). Four judgment-tier prohibitions carry a non-authoritative LLM verdict of 'holds'; eight test-tier prohibitions are evidenced by direct diff/grep observation at HEAD rather than a wired negative test. See the Prohibitions table in the report body."
    expected: "Operator accepts the recorded verdicts (no new guard, no format inference from CSV, no new error UI for the 409, no doc/front-matter guard; and the diff-evidenced 'MUST NOT change X' items)."
    why_human: "Judgment-tier prohibitions need explicit human resolution in interactive verify; diff-evidenced test-tier items have no wired enforcement and fail closed to flagged. Per CLAUDE.md calibration rule 5, the remedy is acceptance, not a new checker."
---

# Phase 126: Residuals Paydown Verification Report

**Phase Goal:** The v5.9 and v5.10 named residuals this milestone took on are closed rather than carried forward, each with the smallest change that closes it and no new guard.
**Verified:** 2026-10-22T01:55:00Z
**Status:** human_needed
**Re-verification:** No (initial verification)

All seven residuals have a real, substantive, wired fix in the code, and I re-ran the targeted tests myself (not taken from the SUMMARY files). The phase stays open on the real-browser check that ROADMAP SC3 names, plus two operator decisions raised by the code review: WR-01, a stale-cache lock, and IN-01, a prose fix.

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Attaching a 9v9 CSV to a 7v7 tournament's match is refused with a message pointing at a 9v9 tournament's match (IMPT-21); a confirm-level test proves NULL squad size is 7 by adding `null` to an existing parameterized case (TEST-27) | ✓ VERIFIED | `CsvImportService.reject9v9ColumnsInA7v7Tournament(players, squadSize, boolean attach)` builds the attach tail "the match's tournament is 7v7 — import it into a 9v9 tournament's match instead."; called with `existing != null`, which is true exactly when `mode != "create"` (the else-branch resolves `existing` or 404s). Create text is unchanged. `confirm_attachMode_translatesByTheAttachedMatchTournament(Integer)` has `@NullSource` + `@ValueSource(ints={7,9})`; surefire XML shows 3 invocations [1]-[3]. The `@Test`/`@ParameterizedTest` count is 41 at both 5d502f77 and HEAD, so no new method. My run of `mvn -B test -Dtest=CsvImportServiceTest`: 63 run, 0 failures. The red check is recorded in 126-02-SUMMARY (NULL->9 mapping gives 2 failures). |
| 2 | On the trading card, a rounded-pct tie is broken by raw minutes before pitch order (CARD-27) | ✓ VERIFIED | `PlayerTradingCard.tsx:233` `sort((a, b) => b.pct - a.pct \|\| b.minutes - a.minutes)` over a copy of `selectCardBadges`' pitch-ordered list (stable sort keeps pitch order on a full tie). New `it.each` cases: CB 331 / ST 334 gives ST primary, and CB 333 / ST 333 gives CB primary (pitch order). The old comparator would make CB primary in case 1, so the test is not vacuous. `cardBadges.ts` is byte-identical to 5d502f77. My vitest run: PlayerTradingCard.test.tsx 31/31. |
| 3 | No matches: squad size is editable. With a match: the Edit form shows it read-only with the exact note, and the backend refuses a changed size with 409 (MATCH-16). Confirmed in a real browser | ? PARTIAL: automated half VERIFIED, real-browser half needs a human | Backend: `MatchRepository.existsByTournamentId`; `TournamentResponse.hasMatches` computed in `toResponse`; `rejectSquadSizeChangeOnceMatchesExist` runs before any setter, NULL counts as 7, and it throws `ResponseStatusException(CONFLICT, "Squad size is fixed once matches exist — delete the matches to change it.")`. My failsafe run of TournamentControllerIT: 32/32 green, including the raw-JSON hasMatches test, the 4 refuse rows (9->7, 9->11, 7->9, NULL->9, with name/size/formation unchanged and a repeat PUT still 409), the 2 same-size accept rows, and the missing-size 400. Frontend: `squadSizeLocked = editingTournament?.hasMatches === true` goes to `<SelectTrigger disabled>` and a `FormDescription` with the exact note. The row comes from `TournamentPage.handleEdit` and the tournaments.all list, with no new query. TournamentForm.test.tsx 7/7 (locked, unlocked, Add, stale-409 root error). Real browser not yet done (D-126-07). WR-01 stale-lock window: see Gaps Summary. |
| 4 | A committed test covers a Get Link Regenerate that fails in the same session (TEST-28) | ✓ VERIFIED | `GetLinkDialog.test.tsx` R7: defers generate, rejects in the same session (no setProps), then asserts the error is shown, "Yes, regenerate" and Cancel are enabled, the confirm copy is present, Copy and the textbox are absent, and the POST was called once. Not vacuous by inspection: clearing `confirmRegenerate` in `onError` would switch the view to the link view (`GetLinkDialog.tsx:337`) and fail it. `GetLinkDialog.tsx` is byte-identical to 5d502f77. My vitest run: 32/32. |
| 5 | The mapping doc's two 11v11 sentences are reworded and the 1-3-2-3 LB/RB carve-out is written (DOC-29); the four archived SUMMARYs use `requirements-completed`, so summary-extract reads them (DOC-30) | ✓ VERIFIED | `docs/POSITION-MAPPING.md`: line 98 "This page lists no 11v11 mappings yet" (mappings); lines 164-165 "Only one refusal on this page applies to an 11v11 import..." (refusals); neither old sentence remains. The carve-out paragraph sits under the 1-3-2-3 table and matches `PositionLabelTranslator:62-63` (`smallSided && !nineV1323`). Both refusal texts are quoted verbatim, and the Fix bullet now gives the lock condition. Headings are identical to 5d502f77, with no 11v11 table. DOC-30: `summary-extract --fields requirements_completed` returns [TOOL-03,TOOL-04], [DOC-25], [DOC-25], [IMPT-19,IMPT-20]. Each file has a 1-line diff, and no `requirements-addressed:` key is left under `.planning/`. The doc-links gate in a clean throwaway worktree of HEAD: 6 passed, 0 failed, DOC-LINKS PASSED. |

**Score:** 4/5 roadmap criteria fully verified. SC3 is verified for every automated part and waits on the D-126-07 browser check. Plan-level truths: 33/34 verified, and 1 backstop truth (list ordering) is `insufficient_spec`. 0 present-but-behavior-unverified.

**"No new guard" (goal clause):** `git diff --stat 8db7dce3 HEAD -- .github scripts backend/pom.xml` is empty. The new tests are application-behavior tests only. ✓

**"Smallest change" (goal clause):** 23 code/doc files, +379/-42. 10 of the test-file edits are one-line `hasMatches: false` fixture additions that `tsc -b` requires. No migration (V18 is still the latest), no endpoint, no new client query. ✓

### Plan must-have truths (summary)

| Plan | Truths | Result |
|------|--------|--------|
| 126-01 (MATCH-16 backend) | 9 | 8 VERIFIED by TournamentControllerIT (my run) plus a diff check of the D-126-08 gate expression (only the comment changed). 1 backstop truth needs a human (list ordering, no test). The "missing squadSize 400" backstop is VERIFIED by the passing wired test `updateTournament_withMatches_missingSquadSize_stillReturns400`. |
| 126-02 (IMPT-21, TEST-27) | 7 | 7 VERIFIED. The em-dash encoding is pinned by `—` String equality in `reasonFor9v9ColumnIn7v7`. The orchestrator's full `mvn -B verify` was green. |
| 126-03 (CARD-27, TEST-28) | 6 | 6 VERIFIED. The two-broken-gates red check is per 126-03-SUMMARY, and my inspection agrees. |
| 126-04 (MATCH-16 frontend) | 7 | 6 VERIFIED. 1 needs a human (D-126-07 browser check). The reset effect is unchanged (no useEffect in the diff). |
| 126-05 (DOC-29, DOC-30) | 7 | 7 VERIFIED. The operator's D-126-10 amendment (`requirements-completed`) is reflected in REQUIREMENTS.md DOC-30 and ROADMAP SC5. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../match/MatchRepository.java` | `boolean existsByTournamentId(Long)` | ✓ VERIFIED | Line 23; used at TournamentService:92 and :475 |
| `backend/.../tournament/TournamentDto.java` | `Boolean hasMatches` after isActive | ✓ VERIFIED | Record component 10 |
| `backend/.../tournament/TournamentService.java` | hasMatches in toResponse; 409 | ✓ VERIFIED | `SQUAD_SIZE_FIXED_MESSAGE`, check before setters |
| `backend/.../tournament/TournamentControllerIT.java` | raw-JSON + 409 + same-size tests | ✓ VERIFIED | 32/32 in my run |
| `backend/.../csvimport/CsvImportService.java` | per-mode tail | ✓ VERIFIED | Contains "import it into a 9v9 tournament's match instead." |
| `backend/.../csvimport/CsvImportServiceTest.java` | NullSource row; per-mode strings | ✓ VERIFIED | 63/63 in my run |
| `frontend/.../PlayerTradingCard.tsx` | minutes tie-break | ✓ VERIFIED | Line 233 |
| `frontend/.../PlayerTradingCard.test.tsx` | CARD-27 cases | ✓ VERIFIED | 2 it.each rows |
| `frontend/.../GetLinkDialog.test.tsx` | R7 | ✓ VERIFIED | Line 1135 |
| `frontend/src/types/tournament.ts` | `hasMatches: boolean;` | ✓ VERIFIED | Line 11 |
| `frontend/.../TournamentForm.tsx` | disabled Select + note | ✓ VERIFIED | Lines 56, 231, 241-245 |
| `frontend/.../TournamentForm.test.tsx` | lock/no-lock/Add/stale-409 | ✓ VERIFIED | 7/7 in my run |
| `docs/POSITION-MAPPING.md` | reworded 11v11, carve-out | ✓ VERIFIED | See SC5 |
| four archived SUMMARYs | `requirements-completed` key | ✓ VERIFIED | summary-extract reads all four |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| TournamentService | MatchRepository | `existsByTournamentId` | ✓ WIRED | toResponse and the update check |
| TournamentDto JSON | `types/tournament.ts` | key `hasMatches` | ✓ WIRED | IT pins the raw key, and the TS interface mirrors it |
| CsvImportService.confirm | reject9v9ColumnsInA7v7Tournament | `existing != null` | ✓ WIRED | Line 353 |
| PlayerTradingCard | cardBadges.selectCardBadges | sorted copy | ✓ WIRED | Line 230 |
| TournamentPage | TournamentForm | `editingTournament` from tournaments.all | ✓ WIRED | `handleEdit` line 62-63, prop line 226 |
| TournamentForm | TournamentService.update | stored squadSize submitted; 409 reaches the root error | ✓ WIRED | Test asserts dto.squadSize 9 for a stored 9; stale-409 test shows the reason |
| 118-01 SUMMARY | gsd-core summary-extract | `requirements-completed` | ✓ WIRED | summary-extract output |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| TournamentForm `squadSizeLocked` | `editingTournament.hasMatches` | `GET /api/tournaments` → `toResponse` → `matchRepository.existsByTournamentId` (derived JPA exists query) | Yes (IT proves false→true after a match insert) | ✓ FLOWING, but cached 60s with no invalidation on match mutations (WR-01) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| IMPT-21 / TEST-27 | `cd backend && mvn -B -q test -Dtest=CsvImportServiceTest` | 63 run, 0 fail; attach-mode test [1]-[3] | ✓ PASS |
| MATCH-16 backend | `mvn -B verify -Dtest=NoSuchTest -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=TournamentControllerIT` (Docker up) | 32 run, 0 fail, BUILD SUCCESS | ✓ PASS |
| CARD-27 / TEST-28 / MATCH-16 form | `npx vitest run --no-file-parallelism` on TournamentForm, PlayerTradingCard, GetLinkDialog tests | 3 files, 70/70 | ✓ PASS |
| DOC-30 | `gsd_run query summary-extract <f> --fields requirements_completed` ×4 | all four non-empty, correct IDs | ✓ PASS |
| Doc-link gate | `bash scripts/__tests__/doc-links.test.sh` in a clean `git worktree` of HEAD | 6 passed, 0 failed | ✓ PASS |
| Full gates (orchestrator, independent of SUMMARY) | lint, build, vitest 659/659; `mvn -B verify` 201 unit + 114 IT, 0 failures | as reported | ✓ accepted |

### Probe Execution

Step 7c: not applicable. No plan or summary declares a probe, and this is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| IMPT-21 | 126-02 | Attach-mode 7v7 refusal points at a 9v9 tournament's match | ✓ SATISFIED | SC1 |
| TEST-27 | 126-02 | NULL squad size proven as 7 via the existing parameterized case | ✓ SATISFIED | SC1 |
| CARD-27 | 126-03 | Rounded-pct tie broken by raw minutes before pitch order | ✓ SATISFIED | SC2 |
| MATCH-16 | 126-01, 126-04 | Squad size locked once matches exist; note; 409 | ? NEEDS HUMAN | Code and tests satisfied; real-browser confirmation (SC3) and the WR-01 decision pending |
| TEST-28 | 126-03 | Committed test for a same-session failed Regenerate | ✓ SATISFIED | SC4 |
| DOC-29 | 126-05 | 11v11 sentences reworded; 1-3-2-3 carve-out | ✓ SATISFIED | SC5 |
| DOC-30 | 126-05 | Four SUMMARYs use `requirements-completed` | ✓ SATISFIED | SC5 |

All 7 phase IDs are claimed by a plan, and REQUIREMENTS.md maps exactly these 7 to Phase 126, so no requirement is orphaned. Note: REQUIREMENTS.md already shows MATCH-16 as `[x]` / `Complete` before the browser UAT has run. The ROADMAP phase checkbox correctly stays `[ ]`. If UAT fails, revert MATCH-16 to Pending.

### Prohibitions

| Plan | Prohibition | Tier | Evidence | Disposition |
|------|-------------|------|----------|-------------|
| 01 | No re-translate/clear of stored positions or formation | test | IT asserts the formation is unchanged after a refused PUT and after a same-size accept | ✓ verified (wired test) |
| 01 | No migration, endpoint or table | test | migrations end at V18; no controller or api diff | flagged: diff-evidenced, no wired test |
| 01 | Read-time 9v9 gate expression unchanged | test | diff: comment lines only; `matchFormation_*` ITs green | ✓ verified (wired test) |
| 01 | No new guard / CI step | judgment | `.github`, `scripts`, `pom.xml` diff empty | LLM verdict: holds (non-authoritative) |
| 02 | Create text and refusal predicate unchanged | test | exact-string create assertions and zero-minute/no-LF cases green | ✓ verified (wired test) |
| 02 | No new test method for TEST-27 | test | annotation count 41 = 41 | flagged: diff-evidenced |
| 02 | No format inference from CSV | judgment | method only throws | LLM verdict: holds |
| 03 | selectCardBadges / cap / badges unchanged | test | `cardBadges.ts` byte-identical; CARD-25/26 tests green | ✓ verified (wired test) |
| 03 | GetLinkDialog.tsx unchanged | test | byte-identical to 5d502f77 | flagged: diff-evidenced |
| 03 | No new guard / lint rule | judgment | no config diff | LLM verdict: holds |
| 04 | No client query/API/endpoint for matches | test | no `frontend/src/api` or TournamentPage diff | flagged: diff-evidenced |
| 04 | No second effect / reset-deps change | test | no useEffect lines in the TournamentForm diff | flagged: diff-evidenced |
| 04 | No new error UI for the 409 | judgment | existing root-error line used (test) | LLM verdict: holds |
| 04 | hasMatches shown nowhere else | test | grep of non-test `frontend/src`: types + TournamentForm only | flagged: diff-evidenced |
| 05 | No 11v11 table/mapping | test | headings identical; no table added | flagged: diff-evidenced |
| 05 | Only the four SUMMARYs, key only | test | `.planning/milestones` diff: 4 files, 1 line each | flagged: diff-evidenced |
| 05 | No Status-cell free text / column change | test | Status cells are `Complete` (enum); header unchanged | flagged: diff-evidenced |
| 05 | No doc/front-matter guard | judgment | none added | LLM verdict: holds |

Flagged items are listed for human acknowledgement only. Per CLAUDE.md calibration rule 5, the remedy is acceptance, not a new checker.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (added lines, all phase files) | – | TBD/FIXME/XXX/TODO/HACK/placeholder | none found | – |
| `frontend/src/features/match/useMatchMutations.ts` | 12-23, 68-73 | Mutation changes match existence but does not invalidate `tournaments.all` (WR-01) | ⚠️ Warning | Squad Size can stay locked for up to 60s after deleting the last match, in the direction the note tells the manager to take |
| `frontend/src/features/import/useImportMutations.ts` | 25-35 | Same (create-mode import adds a match) | ⚠️ Warning | Fails safe (backend 409 reaches the root error) |
| `backend/.../match/MatchService.java`, `TournamentService.java`, `TournamentControllerIT.java` | 313-314; 82-85; 219-221 | Comment says the formation gate matters "only" for hand-written SQL (IN-01) | ⚠️ Warning (cheap prose fix) | Misleads: pre-MATCH-16 production data also relies on the gate |
| `TournamentService.java` / `TournamentForm.tsx` | 29-30 / 243 | Lock message hand-copied twice (IN-03) | ℹ️ Info | None today |
| `PlayerTradingCard.tsx` | 233 | pct key redundant with minutes (IN-02) | ℹ️ Info | Behavior correct |

Process deviation recorded: the execute:wave:post `ui.safety-gate` blocked (UI files changed, no 126-UI-SPEC.md). The operator waived it for this session and took CONTEXT D-126-05 as the design contract. D-126-07's browser check is still owed and is the first human item.

### Human Verification Required

1. **D-126-07 real-browser check** (from 126-04's `<human-check>`). WHERE: http://localhost:5173/tournaments at 1280px, then 390px. Check one tournament with matches and one scratch tournament without. Expected: the select is greyed in place with the exact note under it; the scratch tournament's select opens with 7/9/11 and saves; at 390px the note wraps with no horizontal scroll. Full steps are in the frontmatter.
2. **WR-01 decision.** Delete a tournament's last match on /matches, return to /tournaments within 60s and open Edit. Code read predicts the select stays locked. Decide: fix (3 invalidation lines plus 1 spy test, within the one gap-closure round) or accept as a named residual.
3. **IN-01 prose fix.** Reword three comments to say the gate covers data written before MATCH-16 as well as hand-written SQL. CLAUDE.md rule 2 says cheap prose fixes are fixed, not carried.
4. **Backstop: list ordering.** Confirm /tournaments is still newest-first (code: `findAllByOrderByCreatedAtDesc().stream().map(this::toResponse)`).
5. **Prohibition acknowledgement.** Accept the four judgment-tier verdicts and the diff-evidenced test-tier items in the table above.

### Gaps Summary

No blocking gaps. Every residual has a real fix wired end-to-end, the targeted tests pass in my own runs, the tests are not vacuous (by red-check record or by inspection), and the phase added no guard, migration, endpoint or client query.

What keeps it open:
- **SC3's own "Confirmed in a real browser" clause** (D-126-07), which no automated check can satisfy.
- **WR-01.** MATCH-16 was meant to close the v5.9 `matches.all` cache window, but it adds a smaller one on `tournaments.all`: no match mutation invalidates it, so after deleting the last match the lock can persist for up to the 60s staleTime. The planner flagged it for UAT review and the reviewer left it open. It is a short-lived UI state, and the backend stays authoritative. It is still an operator call because it contradicts SC3's "a tournament with no matches lets the manager change its squad size" in exactly the flow the lock note prescribes.
- **IN-01.** A comment-only inaccuracy, fixable under the prose exemption.

---

_Verified: 2026-10-22T01:55:00Z_
_Verifier: Claude (gsd-verifier)_
