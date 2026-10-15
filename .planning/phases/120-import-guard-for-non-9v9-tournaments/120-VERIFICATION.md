---
phase: 120-import-guard-for-non-9v9-tournaments
verified: 2026-10-15T12:55:30Z
status: human_needed
score: 10/10 must-haves verified
covered_files:
  - .planning/phases/120-import-guard-for-non-9v9-tournaments/120-01-PLAN.md
  - .planning/phases/120-import-guard-for-non-9v9-tournaments/120-01-SUMMARY.md
  - .planning/phases/120-import-guard-for-non-9v9-tournaments/120-CONTEXT.md
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
covered_digest: "v3:sha256:a21e240b7a06061525b450fb9a128972651e250f0b6df38fdec98f02ee3ed6f4"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Judgment-tier prohibition 3 (unverified-prohibition, human review recommended): confirm the new check only refuses and never infers, switches or stores a format from the CSV's columns."
    expected: "In CsvImportService.java, reject9v9ColumnsInA7v7Tournament has only an early return and a throw. squadSize still comes solely from PositionLabelTranslator.effectiveSquadSize(tournament.getSquadSize()), and formation from resolveFormation(request, size, stored). The LLM verifier read it this way."
    why_human: "Judgment-tier prohibition. Per ADR-550 D4 an LLM verdict on it is non-authoritative and must not be silently absorbed into a pass."
  - test: "Judgment-tier prohibition 4 (unverified-prohibition, human review recommended): confirm there is no 11v11 guard, no NULL-size guard test, no new IT class and no check over the check."
    expected: "git diff c25fc080 --stat -- backend frontend lists only CsvImportService.java and CsvImportServiceTest.java. The check returns early unless squadSize == 7. 9 *IT.java files are tracked, the same nine CLAUDE.md names. No test was added with a null squad size. The LLM verifier observed all of this."
    why_human: "Judgment-tier prohibition. Per ADR-550 D4 an LLM verdict on it is non-authoritative and must not be silently absorbed into a pass."
---

# Phase 120: Import Guard for Non-9v9 Tournaments Verification Report

**Phase Goal:** A manager can no longer silently store a 9v9 SubTime export's roles under a 7v7 tournament. The import is refused loudly before anything is written, and a genuine 7v7 import behaves exactly as it does today.
**Verified:** 2026-10-15T12:55:30Z
**Status:** human_needed. All 10 truths verified. The only open items are the two judgment-tier prohibitions, which the contract does not let an LLM verdict close.
**Re-verification:** No. This is the initial verification.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / IMPT-19: a confirm into a 7v7 tournament with a 9v9 signature returns a 400. The message names the tournament's format (7v7) and says to pick a 9v9 tournament. The format text is derived from `squadSize + "v" + squadSize`. | ✓ VERIFIED | `CsvImportService.java` `reject9v9ColumnsInA7v7Tournament` throws `ResponseStatusException(BAD_REQUEST, "...but the tournament is " + squadSize + "v" + squadSize + " — pick a 9v9 tournament and import again.")`. `assertExactBadRequest` checks the exact reason. The tests pass (62/62). |
| 2 | Reference cases: the Princeton 1-3-2-3 header is refused on LF in create and in attach mode. The committed `test-game-9v9-1323.csv`, confirmed unedited, is refused on RF (Caspian RF 15 precedes Silas LF 26). The 1-2-1-2-2-1 header is refused on LF. | ✓ VERIFIED | `confirm_7v7_9v9ExportColumns_isA400BeforeAnyWrite[1..3]` and `confirm_1323FixtureInto7v7_isRefusedOnItsFirstLfOrRfMinute` pass. I checked the fixture: the first non-zero LF/RF in row order is Caspian RF 15. Independent red-check: with the call removed from `confirm` in a scratch worktree, all 4 of these tests went red. |
| 3 | SC2: the refusal comes before any write in create and attach mode. There is no match save, no stat save, no CSV_IMPORT wipe and no event wipe. | ✓ VERIFIED | Code order: the call sits directly after `rejectColumnsOfTheOtherFormation` and before `Match match;` and the first `matchRepository.save`. Step 1 before it is a read (`existsByMatchIdAndSource`). `posMinRepository` is injected but never called, so position minutes are written only through the stat cascade. `verifyNothingWritten()` asserts `never()` on all four writes, and strict Mockito stubs cover both modes. |
| 4 | SC3 / IMPT-20: the real 7v7 export (GK,LB,RB,LM,CM,RM,ST) imports into a 7v7 tournament exactly as before. The signature was chosen against the real columns and a unit test pins it. | ✓ VERIFIED | `confirm_real7v7ExportColumns_importsWithThe7v7Translation` saves GK,LCB,RCB,LM,CM,RM,ST with the same minutes. That is the same translation the removed formatMatrix 7 row asserted for those labels. The tracked real 7v7 fixture `test-game.csv` uses only CM,GK,LB,LM,RB,RM,ST (grep). Independent red-check b (adding ST to the set) turned exactly this test red. |
| 5 | D-120-01: zero-minute LF/RF never trips the check. | ✓ VERIFIED | `pm.minutes() > 0` predicate. `confirm_7v7_zeroMinuteLfAndRf_isNotRefused` passes and saves `{GK: 60}`. (See Anti-Patterns, WR-01 on negative minutes.) |
| 6 | D-120-02: the signature is exactly LF and RF. It is not CB, not CB+CF and not a column count. | ✓ VERIFIED | `COLUMNS_ONLY_A_9V9_EXPORT_HAS = Set.of("LF", "RF")`. No count logic exists. |
| 7 | D-120-03: 9v9 and 11v11 confirms are untouched. The 9 and 11 rows still save their Phase 116/117 maps. | ✓ VERIFIED | `if (squadSize != 7) return;`. formatMatrix rows 9 and 11 and formationMatrix rows (9, 1-3-2-3) and (11, null) pass with LF/RF present. Independent red-check c (`squadSize == 9` return) turned exactly the two 11 rows red. |
| 8 | D-120-04: the size is read through confirm's existing `effectiveSquadSize`, so NULL counts as 7 with no new code. | ✓ VERIFIED | The check receives the `squadSize` from `int squadSize = PositionLabelTranslator.effectiveSquadSize(tournament.getSquadSize());`. It does not read the size a second time. |
| 9 | The overturned tests are amended, not deleted wholesale. These are formatMatrix 7/NULL, formationMatrix (7,null)/(null,null), and nonNineVNine LF 7 changed to LB 7, which saves LCB 7. | ✓ VERIFIED | Test diff vs `c25fc080`: rows removed with explanatory comments, the 9 and 11 rows kept, and `confirm_nonNineVNine_storesNoFormation` now asserts `{CM: 5, LCB: 7}` with formation null. |
| 10 | SC4: `cd backend && mvn -B verify` is green with all nine ITs. | ✓ VERIFIED | Run by this verifier on HEAD `041a1da5`: BUILD SUCCESS. Surefire 201/0/0/0, Failsafe 101/0/0/0. All nine ITs ran (MatchControllerIT, V17MatchFormationMigrationIT, PlayerControllerIT, PlayerViewControllerIT, PlayerViewDeactivatedResolutionIT, AggregateStatsControllerIT, V16PositionRewriteMigrationIT, TournamentControllerIT, V13BackfillMigrationIT). |

**Score:** 10/10 truths verified (0 present, behavior-unverified)

### Prohibitions

| # | Prohibition | Tier | Disposition | Evidence |
|---|-------------|------|-------------|----------|
| 1 | MUST NOT refuse a 9v9 or 11v11 import on LF/RF minutes | test | ✓ verified (wired enforcement) | The formatMatrix and formationMatrix rows 9 and 11 carry LF/RF and pass. Red-check c, run independently, turns them red. |
| 2 | MUST NOT change files other than CsvImportService.java and CsvImportServiceTest.java under backend/ or frontend/ | test | ✓ verified (deterministic observation) | `git diff c25fc080 --stat -- backend frontend` shows 2 files. There are no changes to PositionLabelTranslator, CsvParser, the controller, the DTO, the fixtures, any migration or the frontend. |
| 3 | MUST NOT infer, switch or store a format from the CSV's columns | judgment | non-authoritative LLM verdict: holds. **unverified-prohibition, human review recommended** | The method is an early return plus a throw. It changes no state. |
| 4 | MUST NOT add an 11v11 guard, a NULL test, a new IT or a check over the check | judgment | non-authoritative LLM verdict: holds. **unverified-prohibition, human review recommended** | There are 2 changed files and 9 tracked `*IT.java` (unchanged). The check is 7-only, and no null-size test was added. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` | `COLUMNS_ONLY_A_9V9_EXPORT_HAS`, `reject9v9ColumnsInA7v7Tournament`, one call in `confirm` | ✓ VERIFIED | Exists, substantive (a real loop and throw), and wired (called once in `confirm`). |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` | The D-120-07 matrix, the fixture case, the IMPT-20 pin, the zero-minute case, the amended tests | ✓ VERIFIED | All named tests are present and ran in the Surefire report. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `CsvImportService.confirm` | `reject9v9ColumnsInA7v7Tournament` | one call after `rejectColumnsOfTheOtherFormation`, before the first save | WIRED | `reject9v9ColumnsInA7v7Tournament(req.players(), squadSize);` sits directly before `Match match;`. Removing it reds 4 tests. |
| `reject9v9ColumnsInA7v7Tournament` | `PositionLabelTranslator.effectiveSquadSize` | confirm's `squadSize` | WIRED | Passed as an argument from `int squadSize = PositionLabelTranslator.effectiveSquadSize(tournament.getSquadSize());`. |
| the 400 reason | ImportDialog confirm error paragraph | GlobalExceptionHandler JSON | WIRED | `GlobalExceptionHandler.handleResponseStatus` returns `{error: reason}`. `CsvImportController.confirm` calls the service directly. `importsApi.confirm` passes the response to `handleResponse`, which throws `ApiError(status, body.error)`. `ImportDialog.tsx:438/470` renders `confirmMutation.error?.message`. The frontend is unchanged. |

### Data-Flow Trace (Level 4)

Not applicable. No rendered dynamic data was added. The only new user-visible output is the 400 reason, and that chain is traced under Key Links.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase test class green | `mvn -B -q test -Dtest=CsvImportServiceTest` | Tests run: 62, Failures: 0, Errors: 0 | ✓ PASS |
| Guard is what makes the refusal tests pass | scratch worktree, call removed, same test class | 4 failures: `isA400BeforeAnyWrite[1..3]`, `1323FixtureInto7v7` | ✓ PASS (red as expected) |
| Signature pinned against real 7v7, and 11v11 unguarded | scratch worktree, `Set.of("LF","RF","ST")` plus `if (squadSize == 9) return;` | 3 errors: `real7v7ExportColumns`, `savesTheFormatTranslatedRole[2]`, `savesTheFormationTranslatedRole[2]` | ✓ PASS (red as expected) |
| Full gate | `cd backend && mvn -B verify` (once) | BUILD SUCCESS, 201 + 101, 9 ITs | ✓ PASS |

The scratch worktree was removed afterwards (`git worktree list` shows main only). The main tree's `git status --porcelain` is empty.

### Probe Execution

Not applicable. The phase declares no probes, and it is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| IMPT-19 | 120-01 | A 7v7 confirm with a 9v9 signature is refused with a 400 before any write. The message names the format and says to pick a 9v9 tournament. | ✓ SATISFIED | Truths 1–3 |
| IMPT-20 | 120-01 | A real 7v7 export still imports unchanged, and the signature is pinned by a unit test against the real 7v7 columns | ✓ SATISFIED | Truth 4 |

There are no orphaned requirements. REQUIREMENTS.md maps only IMPT-19 and IMPT-20 to Phase 120, and the plan claims both.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| CsvImportService.java and Test (diff) | n/a | TBD/FIXME/XXX/TODO/HACK/placeholder | none | No debt markers in the added lines |
| CsvImportService.java | ~305 | Review WR-01: guard skips `minutes <= 0`, translator skips only `== 0` | ℹ️ Info (non-blocking) | A hand-edited negative LF/RF cell gets past the guard and is stored as LCM/RCM. This does not defeat the goal, which concerns SubTime exports: SubTime never emits negative minutes, so only a deliberate hand edit reaches this path. Under CLAUDE.md calibration rule 1 that is out of the threat model. The fix is one operator (`!= 0`), so the call is the operator's. The Javadoc sentence "Zero-minute entries are skipped, as translatePositionMinutes skips them" is slightly inexact for the same reason. That is a cheap prose fix, exempt under calibration rule 2. |
| CsvImportService.java | ~309 | Review IN-01: "pick a 9v9 tournament" reads oddly in attach mode | ℹ️ Info | This is D-120-06's locked wording, so it does not affect the goal. |
| CsvImportServiceTest.java | 447–456, 722–732 | Review IN-02: confirm-level NULL-as-7 coverage removed with the LF/RF rows | ℹ️ Info | The unit-level `PositionLabelTranslatorTest` still covers `effectiveSquadSize(null)`. D-120-04 deliberately adds no NULL test. |

### Human Verification Required

#### 1. Judgment-tier prohibition: the check never infers or switches the format

**Test:** Read `reject9v9ColumnsInA7v7Tournament` and the three lines before it in `confirm`.
**Expected:** The method only returns early or throws. The size comes from the tournament and the formation from `resolveFormation`. The CSV never changes either one.
**Why human:** The prohibition is judgment-tier, so an LLM verdict is non-authoritative (ADR-550 D4). The verifier's read is that it holds.

#### 2. Judgment-tier prohibition: no 11v11 guard, NULL test, new IT or check over the check

**Test:** `git diff c25fc080 --stat -- backend frontend` and `git ls-files backend/src/test/java | grep -c IT.java`.
**Expected:** The diff lists 2 files and the IT count is 9.
**Why human:** The prohibition is judgment-tier, as above. The verifier observed 2 files and 9 ITs.

Optional, not required by any truth: in `/gsd-verify-work`, confirm the Princeton CSV into a 7v7 tournament and watch the dialog show the message. The route was already proven for the D-117-14 400 in 117-06, and this phase made no frontend change.

### Gaps Summary

There are no gaps. The guard exists, it is wired before the first write in both modes, and it fires only for an effective size of 7 on non-zero LF/RF minutes. The real 7v7 column set imports unchanged. Each of those properties is pinned by a test that I made go red with an independent mutation. The full `mvn -B verify` gate is green with all nine ITs. The status is `human_needed` solely because the contract routes the two judgment-tier prohibitions to a human. On the evidence above, both hold. Review WR-01 (negative minutes) is recorded as a non-blocking operator decision, not a gap.

---

_Verified: 2026-10-15T12:55:30Z_
_Verifier: Claude (gsd-verifier)_
