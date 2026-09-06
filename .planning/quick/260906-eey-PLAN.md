---
quick_id: "260906-eey"
slug: "pin-matrix-nan-safety-clamp-the-per-row-"
date: "2026-09-06"
type: quick
mode: quick
autonomous: true
files_modified:
  - frontend/src/features/stats/PositionBreakdownTable.tsx
  - frontend/src/features/stats/PositionBreakdownTable.test.tsx
---

# Quick Task 260906-eey — Pin matrix NaN safety (F-2)

## Why

`90-SECURITY.md` finding **F-2**. Threat **T-90-07** (Denial of Service, per-row divisor) is
recorded as *"the divisor is clamped to 1 … Pinned by an acceptance criterion asserting no `NaN`
in the rendered HTML."* Verifying that claim against the implementation found it holds for only
one of the two code paths, and is pinned by no test at all:

- **Pitch view — clamped.** `PositionBreakdownTable.tsx:109-110` computes `rowMaxPct` then
  `const denom = rowMaxPct > 0 ? rowMaxPct : 1`, feeding `width`/`height`/`rgba()` at `:134-135`.
  Exactly what the register describes.
- **Matrix view — not clamped.** `:263` `const maxPct = Math.max(0, ...Object.values(pctByPos))`
  is unclamped. Safety comes instead from a *non-local* short-circuit at `:272` — `opacity` is
  computed only when `pct !== 0` — so `pct / maxPct` is reachable only when `maxPct >= pct > 0`.
  The property holds today, but it depends on a guard several lines away rather than on the
  divisor itself.
- **The cited test does not cover the case.** `PositionBreakdownTable.test.tsx:100`
  (`expect(document.body.innerHTML).not.toContain('NaN')`) renders
  `makeBreakdown(1, 'UnmappedPlayer', { UNMAPPED_CODE: 30, ST: 60 })` — a **non-zero** row, so
  `maxPct` is never 0 in it. Deleting the `:272` short-circuit leaves that test green.

That is the failure shape CLAUDE.md records twice (a class-presence assertion that stayed green
through the entire life of a defect): the register claims a pin that does not exist.

## Scope

Two changes, both small, both in the stats feature. No behavior change.

## Tasks

### Task 1 — Clamp the matrix divisor, mirroring the pitch path

In `PositionBreakdownTable.tsx`, replace the single unclamped `maxPct` binding at `:263` with the
same two-step shape the pitch view already uses at `:109-110`: compute the row maximum, then derive
a divisor clamped to 1.

**Behavior-neutral by construction.** When the row maximum is `> 0` the divisor is unchanged. When
it is `0`, every `pct` in the row is `0`, so the existing `pct === 0` branch already yields
`opacity: 0` and `bgStyle: {}` — the clamp changes no rendered output, it only makes the division
locally safe instead of conditionally safe.

**Do not remove the `pct === 0` short-circuit.** It is what produces the correct *visual* result
(a blank cell, not a 10%-opacity tint) and is asserted by Test A. The clamp is defense in depth
beneath it, not a replacement for it.

### Task 2 — Cover the all-zero row

Add one test to `PositionBreakdownTable.test.tsx` asserting no `NaN` reaches the document for a row
whose position minutes cannot produce a positive maximum. Cover both shapes that reach it:

- a player with **empty** `positionMinutes` (`{}`), and
- a player with **all-zero** minutes (`{ ST: 0 }`, so `totalMins === 0`).

Include a third player with real minutes so the matrix actually renders columns for the zero rows
to fill. Assert across **both value modes** (`%` and `% + min`) and **both views** (Matrix and
Pitch), since the two views use different divisors.

Cite `T-90-07` and `F-2` in the test name, matching the file's existing convention.

## Verification

- `cd frontend && npx vitest run src/features/stats/PositionBreakdownTable.test.tsx` — green.
- **Mutation proof (required, not optional):** with the new test in place, temporarily revert the
  Task 1 clamp *and* remove the `pct === 0` short-circuit — the new test must go red. Restore both.
  A test that cannot fail does not close F-2.
- Full gate per CLAUDE.md: `cd frontend && npm run lint && npm run test -- --no-file-parallelism && npm run build`.

## Out of scope

- The `pct === 0` short-circuit's visual behavior (Test A already pins it).
- The pitch path's `denom` (already correct).
- `90-SECURITY.md`'s F-2 text — it stays as the historical finding record; this task's SUMMARY is
  what records the closure.
