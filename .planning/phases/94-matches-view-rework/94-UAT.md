---
status: complete
phase: 94-matches-view-rework
source: [94-VERIFICATION.md]
started: 2026-09-13T13:10:00Z
updated: 2026-09-13T23:02:58Z
---

## Current Test

[testing complete]

## Tests

### 1. Long free-text season value truncates in the Season trigger (E2/long-text)
expected: The Season trigger clips with a trailing ellipsis; chevron stays in place; no hard clip at both ends.
result: pass
observed: 50-char season "2026-27 Autumn-Winter Regional Championship Series" on tournament 4 (VARCHAR(50) is the reachable ceiling, not 60+); desktop width; ellipsis present, chevron intact, no double-end clip.

Why human: jsdom has no layout engine, so no vitest test here can observe overflow. The live
browser pass proved real truncation on the *Tournament* trigger (measured scrollWidth 506 vs
clientWidth 206) but only ever exercised short season values (2023–2026), so the Season axis's
long-text case rests on the same shared `min-w-0` fix rather than on direct observation.

### 2. Mobile card stack truncates a long opponent name (E4/long-text)
expected: At a real 390px viewport, a 60+ character opponent name truncates with an ellipsis inside the card, matching the pre-existing inner `<span className="truncate block">` shape.
result: pass
observed: 62-char opponent on match 17, Chrome device emulation at iPhone 12 Pro 390x844 (real layout viewport, not a window resize); card stack rendered, name truncated with ellipsis inside the card.

Why human: the live pass could not reach a sub-`md` layout — the window resized (outerWidth 498)
but the page's layout viewport did not follow (innerWidth stayed 1728), so no mobile layout ever
rendered to observe. `MatchTable.tsx` was not modified by the gap-closure commit.

### 3. Filter controls stack full-width below md (E1/overflow)
expected: At a real sub-md viewport, Season and Tournament stack vertically, each full-width, Season first, each under its own caption.
result: pass
observed: Chrome device emulation at 390px; Season above Tournament, both full-width and flush, each under its own caption; reverts to a side-by-side row above 768px.

Why human: same tooling limitation as test 2. The declarative evidence is solid — the live DOM
carries `flex flex-col gap-3 md:flex-row` on the row and `w-full md:w-48` / `w-full md:w-64` on
the groups — but the breakpoint was never actually rendered and observed.

### 4. Screen-reader announcement of the filter triggers — a product judgment call (WR-02)
expected: Decide whether announcing only the field identity ("Season", "Tournament"), without the currently selected value, is acceptable for this app.
result: issue
reported: "there is a reader/viewer user, don't forget / we need to fix this / [scope decision] All four surfaces"
severity: major

Why human: this is a disclosed, deliberate trade-off from commit `bd35f1b`, not a defect. Before
the fix the triggers had no caption association at all; now `aria-labelledby` names each one after
its caption, but that *replaces* rather than augments the accessible name, so the selected value
("2025", "All tournaments") is no longer part of what is announced on focus. The spec-correct way
to keep both is a self-referencing `aria-labelledby` (yielding "Season 2025"), which was NOT
shipped because `dom-accessibility-api` — what this repo's tests use — drops the self-reference and
computes just "Season", making that form unverifiable in the suite. Real browsers do honour it.
If the lost value disclosure matters, the follow-up options are that self-referencing form (with a
browser-level check instead of a unit test) or an aria-live region.

## Summary

total: 4
passed: 3
issues: 1
pending: 0
skipped: 0
blocked: 0

## Gaps

- gap_id: G-94-4
  truth: "A screen-reader user can hear both the field identity and the currently selected value when focusing a filter trigger"
  status: failed
  reason: "User reported: there is a reader/viewer user, don't forget - we need to fix this. Scope decision: all four surfaces."
  severity: major
  test: 4
  scope_decision: "All four MultiSelectDropdown surfaces, not just the two /matches triggers phase 94 touched. Widens phase 94 scope by operator decision (2026-09-13)."
  affected_surfaces:
    - path: "frontend/src/features/match/MatchesPage.tsx"
      lines: "182, 196"
      state: "Caption + aria-labelledby present; aria-labelledby REPLACES the name, so the selected value is no longer announced. Changed by bd35f1b (phase 94)."
      users: "admin, reader"
    - path: "frontend/src/features/stats/StatsPage.tsx"
      lines: "133, 146"
      state: "No caption, no aria-labelledby. Accessible name is the selected value only - no field identity. Pre-existing."
      users: "admin, reader"
    - path: "frontend/src/features/cards/CardsPage.tsx"
      lines: "117, 133"
      state: "No caption, no aria-labelledby. Accessible name is the selected value only - no field identity. Pre-existing."
      users: "admin, reader"
    - path: "frontend/src/features/player-detail/PlayerTradingCard.tsx"
      lines: "276, 287"
      state: "No caption, no aria-labelledby. Accessible name is the selected value only. Pre-existing. The ONLY affected surface a token user can reach."
      users: "admin, reader, token"
  missing:
    - "Self-referencing aria-labelledby on each trigger (caption id + trigger's own id) so the accessible name is \"Season 2025\", not \"Season\""
    - "Captions (or aria-label) for the StatsPage, CardsPage and PlayerTradingCard triggers, which currently have no field identity at all"
    - "A live-browser verification route for the accessible name, since dom-accessibility-api drops the self-reference and computes only the caption - the vitest suite structurally cannot prove this fix"
  notes: "Token users cannot reach /matches (App.tsx:55-56, VIEW-09/D-15), so the phase-94 change itself affects admin and reader only. PlayerTradingCard is the token-reachable surface."
