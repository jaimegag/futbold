---
phase: 117-formation-aware-9v9-import
plan: 03
subsystem: ui
tags: [react, shadcn, radix-select, vitest, import]
status: complete

requires:
  - phase: 117-formation-aware-9v9-import
    provides: "Plan 01: GET /api/matches returns formation (read in attach mode)"
provides:
  - "Shared FORMATIONS / Formation / DEFAULT_FORMATION / FORMATION_LABELS in types/match.ts, optional Match.formation and ConfirmRequest.formation"
  - "Formation Select on the ImportDialog upload step, rendered only for 9v9, value sent only while rendered"
  - "ImportDialog.test.tsx, the dialog's first test file (12 tests)"
affects: [117-02 consumes ConfirmRequest.formation, 117-04 real-browser 360-390px check]

actuals:
  tokens: 3600
  tasks: 2
  commits: 2
plan_head_before: 98d1f5dd0678457e1ba6d43edc8034d669a01e93
commits: 2
plan_head_after: 7e7bd5834a144bd67394e9f1b1d4ae811b6c7b2e

tech-stack:
  added: []
  patterns:
    - "Render-time derivation of the picker value (explicit pick, else attach-mode stored value, else default) instead of an effect keyed on query data"

key-files:
  created:
    - frontend/src/features/import/ImportDialog.test.tsx
  modified:
    - frontend/src/types/match.ts
    - frontend/src/types/import.ts
    - frontend/src/features/import/ImportDialog.tsx

key-decisions:
  - "One predicate (showFormation) renders the field and gates the payload: formation: showFormation ? formation : undefined"
  - "formationChoice (null = no pick) cleared by the three selection handlers and the !open reset; value derived at render so a match picked before the lists resolve lands on its stored formation"
  - "Match.formation is optional + nullable so four unrelated Match test factories keep compiling; absent is treated exactly like null"
  - "No literal formation string in ImportDialog.tsx; the constants live beside CUP_ROUNDS; no frontend/backend drift guard (calibration rule 5)"

requirements-completed: [IMPT-18]

duration: ~12 min
completed: 2026-10-07

coverage:
  - deliverable: "9v9 imports show a Formation picker (default 1-2-1-2-2-1, stored value in attach mode); 7v7/11v11/NULL show none"
    verification:
      - {kind: test, ref: "frontend/src/features/import/ImportDialog.test.tsx (12 tests)", status: pass}
    human_judgment: false
  - deliverable: "Confirm request carries formation only while the field is rendered; parse never carries it"
    verification:
      - {kind: test, ref: "frontend/src/features/import/ImportDialog.test.tsx#create mode, Seven League (7v7) / attach: Seven Side FC / tournaments list never resolves", status: pass}
      - {kind: command, ref: "FE_REDCHECK_OK (mutated request line goes red in 6 tests)", status: pass}
    human_judgment: false
  - deliverable: "Frontend gate green (lint, test, build)"
    verification:
      - {kind: command, ref: "npm run lint && npm run test (47 files, 604 tests) && npm run build", status: pass}
    human_judgment: false
  - deliverable: "Layout at 360-390px (field, open list, footer reachability)"
    verification: []
    human_judgment: true
    rationale: "jsdom cannot observe layout; plan 04 owns the real-browser check"
---

# Phase 117 Plan 03: Formation Picker on the Import Dialog Summary

**A shadcn Formation Select on the import upload step, shown only for 9v9 imports, opening on the stored formation in attach mode and 1-2-1-2-2-1 otherwise, with its value sent at confirm only while the field is rendered.**

## Accomplishments

- `types/match.ts`: `FORMATIONS`, `Formation`, `DEFAULT_FORMATION`, `FORMATION_LABELS` and optional `Match.formation`; `types/import.ts`: optional `ConfirmRequest.formation`. `CreateMatchDto`/`UpdateMatchDto` untouched (D-117-03).
- `ImportDialog.tsx`: derived `selectedMatch`, `formatTournamentId`, `formatSquadSize`, `showFormation`, `formation`; the field sits last on the upload step with Label bound via `htmlFor`/`id` `import-formation`; four `setFormationChoice(null)` sites (reset effect, Match Mode, Tournament, Match handlers); reset effect deps still `[open]`.
- `ImportDialog.test.tsx`: Radix harness plus 12 tests: create 9v9 default and pick reaching confirm (parse called with 3 args, no formation), 7v7 / 11v11 / NULL absent and omitted, nothing selected, 9v9 to 7v7 switch, 9v9 to 9v9 discards the pick, attach stored `1-3-2-3`, attach null, attach 7v7, tournaments never resolving, Back keeps the pick.

## Evidence

- **Task 1 RED**: `Unable to find a label with the text of: Formation`, test `create mode, 9v9: Formation starts on the default and its pick reaches confirm`. GREEN: 1 passed. `PICKER_SHAPE_OK`, `DTOS_UNCHANGED_OK`, `npm run build` exit 0. Tracer re-run on the committed tree (interactive, end-of-phase, automated-only verify): green, expansion continued.
- **Task 2 RED** (3 failed, 9 passed): `create: pick 1-3-2-3 on Nine League, then switch to Second Nine (9v9): the pick is discarded`; `attach: Stored Flat FC (9v9, stores 1-3-2-3) opens on 1-3-2-3 and confirming untouched sends it`; `attach: No Formation FC (9v9, stores null) opens on the default`. GREEN: `Tests 12 passed (12)`.
- **Red-check a** (`formation,` unconditional): `mutated=0 red_rc=1`, six failing tests: the three `create mode, Seven League / Eleven Cup / Legacy League` tests, `create: pick 1-3-2-3 ... then switch to Seven League`, `attach: Seven Side FC`, `attach, tournaments list never resolves`. `FE_REDCHECK_OK`, file restored with `git checkout`, log deleted.
- **Red-check b** (attach ignores stored value): one failure, `attach: Stored Flat FC (9v9, stores 1-3-2-3) opens on 1-3-2-3 and confirming untouched sends it`; `Tests 1 failed | 11 passed (12)`; restored, never committed.
- **Gate**: `npm run lint` clean; `npm run test` `Test Files 47 passed (47)`, `Tests 604 passed (604)` on the first parallel run; `npm run build` exit 0 (`GATE_OK` equivalent, run as three steps). `git diff` vs `af4f3008` over match feature, preview/history/page, `components/ui`, `api` is empty (`NOCHANGE_OK`). `acceptance`: `setFormationChoice(null)` count 4, `selectedMatch?.formation` count 1.

## Task Commits

1. Task 1 (tracer): `0b3f81d3` feat(117-03): Formation picker on the import upload step for 9v9 (tracer)
2. Task 2: `7e7bd583` feat(117-03): attach-mode stored formation and re-derivation for the import Formation picker

## Deviations from Plan

None - plan executed exactly as written. (Red-check scratch logs were written under the session scratchpad rather than a bare `mktemp`, per CLAUDE.md's scratch rule; the full gate was run as its three commands separately instead of one `&&` chain, same checks.)

## Assumptions carried forward for UAT

- `Match.formation` is optional and nullable; absent is treated as null (start on the default).
- Contract with plans 01/02: `GET /api/matches` returns `formation` (`'1-2-1-2-2-1'`, `'1-3-2-3'` or null); `POST /api/import/confirm` accepts optional `formation` with the same two values. Tests mock the API.
- Not claimed here: width, open list and footer reachability at 360-390px. Plan 04 verifies in a real browser, and adds `max-h-[calc(100dvh-2rem)] overflow-y-auto` to this `DialogContent` only if the dialog overflows at about 640px height.
- No frontend/backend drift guard for the two spellings: a mismatch is a backend 400 the manager sees in the existing confirm error paragraph.

## Known Stubs

None.

## Threat Flags

None. T-117-07 (stale/hidden formation, wrong initial value) is mitigated by the single predicate, derived stored-value initial state, per-format/per-mode/unresolved-list tests and red-checks a and b.

## Next

Ready for 117-04 (real-browser layout check) once plan 02 lands.

## Self-Check: PASSED

- `ImportDialog.test.tsx` present; commits `0b3f81d3`, `7e7bd583` in `git log`; `git status --porcelain -- frontend` empty; `commits: 2` measured from the persisted ledger.
