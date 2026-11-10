---
phase: 122-position-mapping-doc
verified: 2026-10-16T04:12:00Z
status: passed
score: 9/9 must-haves verified
covered_files:
  - .planning/phases/122-position-mapping-doc/122-01-PLAN.md
  - .planning/phases/122-position-mapping-doc/122-01-SUMMARY.md
  - .planning/phases/122-position-mapping-doc/122-CONTEXT.md
  - README.md
  - docs/POSITION-MAPPING.md
covered_digest: "v3:sha256:3af57346fb9e766f24e52aa9350883ead668be3622679c3840c8f096a3e543d6"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 122: Position Mapping Doc Verification Report

**Phase Goal:** A reader can look up what any SubTime position label becomes in the app, for every format and 9v9 formation, and can reach that answer from the README. Runs last so it documents the final behaviour, including the refusal Phase 120 adds.
**Verified:** 2026-10-16T04:12:00Z, at HEAD `30cb0417` (this includes the review-fix commit `aadebd7a`)
**Status:** passed
**Re-verification:** No. This is the initial verification.

Scope note: "every format" in the goal text was narrowed to 7v7 and the two 9v9 formations by operator decision D-122-04. ROADMAP SC1 and DOC-27 were amended to match, and the doc carries the required 11v11 note. That amended SC1 is the contract verified here. It is not a gap.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / DOC-27: there are three scenario tables with exactly the real export's columns in export order, one refused row each, and an 11v11 note | ✓ VERIFIED | `grep -cxF '\| SubTime column \| Stored as \|'` gives 3. The exact-set awk diff of all 28 rows (25 mapped, 3 refused) is empty (TABLES_OK, re-run at HEAD). No table row exists outside the three headings. Column order matches the fixture headers I read myself: test-game.csv L15 `GK,LB,RB,LM,CM,RM,ST`, test-game-9v9.csv L19 `GK,LB,RB,LM,CM,RM,LF,RF,ST`, test-game-9v9-1323.csv L3 `GK,LB,CB,RB,LM,RM,LF,CF,RF` |
| 2 | SC2 (D-122-03), prose rules: the LM+RM merge with the two-column refusal, pass-through with the CF exception, the Formation picker (9v9 only, its default), and "no Squad Size counts as 7v7" | ✓ VERIFIED | Doc `## Other rules` L83-107 and `## How to read the tables` L14-15. Checked against the code: the merge happens once per code, only under 9v9 1-3-2-3 (CsvImportService translatePositionMinutes); `effectiveSquadSize` turns null into 7; `resolveFormation` falls back from request to stored to 1-2-1-2-2-1; `showFormation = formatSquadSize === 9` (ImportDialog.tsx L65); the default is the attach match's formation, else DEFAULT_FORMATION (L73-74); the label "1-2-1-2-2-1 (default)" comes from FORMATION_LABELS (match.ts) |
| 3 | SC2 (D-122-03), refusals: three messages quoted verbatim, each with meaning, reason and fix. The doc also says a refusal saves nothing, only columns with minutes trigger one, and 11v11 has no format check | ✓ VERIFIED | MESSAGES_OK re-run: all three messages are in the doc character for character, and their fragments still exist in CsvImportService. Guards: `squadSize != 9` returns early (formation refusal), `squadSize != 7` returns early (7v7 refusal), both use `minutes() != 0`. "Nothing saved" holds: both format refusals run before the first write, and `confirm` is `@Transactional`, which covers the duplicate-code refusal and the import_log write at L497-503. The 11v11 statement is at doc L152-155 |
| 4 | SC3 (D-122-05/06): every mapped row equals `PositionLabelTranslator.translate()` and every refused row equals the refusal set in force | ✓ VERIFIED | Independent run in my session scratchpad (deleted afterwards): a scratch class in package `com.futbold.csvimport` against the current `backend/target/classes` (the class is newer than its source). All 25 harness rows diffed against the doc's non-refused rows: empty diff (HARNESS_EQ_DOC_25). The refusal sets, read from the code: `COLUMNS_ONLY_A_9V9_EXPORT_HAS = {LF, RF}`, `COLUMNS_ONLY_THE_OTHER_EXPORT_HAS = {1-2-1-2-2-1: {CB, CF}, 1-3-2-3: {CM, ST}}`. These match the doc's refused rows. I also hand-traced the `translate()` switch and it agrees |
| 5 | SC4 / DOC-28 (D-122-09): the README's SubTime CSV import bullet links the doc, exactly one README line changed, and the link resolves in a clean checkout | ✓ VERIFIED | README L19 carries `[docs/POSITION-MAPPING.md](docs/POSITION-MAPPING.md)`. `git diff --numstat 8ad7831d HEAD -- README.md` gives `1 1`, and no `+#` heading line was added. The doc-links gate in a throwaway worktree at HEAD 30cb0417 printed `PASS: all 120 checkable cited paths resolve`, `Results: 6 passed, 0 failed` and `=== DOC-LINKS PASSED ===`, exit 0. Both README.md and docs/*.md are in SCAN_FILES |
| 6 | D-122-02: no unreachable translator rule is shown as a mapping | ✓ VERIFIED | The exact-set diff (truth 1) reds on any extra row. 7v7 LF/RF, 1-2-1-2-2-1 CB/CF and 1-3-2-3 CM/ST appear only in refused rows. My pass-through sweep reproduced the SUMMARY's changed-label set exactly. The only changed label outside the tables is 7v7 CF to ST, and the doc names it (L97-98) |
| 7 | D-122-04: `## 11v11` is a note with no table and no 11v11 rules | ✓ VERIFIED | The 11v11 section has 0 lines starting with `\|`. Every "11v11" mention (L77, 79, 94-95, 102, 152-155, 167) is a not-documented note, a UI fact, or a no-format-check fact. None of them states a mapping (such as LF to LCM) |
| 8 | D-122-08: the doc is manager-facing, and class names, paths and D-ids appear only in the closing `## Source of truth`, which is the last heading. No fixture name appears | ✓ VERIFIED | CONTENT_OK re-run: 30 fixture first names derived, none in the doc. Nothing class-, path- or D-id-shaped appears above Source of truth, and no `.planning/` path appears anywhere. I also intersected the capitalised words in all three fixtures with the doc's words, and the overlap is empty |
| 9 | D-122-05/07: nothing outside `.planning/` changed except README.md and the doc. No test, guard, Javadoc pointer or CI change | ✓ VERIFIED | `git diff --name-only 8ad7831d HEAD -- . ':(exclude).planning'` gives exactly `README.md` and `docs/POSITION-MAPPING.md`. `git diff --stat` over backend, frontend, scripts and .github is empty. `git status --porcelain` outside `.planning` is clean |

**Score:** 9/9 truths verified (0 present, behavior-unverified)

### Prohibitions (must_haves.prohibitions, all test-tier)

Each test-tier prohibition is backed by a deterministic check that I re-ran in this verification, so none is flagged as unverified.

| Prohibition | Enforcement evidence (re-run here) | Status |
|---|---|---|
| No 11v11 table or 11v11 rules (D-122-04) | TABLES_OK's 11v11 zero-row check, plus a manual read of every 11v11 mention | ✓ verified |
| No unreachable rule shown as a mapping (D-122-02) | TABLES_OK exact-set diff, plus the independent translate() sweep | ✓ verified |
| No test, guard, Javadoc pointer, CI or code change (D-122-05/07) | SCOPE_OK (name-only diff, porcelain check, numstat) | ✓ verified |
| No player or team name from fixtures | CONTENT_OK (30 names), plus the capitalised-word intersection (empty) | ✓ verified |
| No README section, only the one bullet changed (D-122-09) | numstat `1 1`, no added `#` line | ✓ verified |
| No planning path, `#anchor` path or abbreviated path cited | No `.planning/` in the doc. The five backticked paths are full repo paths with no `#`. The three `](#...)` links are bare in-page anchors (`#when-an-import-is-refused`, `#two-columns-one-position`, `#11v11`). Each matches a GitHub heading slug, and `#11v11` resolves to the first (`## 11v11`) heading. The clean-worktree doc-links gate is green | ✓ verified |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `docs/POSITION-MAPPING.md` | Three tables, the 11v11 note, other rules, refusals, Source of truth last | ✓ VERIFIED | 173 lines. Headings in the planned order. Contains `\| SubTime column \| Stored as \|` three times. It is a substantive reference with no placeholder text |
| `README.md` | The Features bullet links the doc | ✓ VERIFIED | L19, a one-line change |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| README "SubTime CSV import" bullet | docs/POSITION-MAPPING.md | relative markdown link | ✓ WIRED | Resolves in the clean-worktree doc-links run |
| Doc mapped rows | `PositionLabelTranslator.translate()` | scratch row check | ✓ WIRED | 25 of 25 equal, independently re-run |
| Doc refused rows and messages | CsvImportService refusal sets and message strings | set read plus fragment grep | ✓ WIRED | The sets match, and MESSAGES_OK passes |
| Doc Source of truth paths | doc-links gate | backticked full paths | ✓ WIRED | All 5 resolve in the clean checkout (120 checkable paths) |

### Data-Flow Trace (Level 4)

Not applicable. This is a docs-only phase, so no artifact renders dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Doc rows equal translate() | scratch `VCheck` (scratchpad, deleted) over the three fixture column lists, diffed against the doc's awk extraction | 25 lines, empty diff | ✓ PASS |
| Changed-label sweep matches the SUMMARY | `VCheck` over 19 labels × 3 scenarios, filtering `in != out` | 16 changed labels, identical to the SUMMARY's sweep | ✓ PASS |
| Exact-set table diff | plan TABLES_OK command | TABLES_OK | ✓ PASS |
| Verbatim messages | plan MESSAGES_OK command | MESSAGES_OK | ✓ PASS |
| Content rules | plan CONTENT_OK command | CONTENT_OK (30 names) | ✓ PASS |
| Link resolves in a clean checkout | `git worktree add --detach` at HEAD, then `bash scripts/__tests__/doc-links.test.sh` | 6 passed, 0 failed, exit 0 | ✓ PASS |

### Probe Execution

Not applicable. The phase declares no `probe-*.sh`.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| DOC-27 | 122-01 | One table per observed scenario (11v11 deferred, D-122-04), the merge, pass-through and formation-signature refusal, every row checked against PositionLabelTranslator | ✓ SATISFIED | Truths 1-4, 6, 7 |
| DOC-28 | 122-01 | README's SubTime import entry links the doc | ✓ SATISFIED | Truth 5 |

No orphaned requirements. REQUIREMENTS.md maps only DOC-27 and DOC-28 to Phase 122, and both appear in the plan's `requirements:` field.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (none) | - | No TBD, FIXME, XXX, TODO, HACK or placeholder markers in `docs/POSITION-MAPPING.md` or in the changed README line | - | - |

Info, not a gap: the doc's "nothing is saved" claim for the two-columns-one-position refusal rests on `confirm`'s `@Transactional` rollback, because that refusal fires after the match row is written. The code supports the claim: ResponseStatusException is unchecked, and import_log is written inside the same transaction. The only test that covers the message is the unit test `CsvImportServiceTest`, which uses mocks; no IT exercises the rollback. This is pre-existing Phase 116/117 behavior, not Phase 122 scope, and D-122-05 forbids adding tests here.

### Human Verification Required

None. Every claim the doc makes was checked against the code. The doc is plain markdown: standard pipe tables and three in-page anchors that match GitHub slug rules. It was already reviewed for wording (7 findings, all fixed in `aadebd7a`). Manager readability is not a gate for this phase. The standing per-phase `/gsd-verify-work` UAT, whose view path is in the SUMMARY Notes, remains available to the operator.

### Gaps Summary

There are no gaps. The doc at HEAD (after review fixes) has three exact tables whose 25 mapped rows I independently reproduced from `translate()`. It has three refused rows that match the two refusal sets, three refusal messages verbatim with meaning, reason and fix, the merge, pass-through (with the CF exception), formation default and 11v11 notes, and a closing Source of truth section. The README bullet links to it, and the link resolves in a clean checkout. Scope stayed limited to the doc plus one README line.

---

_Verified: 2026-10-16T04:12:00Z_
_Verifier: Claude (gsd-verifier)_
