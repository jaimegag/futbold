---
phase: 105-top-performers-podium-cleanup
fixed_at: 2026-09-24T17:31:14Z
review_path: /Users/jaime/workspace/futbold/.planning/phases/105-top-performers-podium-cleanup/105-REVIEW.md
iteration: 1
findings_in_scope: 2
fixed: 2
skipped: 0
status: all_fixed
---

# Phase 105: Code Review Fix Report

**Fixed at:** 2026-09-24T17:31:14Z
**Source review:** /Users/jaime/workspace/futbold/.planning/phases/105-top-performers-podium-cleanup/105-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 2 (both Info; `fix_scope: all`)
- Fixed: 2
- Skipped: 0

**Environment:** all edits, verification, and gate runs happened directly in the main checkout
(`/Users/jaime/workspace/futbold`) on `main` — worktree isolation was intentionally skipped per this
project's `branching_strategy: "none"` / no-worktrees convention, per explicit orchestrator
instruction. No worktree was created; no cleanup tail applies.

## Fixed Issues

### IN-01: The toggle-uniqueness assertion compares against a literal, not against the number of toggles

**Files modified:** `frontend/src/features/stats/TopPerformersTable.test.tsx`
**Commit:** `0b4216cf`
**Applied fix:** Replaced the single `expect(new Set(allToggleLabels).size).toBe(3)` assertion with
two: `expect(allToggleLabels).toHaveLength(3)` followed by
`expect(new Set(allToggleLabels).size).toBe(allToggleLabels.length)`. This pins the toggle count
independently of the uniqueness check, so the assertion can no longer stay green if a future
regression renders a 4th toggle whose label duplicates an existing one (the old literal `3` would
still match a de-duplicated set of size 3 in that scenario).

**Red-check performed** (required by the task, not just the default 3-tier verification):
1. Logical proof — a scratch Node script (run in the session scratchpad, not committed) simulated a
   4-toggle render where one label duplicates an existing one
   (`["Show 1 more top scorer tied at 3 goals", "Show 1 more top scorer tied at 1 goal", "Show 1 more top assister tied at 3 assists", "Show 1 more top scorer tied at 3 goals"]`).
   Result: the OLD assertion (`new Set(...).size === 3`) **passes** on this regression (bug
   confirmed reproducible) while the NEW tightened assertion **fails** with `expected length 3, got 4`.
2. Empirical confirmation — with the IN-02 fix already applied, I temporarily forced
   `toggleLabel` in `TopPerformersTable.tsx` to a constant string (`'REDCHECK_DUPLICATE_LABEL'`)
   whenever a toggle renders, ran the specific test
   (`expands only the clicked rank, leaving overflowing ranks in the same card and the other card
   collapsed`), and confirmed it failed (on an earlier per-toggle-label assertion in the same test,
   since the mutation was global rather than scoped to exactly the IN-01 assertion — the component
   has no natural path to producing a 4th toggle with 3 fixed-size test data without also breaking
   the test's other label assertions first). The source was restored immediately afterward and
   diffed byte-for-byte against a pre-mutation backup in the scratchpad to confirm no leftover
   mutation state before committing.
3. Full suite green after restoring the real fix: `npx vitest run
   src/features/stats/TopPerformersTable.test.tsx` → 26/26 passed.

### IN-02: A label is built for every rank, including ranks that have no toggle (negative `hiddenCount`)

**Files modified:** `frontend/src/features/stats/TopPerformersTable.tsx`
**Commit:** `223c1268`
**Applied fix:** `toggleLabel` is now `undefined` whenever `hiddenCount <= 0` (i.e. no toggle
renders for that rank); the two label strings (`Show less, ...` / `Show N more ...`) are only
built inside the `hiddenCount > 0` branch, matching the review's suggested shape
(`hiddenCount > 0 ? (...) : undefined`). `tiedAt` is left computed unconditionally (harmless — it
never embeds `hiddenCount`, so it can't produce a nonsensical string on its own). Visible button
text (`+N more` / `Show less`), `aria-label` wording for ranks that DO have a toggle, and
`aria-expanded` are all unchanged — the button subtree itself is still gated on the pre-existing
`hiddenCount > 0 &&` guard a few lines down, so this fix only removes dead/latent computation, not
any rendered behavior.

## Skipped Issues

None — both in-scope findings were fixed.

## Verification

Ran in the main checkout (`/Users/jaime/workspace/futbold/frontend`), after both fixes were
committed:

- `npm run lint` → clean, no output (0 errors/warnings).
- `npx vitest run` → **44 files passed, 524 tests passed** (includes the full
  `TopPerformersTable.test.tsx` suite: 26/26).
- `npm run build` (`tsc -b && vite build`) → succeeded, `✓ built in 2.02s`. The printed
  "chunks are larger than 500 kB" warning is pre-existing build-output advice, unrelated to this
  change, and not a build failure.

Per-fix 3-tier verification (before each commit):
- **IN-02** (`.tsx`): Tier 1 (re-read, confirmed structure intact) + Tier 2
  (`npx vitest run src/features/stats/TopPerformersTable.test.tsx` — 26/26 passed, plus the
  red-check mutation described above proving the guard is load-bearing) — both passed.
- **IN-01** (`.test.tsx`): Tier 1 (re-read) + Tier 2 (same vitest run, 26/26 passed) — both passed.

No rollback was needed for either finding.

---

_Fixed: 2026-09-24T17:31:14Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
