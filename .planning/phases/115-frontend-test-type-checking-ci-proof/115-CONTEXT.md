# Phase 115: Frontend Test Type-Checking & CI Proof - Context

**Gathered:** 2026-10-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Widen the existing `tsc -b` step (behind `npm run build` and CI's Type-check) so it also type-checks
every frontend `*.test.ts` / `*.test.tsx` file, fix the latent errors that exposes, and prove the
result with one operator-run push + Cloud Run `workflow_dispatch` showing `test-frontend` green on a
cold runner. No workflow file is edited. No product, backend, or schema change. Requirements:
TEST-24, TEST-25, TEST-26.

</domain>

<decisions>
## Implementation Decisions

### Test type environment
- **D-01:** New `frontend/tsconfig.test.json` **extends `./tsconfig.app.json`** (inherits `strict`,
  `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, the `@/*` path alias, etc.) — not a
  standalone copy, which could drift from the app config, the same failure mode this phase fixes.
- **D-02:** Its `include` is the test files only (`src/**/*.test.ts`, `src/**/*.test.tsx`, plus any
  `src/**/*.d.ts` the tests need); it must clear the parent's `exclude`. Give it its own
  `tsBuildInfoFile` under `node_modules/.tmp/` like its siblings.
- **D-03:** `types` = `vite/client`, `vitest/globals`, `node`, plus `@testing-library/jest-dom` matchers
  if needed (the planner verifies the exact types entry). Including `node` is accurate: vitest runs tests
  in Node. It removes roughly 10 environment errors (`node:fs`/`node:path`/`node:url` in
  `brandColorSingleSource.test.ts`, bare `global` in `GetLinkDialog.test.tsx`) with **no test-file
  edit**. Do not rewrite `global` → `globalThis` or relocate the fs-reading test.
- **D-04:** Referenced as a third entry in `frontend/tsconfig.json`'s `references`. `tsconfig.app.json`
  keeps its test exclude unchanged, so app code is still checked without vitest/node globals.

### Fixture repair
- **D-05:** Complete stale `Player` / `PlayerInfo` / `Tournament` fixtures by routing them through the
  file's **existing local `make*()` factory** where one exists. Otherwise add the missing fields
  inline (`positions`, `active`, `squadSize`, …). **No new shared fixtures module.**
- **D-06:** Fill fields with values that match the test's intent (e.g. `active: true` for a
  roster player, `positions: []` unless the test is about positions). Never loosen a type,
  add `as any`, or use `@ts-expect-error` to silence a fixture error.

### Mock casts
- **D-07:** The 4 TS2352 whole-API mock casts (`PlayerTradingCard.test.tsx` ×3, `StatsPage.test.tsx`
  ×1) become `as unknown as typeof <api>`. Those mocks are deliberately partial, and the double cast
  says so. Do not restructure them to `vi.mocked` or typed partials.

### Scope edge
- **D-08:** Add `vitest.config.ts` to `tsconfig.node.json`'s `include` (alongside `vite.config.ts`).
  It falls in the same accident class: config that `tsc` never sees. Probed 2026-10-04: it type-checks
  clean under the node config (exit 0), so this is a one-line change with no fixes. If execution finds
  otherwise, drop it to a deferred note rather than growing the phase.

### Verification & CI proof (carried from ROADMAP/REQUIREMENTS, restated for the planner)
- **D-09:** Red-check (TEST-24 / SC-2): add a deliberate type error to one test file, confirm
  `cd frontend && npx tsc -b` exits non-zero and names that file, remove it, confirm green. Nothing
  from the red-check is committed. Record the captured failing output in the SUMMARY.
- **D-10:** Re-derive the error count at execution with the real `tsconfig.test.json` (2026-10-02
  probe: 27 in 8 files without node types; 2026-10-04 re-probe with node types: **17 in 7 files**:
  11 stale fixtures, 4 TS2352 casts, 1 TS1484 type-only import in `src/lib/queryClient.test.ts`, and
  the remainder as listed by `tsc`). Record before/after in the SUMMARY.
- **D-11:** Gate: `cd frontend && npm run lint && npm run test && npm run build` all green before the
  CI step (CLAUDE.md frontend test gate). If full `vitest run` flakes, use `--no-file-parallelism`
  for the true result (known local flakiness).
- **D-12:** TEST-26 is an **operator-run checkpoint**, not something an executor does. After D-01..D-11
  are committed, the operator pushes `main` and dispatches the Cloud Run workflow
  (`.github/workflows/ci-cloudrun.yml`); `test-frontend` must be green on that run, and its URL is
  recorded in the phase SUMMARY. A green run also deploys to production, which is accepted. Do not
  dispatch Railway (out of scope per REQUIREMENTS). `workflow_dispatch` runs the *remote* workflow, so
  push before dispatching.

### Claude's Discretion
- Exact `include` globs and whether `src/**/*.d.ts` / `src/vite-env.d.ts` is needed in the test config.
- Exact jest-dom types entry (or whether the existing `import '@testing-library/jest-dom'` in tests
  already suffices).
- Plan split (likely one implementation plan + one operator CI-proof checkpoint, or a single plan
  ending in a `checkpoint:human-action`).

### Folded Todos
- **`.planning/todos/pending/2026-10-02-frontend-test-files-never-type-checked.md`**
  (`resolves_phase: 115`). This is the phase's origin. Its "suggested shape" (new test tsconfig as a
  third reference, fix fixtures, red-check) is exactly D-01..D-09. Close it at phase completion. It
  goes through UAT/verify-work, so per CLAUDE.md, close it by hand (`git mv` to `completed/`), since
  `close_phase_todos` won't run.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope
- `.planning/ROADMAP.md` § "Phase 115" — goal and the four success criteria
- `.planning/REQUIREMENTS.md` — TEST-24, TEST-25, TEST-26, and the Out of Scope table (no Railway dispatch)
- `.planning/todos/pending/2026-10-02-frontend-test-files-never-type-checked.md` — origin todo, 2026-10-02 probe evidence

### Config under change
- `frontend/tsconfig.json` — solution file; gains the third reference
- `frontend/tsconfig.app.json` — base to extend; its test `exclude` stays as is
- `frontend/tsconfig.node.json` — gains `vitest.config.ts` in `include` (D-08)
- `frontend/vitest.config.ts` — `globals: true`, `environment: 'jsdom'`; confirms the vitest/globals types are right
- `frontend/package.json` — `build` = `tsc -b && vite build`; `@types/node` already a devDependency

### CI (read-only, must NOT be edited)
- `.github/workflows/ci-cloudrun.yml` — `test-frontend` job's Type-check step (`npx tsc -b`, fixed in quick task 261002-0rt); the workflow dispatched for TEST-26
- `.github/workflows/ci-railway.yml` — same job; not dispatched this phase

### Project rules
- `CLAUDE.md` § "Testing & Verification" — calibration rules (this phase widens an existing compiler step, adds no checker) and the frontend test gate

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Local `make*()` fixture factories already exist per file in: `roster/PlayerTable.test.tsx`,
  `player-detail/PlayerTradingCard.test.tsx`, `match/MatchesPage.test.tsx`, `cards/CardsPage.test.tsx`,
  `match/MatchDetailPage.test.tsx`, `tournament/TournamentDetailPage.test.tsx`, `match/MatchTable.test.tsx`,
  `tournament/TournamentPage.test.tsx`, `tournament/TournamentTable.test.tsx`, `stats/StatsPage.test.tsx`.
  Route the stale literals through these (D-05).

### Error map (2026-10-04 re-probe, node types included)
- `roster/GetLinkDialog.test.tsx`: 7 (Player missing `positions`, `active`)
- `player-detail/PlayerTradingCard.test.tsx`: 5 (3 × TS2352 cast, 2 × PlayerInfo missing `positions`)
- `player-view/MatchHistoryTab.test.tsx`: 1 (PlayerInfo missing `positions`)
- `stats/StatsPage.test.tsx`: 1 (TS2352 cast)
- `tournament/TournamentPage.test.tsx`: 1 (Tournament missing newer fields)
- `tournament/TournamentTable.test.tsx`: 1 (Tournament literal shape)
- `lib/queryClient.test.ts`: 1 (TS1484, `MutationFunctionContext` needs `import type`)

### Established Patterns
- Vite-template project-references layout: `tsconfig.json` has `files: []` plus references, each
  leaf sets `noEmit` and its own `tsBuildInfoFile`. The new leaf follows the same shape.

### Integration Points
- `tsc -b` is the single entry point: `npm run build` locally and CI's Type-check step in both
  workflows pick up the new reference automatically, so no workflow edit is needed.

</code_context>

<specifics>
## Specific Ideas

- The calibration framing from the origin todo holds: this guards an accident class (a type gains a
  required field and fixtures silently drift), adds no new suite or checker, and only widens an
  existing compiler step.

</specifics>

<deferred>
## Deferred Ideas

None. Discussion stayed within phase scope. (The `vitest.config.ts` gap came up and was folded in
as D-08, not deferred.)

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` matched on keywords only. It is a
  standing gsd-core monitor (defect 2, `milestone_name` read path), unrelated to frontend type-checking.

</deferred>

---

*Phase: 115-frontend-test-type-checking-ci-proof*
*Context gathered: 2026-10-04*
