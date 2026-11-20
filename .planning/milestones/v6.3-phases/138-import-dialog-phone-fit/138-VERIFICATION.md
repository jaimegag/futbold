---
phase: 138-import-dialog-phone-fit
verified: 2026-11-18T16:10:00Z
status: passed
score: 29/29 must-haves verified
covered_files:
  - .planning/milestones/v6.3-phases/138-import-dialog-phone-fit/138-01-PLAN.md
  - .planning/milestones/v6.3-phases/138-import-dialog-phone-fit/138-01-SUMMARY.md
  - .planning/milestones/v6.3-phases/138-import-dialog-phone-fit/138-02-PLAN.md
  - .planning/milestones/v6.3-phases/138-import-dialog-phone-fit/138-02-SUMMARY.md
  - .planning/milestones/v6.3-phases/138-import-dialog-phone-fit/138-03-PLAN.md
  - .planning/milestones/v6.3-phases/138-import-dialog-phone-fit/138-03-SUMMARY.md
  - .planning/milestones/v6.3-phases/138-import-dialog-phone-fit/138-BROWSER-CHECK.md
  - .planning/milestones/v6.3-phases/138-import-dialog-phone-fit/138-REVIEW-DISPOSITION.md
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java
  - backend/src/test/java/com/futbold/csvimport/CsvImportReimportParseIT.java
  - frontend/src/features/import/ImportDialog.test.tsx
  - frontend/src/features/import/ImportDialog.tsx
  - frontend/src/features/import/ImportHistoryTable.test.tsx
  - frontend/src/features/import/ImportHistoryTable.tsx
  - frontend/src/features/import/ImportPreviewTable.test.tsx
  - frontend/src/features/import/ImportPreviewTable.tsx
covered_digest: "v4:sha256:9715afe65bb3f1b1ffb785a339af10dd0e11a8db733498340821f4e3211abd40"
covered_files_note: "138-UAT.md is left out on purpose: the human re-test below writes to it, and listing it would make this report stale the moment UAT test 4 is recorded. REQUIREMENTS.md, ROADMAP.md and STATE.md are left out per CLAUDE.md § Verification fingerprints. Paths repointed after the v6.3 archive move (2026-11-21): every covered file is byte-identical to its blob at the commit that wrote the previous digest, so the digest was recomputed with verification.fingerprint, not re-verified."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 22/23
  gaps_closed:
    - "G-138-4 (UAT test 4): the /import history table no longer clips file names or columns at 360px and 390px (plan 138-03, commits f2ac69fe, 6a4370cb, 915b0e64; review IN-01 fixed in b3a95101)"
    - "IMPT-22 empty edge (backstop truth 9): accepted as a backstop by the human in UAT test 3"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Privacy prohibition (138-03, judgment tier). Read 138-BROWSER-CHECK.md § 'G-138-4: Import history table (Plan 03)', Setup and Teardown. Confirm you accept that the history-table check ran on synthetic futbold_demo data, and that no file name, opponent, screenshot or DOM dump went into the repo."
    expected: "You accept the record. Its Setup quotes SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo from ps eww (pid 58128) before /import opened. The section holds counts, pixels and computed keywords only. The verifier's scan of all eight 138-03 files against the 186 local real-name expressions found 0 hits (the same scanner finds 78 in local/134-names.tsv, so it works). TEARDOWN-OK and SEED_UNCHANGED re-ran green."
    why_human: "Judgment-tier prohibition. The verifier's verdict (satisfied) is non-authoritative, and the datasource binding at check time cannot be re-observed after teardown. Flag: unverified-prohibition, human review recommended."
  - test: "UAT test 4 re-test (G-138-4). WHERE: http://localhost:5173/import, DevTools device toolbar at 360x800 and then 390x844, the Import History table on the page itself (dialog closed). Scroll the table sideways inside its box."
    expected: "Each file name reads in full, wrapping inside its column with no ellipsis. The table scrolls sideways inside its own rounded box, the Rows column comes fully into view, and the page itself does not scroll sideways."
    why_human: "The plan's must-haves are met by the measured browser record (scroll 232 at 360 and 202 at 390, tableOver 0, lastColOut -1, nameEll 0, longLines 3), so this is not a gap. But 138-UAT.md still records test 4 as an issue, and only your re-test flips it to pass. The record was taken in desktop Chrome iframes at commit 6a4370cb, before b3a95101 added wrap-anywhere to the Match cell (a change that can only lower the table's min-content, never raise it)."
---

# Phase 138: Import Dialog Phone Fit Verification Report

**Phase Goal:** On a 390px or 360px phone the manager can import a SubTime CSV from the first field to Confirm. Every row of the name-matching step can be read and changed, and the rest of the dialog sits inside the screen width, with no sideways scrolling and nothing cut off. The name-matching step restacks to fit; it does not scroll sideways.
**Verified:** 2026-11-18T16:10:00Z
**Status:** human_needed
**Re-verification:** Yes. This follows UAT and gap-closure plan 138-03 (G-138-4).

## Goal Achievement

The goal is achieved in the code, the tests and the measured browser records. UAT closed the three
items of the previous report (tests 1 to 3 passed; test 3 accepted the empty edge as a backstop).
UAT test 4 found G-138-4, and plan 138-03 closed it in code, in one red-checked regression test
and in a three-row browser record that the verifier re-parsed as RECORD-OK. The review finding on
that fix (IN-01) is fixed in `b3a95101` with a red-checked assertion.

The status is `human_needed`, not `passed`, for two reasons only. 138-03 carries a judgment-tier
privacy prohibition, which policy never lets a verifier pass on its own. And 138-UAT.md still
records test 4 as an issue: the measured record satisfies every 138-03 must-have, but only the
user's re-test can flip that UAT entry. Neither item is a gap.

### Observable Truths

**Roadmap success criteria (the contract)**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC-1 | At 390 and 360, every name-matching row shows its CSV name, status and dropdown, and each dropdown can be opened and set. No horizontal scroll, nothing cut off. | ✓ VERIFIED | Unchanged since the previous report: `ImportDialog.tsx`, `ImportPreviewTable.tsx` and their tests have no diff since `9b6f7fa6` (the only frontend/backend diff is the two ImportHistoryTable files). The 15-row plan-02 record is untouched (the diff since `53f4bd9a` only appends the G-138-4 section). The tracer test passes in the re-run gate. |
| SC-2 | A long CSV name or player name stays inside its row; status and dropdown stay on screen. | ✓ VERIFIED | Unchanged code and record (see SC-1). Tests A to C pass in the gate. |
| SC-3 | At 390 and 360 the rest of the dialog fits the width and scrolls only vertically. | ✓ VERIFIED | Unchanged code and record. The one item the harness could not see, the Match Date input at 360, passed human UAT test 2. |
| SC-4 | Desktop looks and behaves as today; the gate passes; no existing import test deleted, skipped or weakened. | ✓ VERIFIED | Verifier re-ran the gate at HEAD `acc14ae3`: lint exit 0, `Test Files 53 passed (53)`, `Tests 686 passed (686)`, build `✓ built in 2.43s`. The 138-03 test diff replaces two assertions that pinned the defect itself (`max-w-[200px]` and `truncate` on the File cell, Phase 87 D-03a) with their negatives, which the plan names as superseded per G-138-4. Every other assertion stays. The test file holds three tests with no skip, only or todo (grep count 0). |

**Plan 01 truths (regression check: no code change since the previous report)**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Card stack below md, five-column table box at md+ | ✓ VERIFIED | No diff since `9b6f7fa6`; tests green |
| 2 | Card shape (wrapping name, `shrink-0` badge, meta line, `w-full min-w-0` dropdown) | ✓ VERIFIED | As above |
| 3 | One `PlayerSelect` over one `resolvedOverrides` entry; card picks reach ConfirmRequest | ✓ VERIFIED | As above; tracer test in the green gate |
| 4 | Closed label on an inner `truncate block min-w-0` span | ✓ VERIFIED | As above |
| 5 | A MATCHED row set to Skip or Guest still lists its matched player | ✓ VERIFIED | As above |
| 6 | Dialog height cap, footer not sticky, step roots `min-w-0`, `components/ui` unchanged | ✓ VERIFIED | As above |
| 7 | No existing import test deleted, skipped or weakened | ✓ VERIFIED | As above, plus the 138-03 test diff (SC-4) |
| 8 | Cards keep parse order | ✓ VERIFIED | As above |
| 9 | Empty edge (backstop): zero or one row renders zero or one card | ✓ PASSED (human-accepted) | UAT test 3: "accepted as backstop; a zero-row/one-row unit test would be new hardening under CLAUDE.md rule 2(a)". Previously UNCERTAIN (insufficient_spec). |

**Plan 02 truths (regression check: record section unchanged, teardown re-checked)**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 10 | 15 rows: no horizontal overflow, dialog inside the viewport, footer reachable | ✓ VERIFIED | Record unchanged since the previous report, which re-parsed it RECORD-OK |
| 11 | Phones show 14 cards each with one dropdown; 1280 keeps the table | ✓ VERIFIED | As above |
| 12 | First field to Confirm walked at each width, Overwrite done at 360 | ✓ VERIFIED | As above |
| 13 | Encoding edge: long CSV name wraps, long player name ellipsizes on a block, non-BUTTON element | ✓ VERIFIED | As above |
| 14 | Adjacency edge: badge and open list stay inside | ✓ VERIFIED | As above |
| 15 | Synthetic data on futbold_demo | ✓ VERIFIED | As above; prohibition resolved by human UAT test 1 |
| 16 | Record holds layout facts only | ✓ VERIFIED | As above |
| 17 | Widths exactly 1280, 390 and 360 | ✓ VERIFIED | As above |
| 18 | Teardown complete | ✓ VERIFIED | Re-checked now: `psql -l` lists no futbold_demo, `local/138` absent, :8080 not bound to futbold_demo (TEARDOWN-OK), seed scripts unchanged since `e6cbd83e` (SEED_UNCHANGED) |
| 19 | Failing rows fixed under rule 2(b), ending in Verdict: PASS | ✓ VERIFIED | As above |

**Plan 03 truths (G-138-4, full verification)**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 20 | At 360 and 390 the `overflow-hidden` shell carries `min-w-[560px]` and overflows into its `overflow-x-auto` parent, which scrolls; tableOver ≤ 0.5; lastColOut ≤ 0.5; pageOverX ≤ 0; no column cut off | ✓ VERIFIED | `ImportHistoryTable.tsx:14,19`: `overflow-x-auto` > `min-w-[560px] rounded-md border overflow-hidden bg-white` > `<table className="w-full">`. Built CSS contains `.min-w-\[560px\]{min-width:560px}`. Record rows (re-parsed RECORD-OK by the plan's own verify, which also compares `minW` with the source class): 390 → scroll 202, tableOver 0, lastColOut -1, pageOverX 0; 360 → scroll 232, tableOver 0, lastColOut -1, pageOverX 0. 202 and 232 equal 560 minus the 358px and 328px PageShell columns. |
| 21 | At 360 and 390 every file name reads in full without hover: File cell `wrap-anywhere`, nameEll 0, nameSpill 0, the 70-character name on ≥ 2 lines | ✓ VERIFIED | `ImportHistoryTable.tsx:47`: `py-2 pr-4 wrap-anywhere`, with `max-w-[200px] truncate` and `title` gone (present at the pre-fix `ea812cf6:40`). Built CSS has `.wrap-anywhere{overflow-wrap:anywhere}`. Record: nameDisplay `["table-cell"]`, nameEll 0, nameSpill 0, longLines 3 at both phone widths. |
| 22 | At 1280 no sideways scroll; the only desktop change is a long name shown in full | ✓ VERIFIED | Record 1280 row: scroll 0, pageOverX 0, longLines 1, nameEll 0. The diff is only the two class changes and comments. |
| 23 | One regression test asserts the shell (not the table) carries the min width inside the overflow-x-auto parent, and the name element wraps with no `truncate` ancestor; red-checked per half; three tests, none skipped | ✓ VERIFIED | `ImportHistoryTable.test.tsx:33-54`. Run by name: `-t "G-138-4"` → 1 passed. Red evidence: the pre-fix component (`ea812cf6`) has no `min-w-[560px]` and has `truncate` on the File cell, so both halves fail against it; the SUMMARY records each half red separately. The IN-01 assertion (line 53) was red-checked per 138-REVIEW-DISPOSITION.md. |
| 24 | Frontend gate green | ✓ VERIFIED | Verifier re-run (SC-4) |
| 25 | Browser check on synthetic data, record layout-only, full teardown | ✓ VERIFIED | Record Setup quotes the futbold_demo datasource from `ps eww`; DATA_OK counts only. TEARDOWN-OK and SEED_UNCHANGED re-ran green. The prohibition half is flagged below. |

**Score:** 29/29 truths verified (0 present-but-behavior-unverified; truth 9 counted as human-accepted)

### Prohibitions

| Prohibition | Tier | Disposition |
|-------------|------|-------------|
| MUST NOT let the phone card and the desktop table hold different picks for one CSV row (138-01) | test | ✓ VERIFIED with wired enforcement (tracer test, green in the gate). Code unchanged since the previous report. |
| MUST NOT put player names, screenshots or DOM dumps in the repo, or use the real database (138-02) | judgment | Resolved by the human in UAT test 1 (pass). |
| MUST NOT open /import against the real futbold database, or commit a screenshot, DOM dump, file name or opponent from the history table (138-03) | judgment | **unverified-prohibition, human review recommended.** Non-authoritative verifier verdict: satisfied. The G-138-4 section holds no names, images or markup; all eight 138-03 files (both ImportHistoryTable files, BROWSER-CHECK, 03-PLAN, 03-SUMMARY, REVIEW, REVIEW-DISPOSITION, UAT) score 0 hits against the 186 local real-name expressions, with a positive control of 78 hits on `local/134-names.tsv`. The test file's `vs Riverside FC` is the fabricated demo identity, and its 70-character file name is synthetic. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/import/ImportHistoryTable.tsx` | `min-w-[560px]` shell; wrapping File cell | ✓ VERIFIED | 61 lines; contains `min-w-[560px]`; Match cell also `wrap-anywhere` (IN-01) |
| `frontend/src/features/import/ImportHistoryTable.test.tsx` | The G-138-4 regression test | ✓ VERIFIED | Contains `G-138-4`; passes |
| `.planning/phases/138-import-dialog-phone-fit/138-BROWSER-CHECK.md` | Appended G-138-4 section with Verdict | ✓ VERIFIED | `Verdict (G-138-4): PASS`; RECORD-OK |
| Plan 01/02 artifacts (`ImportPreviewTable.tsx`, `ImportDialog.tsx`, their tests, backend repository/service/IT) | As in the previous report | ✓ VERIFIED | No diff since the previous verification |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `ImportPage.tsx` | `ImportHistoryTable.tsx` | `<ImportHistoryTable entries={importLog} />` (`ImportPage.tsx:29`) inside `PageShell`'s `px-4` column (`PageShell.tsx:32`) | ✓ WIRED |
| `138-BROWSER-CHECK.md` | `ImportHistoryTable.tsx` | Record `minW` `"560px"` matched against the source class by the plan's verify | ✓ WIRED (RECORD-OK) |
| Plan 01/02 links (dialog → preview table, card ↔ table `PlayerSelect`, pick → ConfirmRequest) | | | ✓ WIRED (unchanged) |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| ImportHistoryTable | `entries` | `useQuery(queryKeys.imports.log(), importsApi.listLog)` in `ImportPage.tsx:12-15` | Yes (backend import_log) | ✓ FLOWING |
| Card stack, table, dropdowns, re-import warning | as in the previous report | unchanged | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Frontend gate (run once) | `cd frontend && npm run lint && npm run test && npm run build` | lint 0; 53 files, 686 tests passed; built | ✓ PASS |
| G-138-4 regression | `npx vitest run src/features/import/ImportHistoryTable.test.tsx -t "G-138-4"` | 1 passed, 2 skipped by the filter | ✓ PASS |
| Tailwind emits both classes | grep built CSS | `.min-w-\[560px\]{min-width:560px}`, `.wrap-anywhere{overflow-wrap:anywhere}` | ✓ PASS |
| Scope of 138-03 | plan verify SCOPE_OK | only the two ImportHistoryTable files differ under frontend/backend since `e6cbd83e` | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
|-------|---------|--------|--------|
| 138-03 RECORD-OK (the plan's record parser) | Task 2 verify in `138-03-PLAN.md` | 1280, 390, 360 history: ok; RECORD-OK | PASS |
| 138-03 TEARDOWN-OK | Task 2 verify in `138-03-PLAN.md` | TEARDOWN-OK | PASS |
| SEED_UNCHANGED | `git diff --quiet e6cbd83e HEAD -- scripts/seed-demo.sql scripts/seed-demo.sh` | unchanged | PASS |

No `scripts/*/tests/probe-*.sh` is declared for this phase.

### Requirements Coverage

| Requirement | Source plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| IMPT-22 | 138-01, 138-02, 138-03 | Every name-matching row can be seen and operated at 390 and 360, with no horizontal scroll and nothing cut off | ✓ SATISFIED | SC-1, SC-2; truths 1-5, 8-14; 138-03 (the history table on the same page, listed as the nearest requirement) truths 20-23 |
| IMPT-23 | 138-01, 138-02 | The rest of the dialog fits the width, verified in a real browser | ✓ SATISFIED | SC-3; truths 6, 10, 12; UAT test 2 |

Every plan ID is accounted for, and REQUIREMENTS.md maps no other ID to Phase 138, so nothing is
orphaned. The traceability table reads IMPT-22 `Complete` and IMPT-23 `Pending`; the second flips at
`phase.complete`, which is expected.

### Anti-Patterns Found

None in the 138-03 files: no TBD, FIXME, XXX, TODO or HACK. Two literal `—` escapes sit in
`ImportHistoryTable.tsx` (one in a JSX comment, one in a JS string that renders an em dash
correctly); both predate this phase (present at `ea812cf6`), so they are not phase findings.

### Human Verification Required

#### 1. Privacy prohibition for the history-table check (138-03, judgment tier, flagged)
**Test:** Read `138-BROWSER-CHECK.md` § "G-138-4: Import history table (Plan 03)", Setup and Teardown.
**Expected:** The futbold_demo datasource line is present, and the section holds no file names, opponents, images or markup.
**Why human:** A judgment-tier prohibition needs a human's resolution, and the binding cannot be re-observed after teardown.

#### 2. UAT test 4 re-test (G-138-4)
**Test:** WHERE: `http://localhost:5173/import`, DevTools device toolbar at 360x800, then 390x844, the Import History table on the page (dialog closed). Scroll the table sideways inside its box.
**Expected:** Each file name reads in full, wrapping with no ellipsis; the table scrolls inside its rounded box and the Rows column comes fully into view; the page does not scroll sideways.
**Why human:** The measured record already meets every 138-03 must-have, so this is not a gap. But 138-UAT.md records test 4 as an issue, and only the user's re-test closes that entry. The record was measured in desktop-Chrome iframes before `b3a95101`, whose change can only lower the table's min-content.

### Gaps Summary

There are no gaps. G-138-4 is closed in code (`6a4370cb`, `b3a95101`), by a red-checked regression
test, and by a three-row browser record that re-parses as RECORD-OK. Nothing in the dialog code has
changed since the previous verification. The frontend gate is green at HEAD. The status is
`human_needed` only for the flagged 138-03 privacy prohibition and the UAT test 4 re-test that closes
the user's own report.

---

_Verified: 2026-11-18T16:10:00Z_
_Verifier: Claude (gsd-verifier)_
