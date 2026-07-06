---
phase: 60-centralize-frontend-query-keys
plan: 05
subsystem: frontend
tags: [refactor, query-keys, tanstack-query, import, cards]
requires:
  - "queryKeys factory (60-01) at frontend/src/lib/queryKeys.ts"
provides:
  - "import + cards consumer components deriving all query keys from the queryKeys factory"
affects:
  - frontend/src/features/import/ImportDialog.tsx
  - frontend/src/features/import/ImportPage.tsx
  - frontend/src/features/cards/CardsPage.tsx
tech-stack:
  added: []
  patterns:
    - "Factory-derived query keys (queryKeys.*) replace raw string-array literals"
key-files:
  created: []
  modified:
    - frontend/src/features/import/ImportDialog.tsx
    - frontend/src/features/import/ImportPage.tsx
    - frontend/src/features/cards/CardsPage.tsx
decisions:
  - "D-02 preserved: migrated keys are byte-identical to the previous raw literals; no invalidation-semantics change"
metrics:
  duration: ~10m
  completed: 2026-07-02
  tasks: 2
  files: 3
requirements: [DX-01]
---

# Phase 60 Plan 05: Import + Cards Query-Key Migration Summary

Migrated the import-feature and cards-feature consumer components to derive every query key from the centralized `queryKeys` factory, removing all raw string-array literals from the read surface (DX-01).

## What Was Built

- **ImportDialog.tsx** — `['tournaments']` → `queryKeys.tournaments.all`; `['matches']` → `queryKeys.matches.all`. (This file used inline literals directly; it did not import `MATCHES_KEY`/`TOURNAMENTS_KEY`, so there were no cross-feature constant imports to drop.)
- **ImportPage.tsx** — `['import-log']` → `queryKeys.imports.log()`.
- **CardsPage.tsx** — `['players']` → `queryKeys.players.all`; `['stats-seasons']` → `queryKeys.stats.seasons()`; `['tournaments']` → `queryKeys.tournaments.all`.

Each file gained `import { queryKeys } from '@/lib/queryKeys'`. Only `queryKey` values and imports changed — no behavior change (D-02); key values are byte-identical to the originals.

## Tasks

| Task | Name | Commit |
| ---- | ---- | ------ |
| 1 | Migrate import + cards consumers | d714017 |
| 2 | Run the frontend gate | (verification-only, no file changes) |

## Verification

- Task 1 automated: no `queryKey: [` literal remains in the three files; no residual `MATCHES_KEY`/`TOURNAMENTS_KEY` in ImportDialog/CardsPage; `queryKeys.imports.log` present in ImportPage; `tsc -b --noEmit` clean.
- Frontend gate (CLAUDE.md): `npm run lint` clean, `npm run test` 121/121 pass (16 files), `npm run build` succeeds.

Note: the worktree arrived without `node_modules`; `npm install` was run to enable the type-check and gate (Rule 3 — blocking issue, no source impact).

## Deviations from Plan

None affecting scope. The plan anticipated dropping `MATCHES_KEY`/`TOURNAMENTS_KEY` imports from ImportDialog, but the file already used inline literals rather than those imported constants, so only the literals required replacement. Result matches the plan's acceptance criteria (ImportDialog imports neither constant and uses the factory keys).

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: frontend/src/features/import/ImportDialog.tsx (modified, factory keys)
- FOUND: frontend/src/features/import/ImportPage.tsx (modified, queryKeys.imports.log())
- FOUND: frontend/src/features/cards/CardsPage.tsx (modified, factory keys)
- FOUND commit: d714017
