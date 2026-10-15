---
phase: 120-import-guard-for-non-9v9-tournaments
verified: 2026-10-15T13:45:52Z
status: passed
score: 10/10 must-haves verified
covered_files:
  - .planning/phases/120-import-guard-for-non-9v9-tournaments/120-01-PLAN.md
  - .planning/phases/120-import-guard-for-non-9v9-tournaments/120-01-SUMMARY.md
  - .planning/phases/120-import-guard-for-non-9v9-tournaments/120-CONTEXT.md
  - .planning/phases/120-import-guard-for-non-9v9-tournaments/120-REVIEW-FIX.md
  - .planning/phases/120-import-guard-for-non-9v9-tournaments/120-UAT.md
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
covered_digest: "v3:sha256:5b74ab81568bd53c58ddafffb84055d89ca974653bdcb5a6bc1f6d5d22bcec9e"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 10/10
  reason: "Report went stale: 5babd1c0 reflowed the reject9v9ColumnsInA7v7Tournament Javadoc in CsvImportService.java (comment-only) after the c52001bf run"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 120: Import Guard for Non-9v9 Tournaments Verification Report

**Phase Goal:** A manager can no longer silently store a 9v9 SubTime export's roles under a 7v7 tournament. The import is refused loudly before anything is written, and a genuine 7v7 import behaves exactly as it does today.
**Verified:** 2026-10-15T13:45:52Z (HEAD `5babd1c0`; truths below last fully re-checked at `472d6694`)
**Status:** passed
**Re-verification:** Yes, twice. **Latest (2026-10-15T13:45:52Z):** the `c52001bf` report went stale only because `5babd1c0` ("style(120): reflow guard Javadoc to the file's width") changed `CsvImportService.java`. `git diff c52001bf HEAD -- backend frontend` lists that one file, 6 lines out and 6 in, all inside the Javadoc of `reject9v9ColumnsInA7v7Tournament` (L294-301). `git diff -w --word-diff` shows only the leading `*` of each comment line moving: no code token changed and the line count is the same, so every L-number cited below still holds. `cd backend && mvn -B test` on `5babd1c0`: 201 run, 0 failures, 0 errors, 0 skipped, BUILD SUCCESS (CsvImportServiceTest 62/62, PositionLabelTranslatorTest 73/73, CsvParserTest 26/26). The ITs were not re-run, because a comment change cannot affect them. All truths and dispositions carry forward unchanged. **Previous (`c52001bf`):** The prior report (human_needed, 10/10) went stale because the WR-01 review fix changed `CsvImportService.java` afterwards. Every truth was re-checked against the current code, and the behavioral red-checks were re-run on the post-fix code.

## What changed since the prior run

`git diff 041a1da5 --stat -- backend frontend` lists one file, `CsvImportService.java` (+11/-9):

- **937bf6c3:** the predicate changed from `pm.minutes() > 0` to `pm.minutes() != 0` in both `reject9v9ColumnsInA7v7Tournament` (this phase) and `rejectColumnsOfTheOtherFormation` (Phase 117). Two Javadoc paragraphs were rewritten to match.
- **aae46476:** a Javadoc rewrap only.

`translatePositionMinutes` skips on `if (pm.minutes() == 0) continue;` (L193). Both guards now skip exactly that set, so no LF/RF entry the translator would store can get past the 7v7 guard. `CsvImportServiceTest.java` is unchanged since `ee79cada`.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / IMPT-19: a 7v7 confirm with non-zero LF/RF minutes returns a 400. The reason names the first such column and the tournament's format, which is built from `squadSize + "v" + squadSize`, and says to pick a 9v9 tournament. | ✓ VERIFIED | `CsvImportService.java:304-316` throws `ResponseStatusException(BAD_REQUEST, "...but the tournament is " + squadSize + "v" + squadSize + " — pick a 9v9 tournament and import again.")`. `assertExactBadRequest` pins the exact reason. 62/62 pass on HEAD. |
| 2 | Reference cases: Princeton 1-3-2-3 is refused on LF in create and attach mode, the unedited `test-game-9v9-1323.csv` is refused on RF, and 1-2-1-2-2-1 is refused on LF. | ✓ VERIFIED | `confirm_7v7_9v9ExportColumns_isA400BeforeAnyWrite[1..3]` and `confirm_1323FixtureInto7v7_isRefusedOnItsFirstLfOrRfMinute` pass. Red-check on the post-fix code, run in a scratch worktree with the call removed from `confirm`: exactly these 4 fail. |
| 3 | SC2: the refusal comes before any write in create and attach mode. There is no match save, no stat save, no CSV_IMPORT wipe and no event wipe. | ✓ VERIFIED | The call at L347 sits directly after `rejectColumnsOfTheOtherFormation` (L346) and before `Match match;` and the first `matchRepository.save` (L360). Everything before it is a read (`existsByMatchIdAndSource`, `findById`). `confirm` is `@Transactional` (L318). `verifyNothingWritten()` asserts `never()` on all four writes in both refusal tests. Ordering is enforced by straight-line code. |
| 4 | SC3 / IMPT-20: the real 7v7 export GK,LB,RB,LM,CM,RM,ST imports unchanged, and the signature is pinned against those columns. | ✓ VERIFIED | `confirm_real7v7ExportColumns_importsWithThe7v7Translation` passes and saves GK, LCB, RCB, LM, CM, RM, ST. Red-check b (signature `Set.of("LF","RF","ST")`, re-run on the post-fix code) turns exactly this test red with "minutes in its ST column". |
| 5 | D-120-01: zero-minute LF/RF never trips the check. | ✓ VERIFIED | The predicate is `pm.minutes() != 0` (L308). `confirm_7v7_zeroMinuteLfAndRf_isNotRefused` passes. Red-check a (predicate dropped, re-run on the post-fix code) turns it red. It also turns `1323FixtureInto7v7` red, because the fixture's zero LF/RF cells would then be named before Caspian's RF 15. |
| 6 | D-120-02: the signature is exactly LF and RF. It is not CB, not CB+CF and not a column count. | ✓ VERIFIED | `COLUMNS_ONLY_A_9V9_EXPORT_HAS = Set.of("LF", "RF")` (L260). There is no count logic. |
| 7 | D-120-03: 9v9 and 11v11 confirms are untouched by the new check. | ✓ VERIFIED | `if (squadSize != 7) return;` (L305). Red-check c (`if (squadSize == 9) return;`, re-run) turns exactly the two 11v11 rows red: `savesTheFormatTranslatedRole` and `savesTheFormationTranslatedRole`. All 9v9 Phase 117 tests pass. |
| 8 | D-120-04: the size is read through confirm's existing `effectiveSquadSize`, so NULL counts as 7. | ✓ VERIFIED | `int squadSize = PositionLabelTranslator.effectiveSquadSize(tournament.getSquadSize());` (L343) is passed straight into the check. There is no second read. |
| 9 | The overturned tests are amended, not deleted wholesale. | ✓ VERIFIED | The test file is unchanged since the prior verification (`git log` last touch `ee79cada`). The prior evidence still holds: formatMatrix 7/NULL and formationMatrix (7,null)/(null,null) were removed with comments, the 9 and 11 rows were kept, and `nonNineVNine` was changed from LF 7 to LB 7, which saves LCB 7. |
| 10 | SC4: `cd backend && mvn -B verify` is green with all nine ITs. | ✓ VERIFIED | Run on HEAD `472d6694`. `mvn -B test`: 201/0/0/0, BUILD SUCCESS. `mvn -B verify -Dtest=CsvImportServiceTest`, which reruns only the phase unit class and runs every IT: Failsafe 101/0/0/0, BUILD SUCCESS, with all nine ITs listed (PlayerViewControllerIT, PlayerViewDeactivatedResolutionIT, MatchControllerIT, V17MatchFormationMigrationIT, V13BackfillMigrationIT, TournamentControllerIT, V16PositionRewriteMigrationIT, AggregateStatsControllerIT, PlayerControllerIT). Together those two runs cover what a plain `mvn -B verify` runs. |

**Score:** 10/10 truths verified (0 present, behavior-unverified)

### Prohibitions

| # | Prohibition | Tier | Disposition | Evidence |
|---|-------------|------|-------------|----------|
| 1 | MUST NOT refuse a 9v9 or 11v11 import on LF/RF minutes | test | ✓ verified (wired enforcement) | Red-check c, re-run on the post-fix code, turns the 11v11 rows red. The 9v9 rows pass with LF/RF present. |
| 2 | MUST NOT change files other than CsvImportService.java and CsvImportServiceTest.java under backend/ or frontend/ | test | ✓ verified (deterministic observation) | `git diff c25fc080 --stat -- backend frontend` lists those 2 files. The WR-01 fix stayed inside `CsvImportService.java`. |
| 3 | MUST NOT infer, switch or store a format from the CSV's columns | judgment | ✓ human-resolved | **120-UAT.md test 1: pass** (updated 2026-10-15T13:32Z, after 937bf6c3 and aae46476, so it covers the current code). Re-read of the current code agrees: the method is an early return plus a throw, the size comes from the tournament and the formation from `resolveFormation`. |
| 4 | MUST NOT add an 11v11 guard, a NULL-size test, a new IT or a check over the check | judgment | ✓ human-resolved | **120-UAT.md test 2: pass.** Re-observed: the diff lists 2 files, `git ls-files '*IT.java' \| wc -l` = 9, and the guard is 7-only. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` | `COLUMNS_ONLY_A_9V9_EXPORT_HAS`, `reject9v9ColumnsInA7v7Tournament`, one call in `confirm` | ✓ VERIFIED | Present, substantive and wired (one call, L347). |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` | D-120-07 matrix, fixture case, IMPT-20 pin, zero-minute case, amended tests | ✓ VERIFIED | All named tests ran (62/62). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `CsvImportService.confirm` | `reject9v9ColumnsInA7v7Tournament` | one call before the first save | WIRED | L347. Removing it turns 4 tests red. |
| `reject9v9ColumnsInA7v7Tournament` | `PositionLabelTranslator.effectiveSquadSize` | confirm's `squadSize` | WIRED | L343 to L347 |
| the 400 reason | ImportDialog confirm error paragraph | GlobalExceptionHandler JSON | WIRED | This is unchanged since the prior report and no frontend file was touched: `handleResponseStatus` returns `{error: reason}`, `importsApi.confirm` throws `ApiError(status, body.error)`, and `ImportDialog` renders `confirmMutation.error?.message`. |

### Data-Flow Trace (Level 4)

Not applicable. No rendered dynamic data was added. The 400 reason chain is traced under Key Links.

### Behavioral Spot-Checks

All of these ran on the post-WR-01 code. The red-checks ran in a scratch worktree under the session scratchpad, which was removed afterwards. `git worktree list` shows main only, and `git status --porcelain` is empty.

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Unit suite green | `cd backend && mvn -B test` | 201 run, 0 failures, BUILD SUCCESS. CsvImportServiceTest 62/62, PositionLabelTranslatorTest 73/73 | ✓ PASS |
| Guard call makes the refusal tests pass | call removed, `-Dtest=CsvImportServiceTest` | 4 failures: `isA400BeforeAnyWrite` x3, `1323FixtureInto7v7` | ✓ PASS (red as expected) |
| Red-check a: zero-minute predicate (the WR-01 line) | `!= 0 &&` dropped from L308 | `zeroMinuteLfAndRf_isNotRefused` errors with a 400 on LF, and `1323FixtureInto7v7` fails | ✓ PASS (red as expected) |
| Red-check b+c: signature pin and 7-only gate | `Set.of("LF","RF","ST")` plus `if (squadSize == 9) return;` | 3 errors: `real7v7ExportColumns`, and the 11v11 rows of `savesTheFormatTranslatedRole` and `savesTheFormationTranslatedRole` | ✓ PASS (red as expected) |
| ITs on HEAD | `mvn -B verify -Dtest=CsvImportServiceTest` | Failsafe 101/0, 9 ITs, BUILD SUCCESS | ✓ PASS |

### Probe Execution

Not applicable. The phase declares no probes, and it is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| IMPT-19 | 120-01 | A 7v7 confirm with a 9v9 signature gets a 400 before any write. The message names the format and says to pick a 9v9 tournament. | ✓ SATISFIED | Truths 1–3 and 5–8 |
| IMPT-20 | 120-01 | A real 7v7 export imports unchanged, with the signature pinned by a unit test against the real columns | ✓ SATISFIED | Truth 4 |

There are no orphaned requirements. REQUIREMENTS.md maps only IMPT-19 and IMPT-20 to Phase 120, and the plan claims both.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| CsvImportService.java and Test (lines added since `c25fc080`) | n/a | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | none | No debt markers |
| CsvImportService.java | 281 | WR-01 also changed Phase 117's `rejectColumnsOfTheOtherFormation` to `!= 0` | ℹ️ Info | A negative foreign-column cell in a 9v9 import is now refused instead of stored. 120-REVIEW-FIX.md flagged this for human confirmation. It matches the translator's skip rule and does not touch the real 7v7 path, which has no LF/RF columns. No test was added, per reviewer and calibration. Not a goal concern. |
| CsvImportService.java | 297 | ~~The Javadoc line was 119 characters~~ | ✓ Resolved | Fixed in `5babd1c0`. The guard's Javadoc lines (L292-302) are now 84-105 characters. The change is comment-only. |
| CsvImportService.java | 300-302 | "The translator's 7v7 LF/RF cells ... no confirm input can reach them" | ℹ️ Info | Now accurate. With `!= 0` matching the translator's `== 0` skip, any non-zero LF/RF under effective size 7 is refused first. |
| (review) | n/a | IN-01 (attach-mode wording) and IN-02 (confirm-level NULL coverage) | ℹ️ Info | Deferred in 120-REVIEW-DISPOSITION.md with reasons (D-120-06, D-120-04). Neither affects the goal. |

### Human Verification Required

None outstanding. The two judgment-tier prohibitions the prior report routed to a human are closed by **120-UAT.md** (status complete, 2/2 passed). That run was updated at 2026-10-15T13:32Z, after both WR-01 commits (13:16Z), so it covers the code verified here:

1. Test 1: the 7v7 check only refuses and never infers, switches or stores a format. **Pass.**
2. Test 2: nothing beyond scope was built (no 11v11 guard, no NULL-size test, no new IT, no check over the check). **Pass.**

Supporting artifacts: 120-VALIDATION.md (`nyquist_compliant: true`, observed after 937bf6c3) and 120-SECURITY.md (`threats_open: 0`).

### Gaps Summary

There are no gaps and no regressions. The WR-01 fix changed the guard's predicate from `> 0` to `!= 0`, so it now skips exactly the entries the translator skips. Every property it touches was re-pinned on the post-fix code by a test that a deliberate mutation turns red: zero-minute pass-through, refusal before any write, the real 7v7 header importing unchanged, and 7-only scope. The unit suite (201) and all nine ITs (101) are green on HEAD. The judgment-tier prohibitions have a human verdict in 120-UAT.md. The phase goal is achieved.

---

_Verified: 2026-10-15T13:45:52Z (re-verified after the comment-only `5babd1c0`; prior full run 2026-10-15T13:36:16Z)_
_Verifier: Claude (gsd-verifier)_
