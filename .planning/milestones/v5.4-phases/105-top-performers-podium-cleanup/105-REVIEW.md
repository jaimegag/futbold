---
phase: 105-top-performers-podium-cleanup
reviewed: 2026-09-24T17:22:42Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - frontend/src/features/stats/TopPerformersTable.tsx
  - frontend/src/features/stats/TopPerformersTable.test.tsx
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
status: issues_found
---

# Phase 105: Code Review Report

**Reviewed:** 2026-09-24T17:22:42Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found (Info only)

## Narrative Findings (AI reviewer)

## Summary

Scope was the phase diff `43c59016..HEAD -- frontend/`: STAT-20 (`aria-label` on the podium "+N more" / "Show less" toggle), STAT-21 (removing `place` from `PerformerRank`/`rankPlayers`), and TEST-23 (renaming the name-sort test title).

I checked each change against the locked decisions in 105-CONTEXT.md:

- **D-01/D-03 label forms:** these match the examples verbatim. Nouns and units are singular for N=1 and value=1 (`Show 1 more top scorer tied at 1 goal`). The expanded label always takes the plural noun, which is correct. An expanded rank always has at least 4 players, because the toggle only renders when `hiddenCount > 0`.
- **D-02:** the label has no ordinal. **D-05:** there is no `aria-controls`. `aria-expanded` is kept.
- **D-04 (WCAG 2.5.3 label-in-name gap):** this was accepted and is not flagged here, as the context requires.
- **D-06:** `place` is fully removed. No other consumer of `PerformerRank`, `rankPlayers` or `.place` exists under `frontend/src`, so nothing was left dangling.
- **D-07:** the comparator and assertions are unchanged. The new title is accurate: the `adam`/`Mia`/`Zoe` fixture would order differently under code-unit comparison, so the test really proves "not code-unit order".
- **Unit-word test (D-05 from phase 102):** it walks text nodes, so the new `aria-label` attribute text ("goals"/"assists") does not trip it. The visible button text has no unit word.
- **Visible text:** the new STAT-20 test asserts `textContent` for both states, which proves the visible text did not change.

I ran the file's test suite myself (26/26 passed) and ESLint on both files (clean). I found no bugs or security issues. The two items below are Info-level test and robustness nits, sized to this project's calibration rules.

## Info

### IN-01: The toggle-uniqueness assertion compares against a literal, not against the number of toggles

**File:** `frontend/src/features/stats/TopPerformersTable.test.tsx:443-444`
**Issue:** The comment says "every toggle rendered on the podium has a unique accessible name", but the assertion is `new Set(allToggleLabels).size === 3`. It only proves uniqueness while exactly 3 buttons render. If a regression rendered a 4th toggle that duplicated an existing label, the set size would still be 3 and the test would pass. The assertion does not pin the property the comment describes.
**Fix:**
```ts
const allToggleLabels = screen.getAllByRole('button').map(t => t.getAttribute('aria-label'));
expect(allToggleLabels).toHaveLength(3);
expect(new Set(allToggleLabels).size).toBe(allToggleLabels.length);
```

### IN-02: A label is built for every rank, including ranks that have no toggle (negative `hiddenCount`)

**File:** `frontend/src/features/stats/TopPerformersTable.tsx:101-108`
**Issue:** `tiedAt` and `toggleLabel` are computed for every rank, but they are only used inside the `hiddenCount > 0` branch at line 137. For a rank with 1 player, `hiddenCount` is `-2`, so the code builds the string `Show -2 more top scorers tied at 8 goals`. That string is never used, so nothing is wrong today. The risk is a later edit that uses `toggleLabel` outside the guard and exposes a nonsensical name.
**Fix:** Build the label only when a toggle exists. For example, compute it inside the `hiddenCount > 0 &&` branch, or write `const toggleLabel = hiddenCount > 0 ? (isExpanded ? ... : ...) : undefined;`.

---

_Reviewed: 2026-09-24T17:22:42Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
