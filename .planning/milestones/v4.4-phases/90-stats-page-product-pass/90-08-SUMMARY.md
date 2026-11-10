---
phase: 90-stats-page-product-pass
plan: 08
status: complete
completed: 2026-09-06
requirements: [STAT-11, STAT-14]
commits: ["8858957"]
---

# Plan 90-08 — SUMMARY

**Static pitch bubble colour (D-15), closing UAT test 6 / gap G-90-3e.**

## What shipped

| Task | Outcome |
|---|---|
| 1 — constant fill alpha | `DOT_ALPHA = 0.55` module constant replaces the per-entry ramp; `dotFill(entry.position, DOT_ALPHA)`. `size` and `fontSize` untouched. |
| 2 — pin it | Test F2 in `PositionBreakdownTable.test.tsx`. |
| 3 — annotate the sketch | `stats-position-view.md` alpha line marked SUPERSEDED with reason. **Local-only — `.claude/` is gitignored, so this annotation is not in the commit.** |

## The measurement

WCAG contrast of the dot label against its own composited fill, at the 7–8.5px label size (so AA
**small text**, 4.5:1, is the applicable bar — not AA large):

| Group | Old ramp @ max % | Static 0.55 |
|---|---|---|
| def | **3.90 FAIL** | 8.44 |
| fwd | **4.17 FAIL** | 7.85 |
| mid | 6.12 | 10.35 |
| gk | 6.86 | 11.14 |

The failing dots were the **largest** — a player's primary position.

**Two wrong measurements were produced before this one; recording them so the method is not
repeated.** (1) A first estimate assumed the label colour rather than resolving it, giving 3.56/3.81.
(2) A first in-page attempt resolved it via a probe element that returned the raw `oklch(...)`
string; the parser then read `264.695` as a blue channel and reported a worst case of 3.17 — which,
taken at face value, would have suggested the fix had failed and sent the work chasing a second
change that was not needed. The figures above come from forcing a real sRGB conversion
(`color-mix(in srgb, … 100%, transparent 0%)`), which resolves the label to `[2, 6, 24]`.
**Lesson: `getComputedStyle().color` returns `oklch()` verbatim in this app's theme; never feed it
to a numeric parser.**

## Why the ramp was wrong, not just unlucky

`alpha = 0.34 + (pct/rowMax) * 0.66` was authored in the sketch when the dots were **monochrome
red** — alpha was then the only colour channel and genuinely carried the data. G-90-3b made the fill
group-coloured and nobody re-evaluated the ramp beneath it, leaving it doing a second job on top of
`size` at the cost of legibility. Its own stated rationale (*"same per-row rule as the matrix, so
the two views stay consistent"*) had **already** lapsed at G-90-3b, since the matrix kept its red
ramp. The sketch's "What to Avoid" also already named label legibility as a priority.

Nothing is lost: `size` still encodes the percentage, the % is printed inside dots ≥34px, and the
tooltip carries exact minutes and percentage.

## Verification

- Frontend gate: `npm run lint` clean · `npm run test -- --no-file-parallelism` **346/346** across
  38 files (was 345) · `npm run build` clean.
- **Mutation proof:** restoring the ramp expression turns Test F2 red
  (`expected 'rgb(37, 99, 235)' to be 'rgba(37, 99, 235, 0.505)'`), then reverted. The pre-existing
  Test F (G-90-3b) passes either way — which is precisely why F2 had to be a separate assertion
  rather than an extension of it.
- **Live at 386px** against the reseeded `futbold_demo` (backend PID proven via `ps eww`): exactly
  **four** distinct fills page-wide, one per group, all `0.55`; sizes still spanning 22.9px (4%) to
  47px (57%), so the percentage encoding is intact.
- **Operator confirmed in their own browser** at `http://localhost:5173/stats`: *"pitch bubble
  colors look good"*.

## Threat Flags

None new. T-90-22 (`dotFill` / `POSITION_GROUP` unknown-code fallback) is the neighbouring threat and
is **unaffected** — the `?? 'mid'` fallback is untouched, and no `rgba(undefined, …)` is reachable;
the alpha argument is now a constant, which if anything narrows that surface.

## Deviations

None.
