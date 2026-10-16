---
phase: 122-position-mapping-doc
plan: 01
subsystem: docs
tags: [docs, subtime, csv-import, position-mapping]

requires:
  - phase: 117-formation-aware-position-translation
    provides: PositionLabelTranslator mapping table and the formation-signature refusal
  - phase: 120-import-guard-for-non-9v9-tournaments
    provides: the 7v7-only refusal of 9v9 columns
provides:
  - docs/POSITION-MAPPING.md, a manager-facing SubTime column to stored position reference
  - README Features bullet linking to it
affects: [milestone-close doc-links gate]

actuals:
  tokens: 1729
  tasks: 3
  commits: 3
plan_head_before: 1e2578123cedcdd621bdafb1e3b911c80ad5bb73
plan_head_after: 3700e22681a4ab05fa22a2ae9b24bcf75f394a12

tech-stack:
  added: []
  patterns: [manager-facing docs page with a closing Source of truth section]

key-files:
  created: [docs/POSITION-MAPPING.md]
  modified: [README.md]

key-decisions:
  - "Pass-through sentence names the CF to ST exception, because a CF column in a 7v7 match is stored as ST, not verbatim"
  - "Column lists read from each fixture's canonical Name...Bench header, not from a label union"

requirements-completed: [DOC-27, DOC-28]

status: complete
duration: 5 min
completed: 2026-10-15
---

# Phase 122 Plan 01: Position Mapping Doc Summary

A manager-facing `docs/POSITION-MAPPING.md` with three scenario tables (7v7, 9v9 1-2-1-2-2-1, 9v9 1-3-2-3; 25 mapped and 3 refused rows, each proven against `translate()`), prose for the LM+RM merge, pass-through and formation default, the three refusals quoted verbatim with fix, an 11v11 note, and a README link.

## Accomplishments

- Three tables whose columns come from each fixture's canonical header, each ending in one refused row.
- `## 11v11` is a note only: no table, no translator rules listed (D-122-04).
- `## Other rules` and `## When an import is refused` cover D-122-03, with exact message text.
- README bullet "SubTime CSV import" carries the link; exactly one README line changed.
- Doc-links gate passes in a clean worktree of the committed HEAD.

## Task Commits

| Task | Commit | Description |
|------|--------|-------------|
| 1 (tracer) | 7eebcf09 | 7v7 table, intro, source of truth, README link |
| 2 | 98bcc2e3 | both 9v9 tables, 11v11 note |
| 3 | 3700e226 | other rules, refusals, D-ids in Source of truth |

## Row check (D-122-06)

Columns read from the canonical headers: 7v7 `GK LB RB LM CM RM ST` (test-game.csv L15), 1-2-1-2-2-1 `GK LB RB LM CM RM LF RF ST` (test-game-9v9.csv L19), 1-3-2-3 `GK LB CB RB LM RM LF CF RF` (test-game-9v9-1323.csv L3). All agree with D-122-01.

### Mapped rows (25)

| Scenario | SubTime column | translate() result | Doc "Stored as" | Match |
|---|---|---|---|---|
| 7v7 | GK | GK | GK | yes |
| 7v7 | LB | LCB | LCB | yes |
| 7v7 | RB | RCB | RCB | yes |
| 7v7 | LM | LM | LM | yes |
| 7v7 | CM | CM | CM | yes |
| 7v7 | RM | RM | RM | yes |
| 7v7 | ST | ST | ST | yes |
| 9v9 1-2-1-2-2-1 | GK | GK | GK | yes |
| 9v9 1-2-1-2-2-1 | LB | LCB | LCB | yes |
| 9v9 1-2-1-2-2-1 | RB | RCB | RCB | yes |
| 9v9 1-2-1-2-2-1 | LM | LM | LM | yes |
| 9v9 1-2-1-2-2-1 | CM | CDM | CDM | yes |
| 9v9 1-2-1-2-2-1 | RM | RM | RM | yes |
| 9v9 1-2-1-2-2-1 | LF | LCM | LCM | yes |
| 9v9 1-2-1-2-2-1 | RF | RCM | RCM | yes |
| 9v9 1-2-1-2-2-1 | ST | ST | ST | yes |
| 9v9 1-3-2-3 | GK | GK | GK | yes |
| 9v9 1-3-2-3 | LB | LB | LB | yes |
| 9v9 1-3-2-3 | CB | CB | CB | yes |
| 9v9 1-3-2-3 | RB | RB | RB | yes |
| 9v9 1-3-2-3 | LM | CM | CM | yes |
| 9v9 1-3-2-3 | RM | CM | CM | yes |
| 9v9 1-3-2-3 | LF | LW | LW | yes |
| 9v9 1-3-2-3 | CF | ST | ST | yes |
| 9v9 1-3-2-3 | RF | RW | RW | yes |

### Refused rows (3)

| Scenario | Labels | Set constant (CsvImportService line) | Labels in set | Guard runs when (line) | Doc row |
|---|---|---|---|---|---|
| 7v7 | LF / RF | COLUMNS_ONLY_A_9V9_EXPORT_HAS (L260) | LF, RF | `reject9v9ColumnsInA7v7Tournament` returns early unless squadSize == 7 (L305); refuses only when `pm.minutes() != 0` (L308) | `LF / RF \| refused (400)` |
| 9v9 1-2-1-2-2-1 | CB / CF | COLUMNS_ONLY_THE_OTHER_EXPORT_HAS (L250-252) | CB, CF | `rejectColumnsOfTheOtherFormation` returns early unless squadSize == 9 (L274); refuses only when `pm.minutes() != 0` (L281) | `CB / CF \| refused (400)` |
| 9v9 1-3-2-3 | CM / ST | COLUMNS_ONLY_THE_OTHER_EXPORT_HAS (L250-252) | CM, ST | same as above | `CM / ST \| refused (400)` |

### Raw harness output

Scratch `RowCheck` (package `com.futbold.csvimport`, session scratchpad, deleted) calling `PositionLabelTranslator.translate(label, size, formation)`:

```
7v7|GK|GK
7v7|LB|LCB
7v7|RB|RCB
7v7|LM|LM
7v7|CM|CM
7v7|RM|RM
7v7|ST|ST
9v9, formation 1-2-1-2-2-1|GK|GK
9v9, formation 1-2-1-2-2-1|LB|LCB
9v9, formation 1-2-1-2-2-1|RB|RCB
9v9, formation 1-2-1-2-2-1|LM|LM
9v9, formation 1-2-1-2-2-1|CM|CDM
9v9, formation 1-2-1-2-2-1|RM|RM
9v9, formation 1-2-1-2-2-1|LF|LCM
9v9, formation 1-2-1-2-2-1|RF|RCM
9v9, formation 1-2-1-2-2-1|ST|ST
9v9, formation 1-3-2-3|GK|GK
9v9, formation 1-3-2-3|LB|LB
9v9, formation 1-3-2-3|CB|CB
9v9, formation 1-3-2-3|RB|RB
9v9, formation 1-3-2-3|LM|CM
9v9, formation 1-3-2-3|RM|CM
9v9, formation 1-3-2-3|LF|LW
9v9, formation 1-3-2-3|CF|ST
9v9, formation 1-3-2-3|RF|RW
```

Harness-vs-doc diffs (doc's non-refused rows per heading, same awk extraction as the verify commands): 7v7 empty (HARNESS_DIFF_7V7_EMPTY), 1-2-1-2-2-1 empty (DIFF_9A_EMPTY), 1-3-2-3 empty (DIFF_9B_EMPTY).

## Pass-through sweep

Labels swept per scenario: GK LB LCB CB RCB RB CDM LM CM RM LCM CAM RCM LW ST RW LF CF RF (57 lines total). Raw output, only the labels that came back changed:

```
7v7|LB|LCB
7v7|RB|RCB
7v7|LF|LCM
7v7|CF|ST
7v7|RF|RCM
9v9, formation 1-2-1-2-2-1|LB|LCB
9v9, formation 1-2-1-2-2-1|RB|RCB
9v9, formation 1-2-1-2-2-1|CM|CDM
9v9, formation 1-2-1-2-2-1|LF|LCM
9v9, formation 1-2-1-2-2-1|CF|ST
9v9, formation 1-2-1-2-2-1|RF|RCM
9v9, formation 1-3-2-3|LM|CM
9v9, formation 1-3-2-3|RM|CM
9v9, formation 1-3-2-3|LF|LW
9v9, formation 1-3-2-3|CF|ST
9v9, formation 1-3-2-3|RF|RW
```

The only changed label outside the tables is 7v7 CF to ST (7v7 LF/RF are in the refused row, 7v7 LF to LCM and RF to RCM being unreachable via confirm). Under 1-2-1-2-2-1 CF and under 1-3-2-3 the unreachable cases appear only in refused rows. The doc names the CF to ST exception in `## Other rules` (line 93).

## Gates

Final clean-worktree doc-links run on committed HEAD 3700e226:

```
  PASS: all 120 checkable cited paths resolve
Results: 6 passed, 0 failed
```

plus `DOCLINKS_OK` (suite exit 0, `=== DOC-LINKS PASSED ===`). Baseline was 114 paths; 120 includes the new citations.

- TRACER_ROWS_OK, TABLES_OK (after Task 2 and again after Task 3), MESSAGES_OK, CONTENT_OK (30 fixture first names derived, none appear in the doc), SCOPE_OK (diff since 7130c5a3 outside `.planning` is exactly `README.md` and `docs/POSITION-MAPPING.md`; README numstat `1 1`; tree clean outside `.planning`).
- Content checks (docs/POSITION-MAPPING.md line numbers): a refusal saves nothing, L12 and L106; a column of zeros does not trigger one, L107; 11v11 has no format check, L149; `CB in a 7v7`, L90; CF to ST exception, L93; `1-2-1-2-2-1 (default)`, L100.

## Deviations from Plan

None - plan executed exactly as written.

## Notes

- 122-PATTERNS.md correction: both the 7v7 (test-game.csv L15) and the 1-2-1-2-2-1 (test-game-9v9.csv L19) fixtures carry a canonical `Name ... Bench` header; the earlier "no header row" claim was wrong.
- The CF exception was added to D-122-03's pass-through wording: CF is stored as ST in 7v7, via the unconditional `case "CF" -> "ST"` arm, since CF is not in the 7v7 refusal set.
- The scratch `rowcheck` directory (session scratchpad) was deleted. No file under backend/, frontend/, scripts/ or .github/ was changed or left behind.
- `.planning/STATE.md` showed as modified before this plan started (the orchestrator's planning-state edit); it is updated by the state step below, not by a task commit.
- UAT view path: open `README.md` on GitHub (or locally), go to the Features bullet "SubTime CSV import" and follow the link to `docs/POSITION-MAPPING.md`.

## Known Stubs

None.

## Threat Flags

None. Docs-only change, no new input surface.

## Self-Check: PASSED

- FOUND: docs/POSITION-MAPPING.md
- FOUND commits: 7eebcf09, 98bcc2e3, 3700e226 (all ancestors of HEAD)
