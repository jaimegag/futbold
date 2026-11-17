---
phase: 138-import-dialog-phone-fit
verified: 2026-11-17T22:58:00Z
status: human_needed
score: 22/23 must-haves verified
covered_files:
  - .planning/phases/138-import-dialog-phone-fit/138-01-PLAN.md
  - .planning/phases/138-import-dialog-phone-fit/138-01-SUMMARY.md
  - .planning/phases/138-import-dialog-phone-fit/138-02-PLAN.md
  - .planning/phases/138-import-dialog-phone-fit/138-02-SUMMARY.md
  - .planning/phases/138-import-dialog-phone-fit/138-BROWSER-CHECK.md
  - .planning/phases/138-import-dialog-phone-fit/138-REVIEW-DISPOSITION.md
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java
  - backend/src/test/java/com/futbold/csvimport/CsvImportReimportParseIT.java
  - frontend/src/features/import/ImportDialog.test.tsx
  - frontend/src/features/import/ImportDialog.tsx
  - frontend/src/features/import/ImportPreviewTable.test.tsx
  - frontend/src/features/import/ImportPreviewTable.tsx
covered_digest: "v4:sha256:865733681f333b09034715e21af35881c71c928965ff164d118f605025b3e8eb"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Privacy prohibition (138-02, judgment tier). Confirm that the browser check ran only on the synthetic futbold_demo data and a fabricated CSV, and that no player name, screenshot or DOM dump went into the repo."
    expected: "You accept the record. Its Setup section quotes SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo from ps eww, it holds no names, images or markup, and the verifier's scan of all 18 phase-changed files found 0 hits against the 186 local real-name expressions."
    why_human: "Judgment-tier prohibition. The verifier's verdict (satisfied) is non-authoritative, and the servers and futbold_demo were torn down by design, so the datasource binding at check time cannot be re-observed. Flag: unverified-prohibition, human review recommended."
  - test: "Match Date field at 360px. On the create-mode preview step at 360x800 (http://localhost:5173/import, New Import, pick a tournament, upload any CSV, Upload & Preview), look at the Match Date input in the two-column Opponent / Match Date grid."
    expected: "The full date and the calendar icon show inside the input, with nothing clipped."
    why_human: "Each grid column is about 134px at 360 (280px content, gap-3). The M harness measures element rects and scrollWidth, which cannot see clipping inside a date input's UA shadow tree. The record's in-session screenshot note covers only the card stack, not this field. The goal says nothing is cut off."
  - test: "IMPT-22 empty edge (138-01 backstop truth). Decide whether the zero-row and one-row name-matching cases need a test, or accept the backstop."
    expected: "Either accept it as a backstop (the card stack maps the same table.getRowModel().rows as the table body, and rowOptions adds no matched-player option when matchedPlayerName is null), or add a unit test rendering mappings=[] and a single row."
    why_human: "The truth is tagged verification: backstop. Presence and wiring never qualify, and no test or observed behavior exercises the empty or single-row case (insufficient_spec). The verifier tried a scratch test outside the repo, but vitest would not load a file from outside frontend/."
---

# Phase 138: Import Dialog Phone Fit Verification Report

**Phase goal:** On a 390px or 360px phone, the manager can import a SubTime CSV from the first field to Confirm. Every row of the name-matching step can be read and changed. The rest of the dialog sits inside the screen width, with no sideways scrolling and nothing cut off. The name-matching step restacks to fit and does not scroll sideways.
**Verified:** 2026-11-17T22:58:00Z
**Status:** human_needed
**Re-verification:** No. This is the initial verification.

## Goal Achievement

The goal is achieved in the code and in the measured browser record. Three human items remain: one is a judgment-tier privacy prohibition (flagged by policy), one is a narrow layout check on the date input that the harness cannot see, and one is a backstop edge with no test. None of them is a gap.

### Observable Truths

**Roadmap success criteria (the contract)**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC-1 | At 390 and 360, every name-matching row shows its CSV name, status and dropdown, and each dropdown can be opened and set to a player, Guest or Skip. There is no horizontal scroll and nothing is cut off. | ✓ VERIFIED | `ImportPreviewTable.tsx:147-177` renders an `md:hidden` card per row: name, `Badge`, meta line and `PlayerSelect`. The re-run plan verify (RECORD-OK) passes all 15 rows. At 390 and 360, `cards.n`, `oneTrigger` and `metaOk` are all 14, and `pageOverX`, `dlg.overX`, `out` and `spill` are 0. In list-open, `opts` is 14 with `optSpill` 0. The tracer test (run by name, passing) sets Skip, a player and Guest from the cards. |
| SC-2 | A long CSV name or a long player name stays inside its row: it wraps or ends in an ellipsis, and the status and dropdown stay on screen. | ✓ VERIFIED | The card name is `flex-1 min-w-0 wrap-anywhere` (`:159`). The picked label is an inner `span.truncate.block.min-w-0` (`:79`). Measured: `nameLinesMax` 3 at 390 and 4 at 360, `nameEll` 0, `badgeOut` 0, `badgeClipped` 0. `ellLong` is at least 1 in preview (the override case) and conflict (the auto-matched case), `ellDisplays` is `["block"]` and `ellOnButton` is 0. Tests A, B and C pass. |
| SC-3 | At 390 and 360, the rest of the dialog fits the screen width and scrolls only vertically: the opponent and date fields, the re-import warning, and Confirm and Cancel. | ✓ VERIFIED | `DialogContent` carries `max-h-[calc(100dvh-2rem)] overflow-y-auto` (`ImportDialog.tsx:258`), and the four step roots are `min-w-0 space-y-4`. Measured: the dialog is 358px at 390 and 328px at 360, all four edge values ≤ -16, `overflowY` auto, `foot.n` 2 and `foot.out` 0 in every state, including the warning and conflict rows. One narrow date-input check goes to human verification (see below). |
| SC-4 | Desktop looks and behaves as today. The lint, test and build gate passes, and no existing import test is deleted, skipped or weakened. | ✓ VERIFIED | At 1280: `dlg.w` 896, table `cols` 5, `trigW` [192] and `maxH` 288px. The verifier re-ran the gate: lint exit 0, `Test Files 53 passed`, `Tests 686 passed`, `built in 2.15s`. The `ImportDialog.test.tsx` diff changes only the `@testing-library/react` import line and appends tests. In `ImportPreviewTable.test.tsx`, only the third test's title and its two Phase 87 `toBeNull()` lines were replaced, by stronger split assertions (D-01, quoted in 138-01-SUMMARY). The skip, only and todo grep counts 0. |

**Plan 01 truths**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Below md, there is a card stack (`import-preview-cards` / `import-preview-card`). At md and up, the five-column table sits in a `hidden md:block max-h-72 overflow-y-auto border rounded` box with `w-48` triggers. | ✓ VERIFIED | `ImportPreviewTable.tsx:147,153,179-180,124`, rewritten D-04 test |
| 2 | Card shape: the name on the left wraps and is never ellipsized, the badge keeps `shrink-0`, line 2 reads `NN min · Starter/Sub`, and the dropdown is `w-full min-w-0`. | ✓ VERIFIED | `:156-173`; Test C asserts identity, then classes |
| 3 | The card and table dropdowns are one `PlayerSelect` over one `resolvedOverrides` entry and one `onOverrideChange`, and a card pick reaches the ConfirmRequest. | ✓ VERIFIED | Both halves render `PlayerSelect` with `override={resolvedOverrides[csvName]}` (`:120-125`, `:168-173`). The tracer test, run by name, passes: the table mirrors each card pick, and `req.players` equals the single picked player. |
| 4 | The closed label sits on an inner `truncate block min-w-0` span, never on the trigger button or the flex select-value span. | ✓ VERIFIED | `:79`; Tests A and B (negative identity assertions); browser `ellOnButton` 0 |
| 5 | Rule 2(b): a MATCHED row set to Skip or Guest still lists its matched player. | ✓ VERIFIED | `rowOptions` `:41-45`; Test D, run by name, passes |
| 6 | Dialog height cap at every width, footer not sticky, step roots `min-w-0`, `components/ui` byte-identical to the phase base. | ✓ VERIFIED | `git diff --quiet f0f074e6 HEAD -- frontend/src/components/ui` → UI_UNCHANGED. Footers sit inside each step div (`:367,462,494,514`). |
| 7 | No existing import test is deleted, skipped or weakened. | ✓ VERIFIED | Diff review above. Declaration counts are now 17 and 9: plan floors of 14 and 7, plus later rule 2(b) and review tests. |
| 8 | Ordering edge: the cards keep parse order. | ✓ VERIFIED | The cards map `table.getRowModel().rows` keyed by `row.id`. The rewritten D-04 test asserts that the card names equal the table body's first cells. |
| 9 | Empty edge (backstop): zero or one row renders zero or one card. | ? UNCERTAIN (insufficient_spec) | Present and wired (same row model), but the backstop tier needs observed behavior. Routed to human verification. |

**Plan 02 truths**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 10 | 15 rows (1280/390/360 × 5 states): no horizontal overflow, the dialog inside the viewport, `overflowY` auto, the footer reachable. | ✓ VERIFIED | The verifier re-ran the plan's RECORD-OK verify: 15/15 `ok` |
| 11 | Phones show 14 cards, each with one dropdown, a meta line, an unclipped badge, a full-width trigger and no inner scroll. 1280 keeps the table as today. | ✓ VERIFIED | Measurements rows. `innerScroll` is 0 on phones and 1 at 1280 (the 288px box). `trigDelta` is 0. |
| 12 | Walked from the first field to Confirm at each width: player, Guest and Skip set, AMBIGUOUS resolved, create Confirm done, conflict and warning reached, Overwrite and Import done at 360. | ✓ VERIFIED | Record line "Confirm completed": yes at all three widths, and Overwrite yes at 360. M rows prove each step was reached (`step` upload/preview/warning, `conflict` true). Independently backed by the tracer unit test. |
| 13 | Encoding edge: the 51-character CSV name wraps (`nameLinesMax` ≥ 2, `nameEll` 0), and the 45-character player name ellipsizes in both the override and auto-matched cases, on block, non-BUTTON elements. | ✓ VERIFIED | preview/conflict rows at 390 and 360 |
| 14 | Adjacency edge: the badge sits beside the long name without colliding, the open list stays inside the viewport, and no option spills. | ✓ VERIFIED | `badgeOut` 0, `badgeClipped` 0; list-open edges ≤ 0, `optSpill` 0 |
| 15 | Synthetic data: the backend is proven on futbold_demo, and the dataset shape matches the planned counts. | ✓ VERIFIED | The Setup section quotes the ps eww datasource line and the counts (14 rows, 5/1/8, 51/45/40 characters, 2 CSV_IMPORT and 10 MANUAL). The prohibition half is flagged below. |
| 16 | The record holds layout facts only. | ✓ VERIFIED | The verifier's grep found 0 synthetic-name hits (the only match was "otto" inside `bottomOut`), 0 markup tags and 0 image references. All 18 phase-changed files score 0 hits against the 186 local real-name expressions. |
| 17 | The widths are exactly 1280, 390 and 360, with 360 the narrowest. | ✓ VERIFIED | Measurements table |
| 18 | Teardown: futbold_demo dropped, `local/138` removed, seed scripts unchanged, ports restored. | ✓ VERIFIED | Re-ran TEARDOWN-OK and SEED_UNCHANGED. `psql -l` lists no futbold_demo, and nothing listens on :8080 or :5173. |
| 19 | Any failing row is fixed under rule 2(b) with a red-checked regression test, a green gate and re-measured rows, ending in Verdict: PASS. | ✓ VERIFIED | Three defects were fixed: `3c5fa427` (upload triggers `max-w-full` plus inner span; desktop CSV-name wrap) and `33f90e78` (attach re-import 500). Their tests are the upload-step trigger tests, Test E and `CsvImportReimportParseIT`, and the verifier re-ran the IT: `Tests run: 1, Failures: 0`. The pre-fix rows are kept. Verdict: PASS. |

**Score:** 22/23 truths verified (0 present-but-behavior-unverified; 1 insufficient_spec backstop routed to a human)

### Prohibitions

| Prohibition | Tier | Disposition |
|-------------|------|-------------|
| MUST NOT let the phone card and the desktop table hold or show different picks for one CSV row (138-01). | test | ✓ VERIFIED with wired enforcement. Structurally there is one `PlayerSelect` over one `resolvedOverrides[csvName]`. The tracer test asserts that each table trigger's text equals its card's, and checks the exact confirm payload. It passes, run by name. |
| MUST NOT put player names, screenshots or DOM dumps in the repo, open /import on the real database, or upload a real export (138-02). | judgment | **unverified-prohibition, human review recommended.** The verifier's non-authoritative verdict is that it was satisfied: the datasource line is recorded, the record holds no names, images or markup, and the real-name expression scan found 0 hits. The binding at check time cannot be re-observed after teardown. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/import/ImportPreviewTable.tsx` | `rowOptions`, `PlayerSelect`, card stack, table box | ✓ VERIFIED | 208 lines. Imported by `ImportDialog.tsx:14` and rendered at `:446-450`. |
| `frontend/src/features/import/ImportDialog.tsx` | Height cap, step-root `min-w-0`, gutter-preserving width | ✓ VERIFIED | The verifier probed `tailwind-merge`: the merged list keeps `max-w-[calc(100%-2rem)]` plus `sm:max-w-[min(56rem,calc(100%-2rem))]`. |
| `frontend/src/features/import/ImportDialog.test.tsx` | Tracer describe, upload-trigger tests, WR-01 gutter test | ✓ VERIFIED | Passing |
| `frontend/src/features/import/ImportPreviewTable.test.tsx` | Rewritten D-04 test, Tests A to E, IN-01 names test | ✓ VERIFIED | Passing |
| `backend/.../PlayerMatchStatRepository.java` + `CsvImportService.java` | Names-only JPQL `findPlayerNamesByMatchIdAndSource ... ORDER BY p.name` | ✓ VERIFIED | The old entity finder is removed with no other caller, and the service calls the new query at `:69`. |
| `backend/.../CsvImportReimportParseIT.java` | Re-import parse regression | ✓ VERIFIED | Re-run green, with a fresh failsafe report |
| `138-BROWSER-CHECK.md` | 15 rows, Verdict: PASS, Setup, Teardown | ✓ VERIFIED | RECORD-OK |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `ImportDialog.tsx` | `ImportPreviewTable.tsx` | `onOverrideChange={handleOverrideChange}` (`:449`) | ✓ WIRED |
| Table cell `PlayerSelect` | Card `PlayerSelect` | The same component and `rowOptions(m)`, with `triggerClassName` `w-48` vs `w-full min-w-0` | ✓ WIRED |
| `PlayerSelect` pick | `ConfirmRequest.players` | `handleOverrideChange` → `resolvedOverrides` → `handleConfirm` (`:144-157`) | ✓ WIRED (tracer test) |
| Browser record | Plan 01 test ids and dialog classes | The M harness reads `import-preview-*` and `[role=dialog]` | ✓ WIRED (measured values are non-null and coherent) |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| Card stack and table | `mappings` | `parseResult.playerMappings`, set from `useParseCsv` onSuccess (`ImportDialog.tsx:117`) | Yes (backend parse) | ✓ FLOWING |
| Dropdown value | `resolvedOverrides[csvName]` | `handleOverrideChange` state | Yes | ✓ FLOWING |
| Re-import warning list | `manuallyEditedPlayerNames` | JPQL names query (IT-proven) | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Frontend gate | `npm run lint && npm run test && npm run build` | exit 0 / 53 files, 686 tests / built | ✓ PASS |
| Card picks reach the payload, and the table mirrors them | `npx vitest run ImportDialog.test.tsx -t "sets a player, Guest and Skip from the phone cards"` | 1 passed | ✓ PASS |
| Skipped MATCHED row restorable | `npx vitest run ImportPreviewTable.test.tsx -t "D (rule 2(b))"` | 1 passed | ✓ PASS |
| Import feature suite | `npx vitest run src/features/import` | 4 files, 35 tests passed | ✓ PASS |
| Attach re-import parse | `mvn -B verify -Dit.test=CsvImportReimportParseIT` | Tests run 1, Failures 0 | ✓ PASS |
| Dialog class merge | node `twMerge(base, phaseClasses)` | gutter kept, `max-w-4xl` absent | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
|-------|---------|--------|--------|
| 138-02 RECORD-OK (the plan's own record parser) | the verify in `138-02-PLAN.md` Task 2 | 15/15 ok, RECORD-OK | PASS |
| 138-02 TEARDOWN-OK | the verify in `138-02-PLAN.md` Task 2 | TEARDOWN-OK | PASS |

No `scripts/*/tests/probe-*.sh` is declared for this phase.

### Requirements Coverage

| Requirement | Source plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| IMPT-22 | 138-01, 138-02 | Every name-matching row can be seen and operated at 390 and 360, with no horizontal scroll and nothing cut off | ✓ SATISFIED | SC-1 and SC-2; truths 1-5, 8, 10-14 |
| IMPT-23 | 138-01, 138-02 | The rest of the dialog fits the width, verified in a real browser | ✓ SATISFIED | SC-3; truths 6, 10, 12 |

Both IDs are claimed by both plans. REQUIREMENTS.md maps no other ID to Phase 138, so nothing is orphaned. The traceability rows still read `Pending`, which is expected until `phase.complete`.

### Anti-Patterns Found

None. The modified files have no TBD, FIXME, XXX, TODO or HACK markers. The `return null` hits in `ImportDialog.tsx` are pre-existing skip/guest logic in `handleConfirm`, not stubs.

### Notes

- **The UI-SPEC is waived (D-10).** The ui.safety-gate hook's "no UI-SPEC" block is the user's recorded decision, not a gap.
- **The "IMPT-23 unclassified" ledger row (138-02)** needs no edge category. Its realistic edges (a step taller than the screen, the warning list, the conflict buttons and the date grid at 360) are measured truths above.
- **Desktop differs from "today" in three intended ways, all defect fixes:** a long CSV name now wraps in its cell instead of overflowing the table, a picked label wider than `w-48` ends in an ellipsis, and each trigger gains an `aria-label` (IN-01). The shape, the 896px width, the 192px triggers and the 288px box are unchanged.
- **Scope beyond the four planned files**, all rule 2(b) or review fixes: the backend repository, service and IT, plus the `CLAUDE.md` IT count (ten → eleven).

### Human Verification Required

#### 1. Privacy prohibition (judgment tier, flagged)
**Test:** Read `138-BROWSER-CHECK.md` § Setup and § Teardown. Confirm you accept that the check ran on futbold_demo with a fabricated CSV.
**Expected:** The datasource line is present, and the record holds no names, images or markup.
**Why human:** A judgment-tier prohibition needs a human's resolution. The binding cannot be re-observed after teardown.

#### 2. Match Date input at 360px
**Test:** At 360x800 on `http://localhost:5173/import`, open New Import, pick a tournament, upload a CSV, then Upload & Preview. Look at the Match Date input.
**Expected:** The whole date and the calendar icon are visible, with nothing clipped inside the roughly 134px column.
**Why human:** The harness cannot see clipping inside a date input's shadow tree.

#### 3. IMPT-22 empty edge (backstop)
**Test:** Accept the backstop, or add a unit test for `mappings=[]` and a single row.
**Expected:** Zero cards and zero body rows, or one card with one dropdown.
**Why human:** A backstop-tier truth with no exercising test (insufficient_spec).

### Gaps Summary

There are no gaps. The phase goal is met in the code and in the 15-row browser record, which re-parses as all passing on the final commit `9b6f7fa6`. The frontend gate and the new backend IT were re-run green by the verifier. The status is `human_needed` only because of the flagged judgment-tier privacy prohibition, one date-input check the harness cannot observe, and one backstop edge.

---

_Verified: 2026-11-17T22:58:00Z_
_Verifier: Claude (gsd-verifier)_
