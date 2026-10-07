---
phase: 117-formation-aware-9v9-import
verified: 2026-10-07T16:05:00Z
status: human_needed
score: 13/13 must-haves verified
covered_files:
  - .planning/phases/117-formation-aware-9v9-import/117-01-PLAN.md
  - .planning/phases/117-formation-aware-9v9-import/117-01-SUMMARY.md
  - .planning/phases/117-formation-aware-9v9-import/117-02-PLAN.md
  - .planning/phases/117-formation-aware-9v9-import/117-02-SUMMARY.md
  - .planning/phases/117-formation-aware-9v9-import/117-03-PLAN.md
  - .planning/phases/117-formation-aware-9v9-import/117-03-SUMMARY.md
  - .planning/phases/117-formation-aware-9v9-import/117-04-PLAN.md
  - .planning/phases/117-formation-aware-9v9-import/117-04-SUMMARY.md
  - .planning/phases/117-formation-aware-9v9-import/117-CONTEXT.md
  - backend/src/main/java/com/futbold/csvimport/CsvImportDto.java
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java
  - backend/src/main/java/com/futbold/match/Match.java
  - backend/src/main/java/com/futbold/match/MatchDto.java
  - backend/src/main/java/com/futbold/match/MatchService.java
  - backend/src/main/resources/db/migration/V17__add_match_formation.sql
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  - backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java
  - backend/src/test/java/com/futbold/match/MatchControllerIT.java
  - backend/src/test/java/com/futbold/match/V17MatchFormationMigrationIT.java
  - backend/src/test/resources/csvimport/test-game-9v9-1323.csv
  - frontend/src/features/import/ImportDialog.test.tsx
  - frontend/src/features/import/ImportDialog.tsx
  - frontend/src/types/import.ts
  - frontend/src/types/match.ts
covered_digest: "v2:sha256:62a1b2b0b44b36eacf2f4a2dd862d587753ed0e01aafd8f717220f07f3bf9242"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Operator decision on code-review finding WR-01 (117-REVIEW.md, disposition still 'open'): in create mode, a 1-3-2-3 SubTime export confirmed with the Formation picker left on its default is accepted with no error and stores 1-2-1-2-2-1 roles (Theo LCB, Milo LM/RM unmerged, Silas LCM). Choose one: (a) accept it as a NAMED RESIDUAL, recorded in 117-CONTEXT.md, or (b) approve the phase's one gap-closure round to add the CSV-signature check. That check rejects CB/CF minutes under 1-2-1-2-2-1 and CM/ST minutes under 1-3-2-3 with a 400 naming the Formation picker."
    expected: "A recorded decision. If (b), ROADMAP criterion 3's wording ('importing the same CSV under each formation stores different roles') and confirm_1323FixtureRoundTrip_storesDifferentRolesPerFormation must be amended in the same round, because the fix makes the mismatched half of that round trip a 400."
    why_human: "This is a scope decision, not a code defect against the contract. The current behavior is what criterion 3 literally requires and what its test pins. It also leaves open the 'forgotten switch silently stores wrong roles' accident that D-117-01 named when it rejected Option A, so only the operator can trade one against the other (CLAUDE.md calibration rules 1 and 2)."
---

# Phase 117: Formation-Aware 9v9 Import Verification Report

**Phase Goal:** A manager importing a 9v9 SubTime CSV can say which formation the team played, and the position minutes land under that formation's roles with no hand-editing of the CSV. The phase opens with an options assessment and an operator decision, and builds only the option the operator picks.
**Verified:** 2026-10-07T16:05:00Z
**Status:** human_needed (all 13 truths verified; one open code-review warning needs an operator decision)
**Re-verification:** No. This is the initial verification.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / IMPT-17: an options assessment exists, weighing a picker against alternatives and saying where translation applies. The operator's pick is recorded in CONTEXT before any import code changed. | ✓ VERIFIED | 117-CONTEXT.md D-117-01 has a four-option table (A–D), records Option B as chosen, and gives the reasons C/D and A were ruled out. The "Where translation applies" paragraph cites D-116-01 (confirm-time). The CONTEXT commit `cdb6dd22` (2026-10-07 09:44) predates the first code commit `95a4ce24` (10:51). Only Option B was built. Nothing in the tree adds a tournament-level formation (C/D). |
| 2 | SC2: the manager can choose the formation in the import flow for 9v9. 1-2-1-2-2-1 is the default and its result is exactly Phase 116's (LF/RF→LCM/RCM, LB/RB→LCB/RCB, CM→CDM). | ✓ VERIFIED | `ImportDialog.tsx:315-332` renders a shadcn Select fed from `FORMATIONS`/`FORMATION_LABELS` (`types/match.ts`), with the label `1-2-1-2-2-1 (default)`. `PositionLabelTranslator.translate` with a non-1-3-2-3 formation gives LCM/RCM, LCB/RCB and CDM, the same as before. `confirm_9v9FixtureRoundTrip_savesTheFormatTranslatedRoles` still holds its Phase 116 expected maps: the diff since `aeebd840` removed only constructor-arity lines from the test. The only change outside 1-3-2-3 is CF→ST (D-117-07), and no real CSV carries CF outside 1-3-2-3. |
| 3 | SC3: under 1-3-2-3, LF/RF→LW/RW plus the other pinned differences, and the same unedited CSV stores different roles under each formation. | ✓ VERIFIED | Translator: under 1-3-2-3, LF→LW, RF→RW, LB/RB are kept, CM is kept, LM/RM→CM and CF→ST, which matches the D-117-04 table. The unit test `confirm_1323FixtureRoundTrip_storesDifferentRolesPerFormation` asserts two different exact maps from one fixture. **Independent real-DB read-back** (verifier's own read-only `psql` on futbold_demo): match 10 (`1-2-1-2-2-1`) has Theo LCB 40/CB 20, Milo LM 22/RM 18, Silas LCM 26/ST 24. Match 11 (`1-3-2-3`) has Theo LB 40/CB 20, Milo CM 40, Silas LW 26/ST 24. |
| 4 | SC4: a 7v7 import is unchanged (formation does not affect it). In create mode the formation applies once the tournament is known. The flow is usable at 360–390px in a real browser. | ✓ VERIFIED | `showFormation = formatSquadSize === 9`, and `formation: showFormation ? formation : undefined`, so 7v7 gets no field and sends nothing. The backend 400s on a formation for a non-9v9 match and ignores the formation unless squadSize is 9. Real DB: match 12 (Seven-a-side Check, 7v7) has formation NULL and the same roles as the default 9v9 map (LCB/RCB/LCM/RCM). Translation happens in `confirm` after the tournament/match is resolved (`CsvImportService.java` resolve-then-write block). Layout: plan 04 drove real Chrome through same-origin iframes at 360×640 and 390×640 in both modes and recorded the rects verbatim. The field is inside the dialog, there is no horizontal scroll (dialog sW=cW), the listbox is in the viewport, and the footer is reachable (Cancel b535 < 640). |
| 5 | SC5: `mvn -B verify` and the frontend lint/test/build pass; V17 carries the stored formation. | ✓ VERIFIED | **Re-run by verifier** in a clean scratch worktree at HEAD `dcb60730`: `mvn -B verify`. Surefire `Tests run: 190, Failures: 0`, Failsafe `Tests run: 96, Failures: 0`, `BUILD SUCCESS`, with all **9** ITs listed, including `V17MatchFormationMigrationIT`. Frontend run in place: `npm run lint` exit 0; `npm run test` 47 files / **604 passed**; `npm run build` exit 0. The migration is `V17__add_match_formation.sql`. |
| 6 | D-117-02: V17 adds a nullable, CHECK-constrained `matches.formation`, and backfills exactly the 9v9 matches. | ✓ VERIFIED | The SQL is two statements (an ALTER with the `matches_formation_check` IN two values, and an UPDATE … FROM tournaments with `COALESCE(squad_size,7)=9`). `V17MatchFormationMigrationIT` passed in the verifier's run. Real DB: every 9v9 match (1–5, 7) reads `1-2-1-2-2-1` and the 7v7 match 8 reads NULL. The dev DB is still at version 15. |
| 7 | D-117-03 / D-117-11 support: the match API returns `formation`, and the match form can neither set nor clear it. | ✓ VERIFIED | `MatchDto.MatchResponse.formation` is mapped from `m.getFormation()` in `MatchService`. `CreateMatchRequest`/`UpdateMatchRequest` are unchanged in the diff. `MatchControllerIT#matchResponse_carriesStoredFormation_andTheMatchFormNeverChangesIt` is green in the verifier's run (23/23). |
| 8 | D-117-12/13: the formation is resolved before the first write (request value, else the stored value, else the default; NULL outside 9v9). Unknown values and non-9v9 values are 400s. | ✓ VERIFIED | `resolveFormation` is called before any `save` in `confirm`. Tests are green in the verifier's run: `confirm_rejectsAnUnknownFormation`, `confirm_rejectsAFormationForANonNineVNineMatch`, `confirm_attach_noFormation_keepsTheStored1323`, `confirm_attach_noFormation_nothingStored_storesTheDefault`, `confirm_nonNineVNine_storesNoFormation`. Plan 02 red-check c (drop the stored step → red) is recorded. |
| 9 | D-117-06: under 9v9 1-3-2-3, exactly one LM+RM pair sums into CM; every other collision stays a 400. | ✓ VERIFIED | `translatePositionMinutes` has the `lmRmPair && mergedCodes.add(code)` guard, scoped to squadSize 9 and 1-3-2-3. Tests `confirm_1323_sumsOnePlayersLmAndRmIntoOneCm`, `confirm_1323_cmAlongsideLmOrRmIsStillA400` and `confirm_defaultFormation_lmAndRmStaySeparate` are green. Real DB: Milo has CM 40 on match 11. |
| 10 | D-117-07: CF→ST in every format and formation. | ✓ VERIFIED | `case "CF" -> "ST"` is unconditional. It is covered by the PositionLabelTranslatorTest matrix (73 cases, green). |
| 11 | D-117-09/11 frontend: the picker shows only for 9v9; attach mode opens on the stored formation; a selection change discards the pick; the request carries formation only while the field is rendered. | ✓ VERIFIED | `ImportDialog.tsx` derives `showFormation` and `formation` at render, and four `setFormationChoice(null)` sites (the reset effect and three handlers) clear the pick. The reset effect keeps `[open]`. The 12 tests in `ImportDialog.test.tsx` cover 7v7/11v11/NULL absence, attach stored `1-3-2-3`, attach null, tournaments never resolving, and pick discard. All are green in the verifier's run. |
| 12 | A rejected confirm (collision 400) rolls back as a unit: no formation change and no position-row change. | ✓ VERIFIED | Formation 400s fire before any write (truth 8; unit tests verify `never()` saves). For the collision 400 inside the write loop, `confirm` is `@Transactional` and `ResponseStatusException` is unchecked. Plan 04 observed the 400 in the real app. The **verifier's own read-back** of match 10 (the rollback target) shows formation still `1-2-1-2-2-1`, all 8 players with their default-formation rows intact, and import_log count 1. Had the attach-mode `setFormation`/wipe committed, this read-back would show `1-3-2-3` or missing rows. |
| 13 | Re-importing the same CSV under the same formation is idempotent. | ✓ VERIFIED | The unit test `confirm_attach_sameRequestTwice_storesTheSameRowsAndFormation` is green. Real DB: match 11's import_log count is 2 (the re-import ran) and its rows equal the expected 1-3-2-3 set exactly. |

**Score:** 13/13 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `backend/src/main/resources/db/migration/V17__add_match_formation.sql` | Nullable formation column, 9v9 backfill | ✓ VERIFIED | Two statements; applied on futbold_demo (version 17) |
| `backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java` | `translate(label, squadSize, formation)`, D-117-04 table | ✓ VERIFIED | Single site; the 2-arg overload is gone |
| `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` | resolveFormation, carve-out, stores formation | ✓ VERIFIED | Wired into both the create (`.formation(formation)`) and attach (`setFormation`) paths |
| `backend/src/main/java/com/futbold/csvimport/CsvImportDto.java` | `ConfirmRequest.formation` | ✓ VERIFIED | Last record component |
| `backend/src/main/java/com/futbold/match/{Match,MatchDto,MatchService}.java` | Entity field + response field | ✓ VERIFIED | Read-only on the API |
| `backend/src/test/java/com/futbold/match/V17MatchFormationMigrationIT.java` | Exact per-match backfill | ✓ VERIFIED | Ran in Failsafe (9th IT) |
| `backend/src/test/resources/csvimport/test-game-9v9-1323.csv` | 1-3-2-3 fixture | ✓ VERIFIED | Header `GK,LB,CB,RB,LM,RM,LF,CF,RF`; Milo carries LM+RM |
| `frontend/src/features/import/ImportDialog.tsx` | Formation Select, 9v9-only | ✓ VERIFIED | Imports constants from `types/match.ts`; no literal formation strings |
| `frontend/src/features/import/ImportDialog.test.tsx` | Picker behavior tests | ✓ VERIFIED | 12 tests, green |
| `frontend/src/types/{match,import}.ts` | `FORMATIONS`, `Match.formation`, `ConfirmRequest.formation` | ✓ VERIFIED | `CreateMatchDto`/`UpdateMatchDto` untouched |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| ImportDialog picker | `POST /api/import/confirm` | `formation: showFormation ? formation : undefined` in the ConfirmRequest | ✓ WIRED | The same predicate gates both the render and the payload |
| `ConfirmRequest.formation` | `PositionLabelTranslator.translate` | `resolveFormation` → `translatePositionMinutes(..., formation, ...)` | ✓ WIRED | Real DB shows different roles per formation |
| `CsvImportService.confirm` | `matches.formation` | `Match.builder().formation()` / `setFormation()` + save | ✓ WIRED | futbold_demo matches 10/11/12 store `1-2-1-2-2-1` / `1-3-2-3` / NULL |
| `matches.formation` | ImportDialog attach default | `MatchResponse.formation` → `selectedMatch?.formation` | ✓ WIRED | MatchControllerIT and the attach-stored test are green; plan 04 saw the attach trigger read `1-3-2-3` in real Chrome |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| ImportDialog Formation trigger (attach) | `selectedMatch.formation` | `GET /api/matches` → `Match.formation` column | Yes (futbold_demo match 11 = `1-3-2-3`) | ✓ FLOWING |
| Stored position minutes | `translated` | CSV labels × `resolveFormation` result | Yes (verifier's DB read-back) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Backend unit + IT gate | `mvn -B verify` (clean scratch worktree at HEAD, to avoid a devtools restart of the running :8080 backend) | 190 unit / 96 IT, 0 failures, BUILD SUCCESS, 9 ITs ran | ✓ PASS |
| Frontend gate | `npm run lint && npm run test && npm run build` | lint 0; 604/604; build 0 | ✓ PASS |
| Real-DB formation storage | read-only `psql futbold_demo` over matches 1–12 | 9v9 backfilled, 7v7 NULL, 10=`1-2-1-2-2-1`, 11=`1-3-2-3`, 12=NULL | ✓ PASS |
| Real-DB per-formation roles | read-only `psql` over `player_match_position_minutes` for matches 10–12 | Different role sets per formation; 7v7 equal to default; Milo CM 40 on match 11 | ✓ PASS |
| Dev DB untouched | `psql futbold` max flyway version | 15 | ✓ PASS |

### Probe Execution

Step 7c: SKIPPED. The phase declares no `probe-*.sh` scripts, and it is not a migration-tooling phase in the probe sense. Its V17 migration is covered by a Failsafe IT, which ran above.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| IMPT-17 | 117-01, 117-02 | Options assessed, and the operator picks before any build | ✓ SATISFIED | Truth 1 (D-117-01 table, pick recorded, commit ordering) |
| IMPT-18 | 117-01, 117-02, 117-03, 117-04 | 9v9 formation choice; labels translate per role map; 1-2-1-2-2-1 default = D-96-04 behavior; 1-3-2-3 LF/RF→LW/RW | ✓ SATISFIED | Truths 2–4, 8–11; real-DB read-back |

No orphaned requirements: REQUIREMENTS.md maps only IMPT-17 and IMPT-18 to Phase 117, and both appear in plan frontmatter.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| (all phase-modified source files) | — | `TBD`/`FIXME`/`XXX`/`TODO`/`HACK` | — | None found |
| `CsvImportService.java` | ~251–271 | Formation never cross-checked against the CSV's own column set (review WR-01) | ⚠️ Warning | Accident-class silent mis-labelling on a forgotten picker switch. Routed to an operator decision; see below |
| `TournamentService.java` | ~74 | A squad-size edit away from 9 leaves a stale `matches.formation` (review IN-01) | ℹ️ Info | Not displayed anywhere yet (display is deferred). The next non-9v9 re-import clears it |
| `CsvImportService.java` | ~211–217 | 1-3-2-3 collision 400 advises editing the CSV (review IN-02) | ℹ️ Info | The message wording can steer the operator toward a CSV hand-edit |

### Plan 04 check-4 wording: resolved here, not routed to UAT

Plan 04's check 4 says the dialog height drops "by the Formation block's own height (within 1px)". The measured drop is 106px, against a 90px border box. The Formation block is a non-first child of `<div className="space-y-4">` (`ImportDialog.tsx:252`). Tailwind's `space-y-4` gives each non-first child a 16px `margin-top`, so removing the block removes its 90px box plus its 16px margin, which is exactly 106. Plan 04 also recorded that the fields above it keep their offsets (59/129/199) at both widths in both modes. The plan's intent, that only the block's own space disappears, is met. The 16px is the plan's border-box versus margin-box wording, not a behavior question, so it does not belong in human_verification.

### Assessment of WR-01 against the phase contract

WR-01 does **not** contradict the phase goal or any ROADMAP criterion as written:

- The goal is that the manager "can say which formation". When the manager does say it, the minutes land under that formation's roles (truth 3).
- Criterion 3 requires that "importing the same CSV under each formation stores different roles". That is exactly the behavior WR-01's proposed fix would turn into a 400 for the mismatched half. `confirm_1323FixtureRoundTrip_storesDifferentRolesPerFormation` pins it, and so does the real-DB match pair 10/11.

It is still a real accident-class residual. It runs against the reasoning in D-117-01. Option A was rejected because "a forgotten switch silently stores the wrong roles", and Option B closes that only for **re-imports** (the picker starts on the stored value). On a **first** import in create mode the picker always starts on `1-2-1-2-2-1`, so the same silent outcome is open. Every first 1-3-2-3 import reaches it. The CSV header discriminates the formations (`CB`/`CF` appear only in 1-3-2-3 exports; `CM`/`ST` only in 1-2-1-2-2-1 exports), so the check needs no new input.

Under CLAUDE.md calibration rule 1, this is an accident, not sabotage, so a guard here is the kind the rules allow. Rule 2 permits exactly one gap-closure round. Whether to spend it on this, and amend criterion 3's wording, or record WR-01 as a named residual is the operator's call. The verifier did not resolve it.

### Human Verification Required

#### 1. WR-01 disposition (operator decision)

**Test:** Read 117-REVIEW.md WR-01, then choose one:
- (a) Record it in 117-CONTEXT.md as a named residual.
- (b) Approve a gap-closure round that adds the CSV-signature 400 and amends criterion 3 and its round-trip test.

**Expected:** 117-REVIEW-DISPOSITION.md shows WR-01 as `fixed` or `deferred`/accepted with a reason, not `open`.
**Why human:** This is a scope trade-off between the literal criterion 3 and the fail-loud norm D-117-01 invoked. Code inspection cannot decide it.

### Gaps Summary

None. All 5 ROADMAP success criteria and the 8 additional plan-level truths are verified against the code. The verifier re-ran both test gates and read futbold_demo directly. IN-01 and IN-02 are informational and need no action to close the phase. The only reason this report is not `passed` is the open WR-01 warning, which needs an operator disposition.

---

_Verified: 2026-10-07T16:05:00Z_
_Verifier: Claude (gsd-verifier)_
