---
status: testing
phase: 94-matches-view-rework
source: [94-VERIFICATION.md]
started: 2026-09-13T13:10:00Z
updated: 2026-09-14T03:40:00Z
---

## Current Test

number: 5
name: Computed accessible name for the filter triggers carries both field identity and value, in a real browser (G-94-4)
expected: |
  Chrome DevTools -> Elements -> select the `/matches` Season filter `button` -> Accessibility pane
  -> Computed Properties -> Name reads "Season 2025-26", not "Season". Repeat for the `/matches`
  Tournament trigger and for the PlayerTradingCard "By Season" trigger. Three reads, ~30 seconds.
awaiting: user response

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
superseded_by: 6

NOTE (2026-09-14): this entry is the HISTORICAL record of the decision that opened G-94-4. The
`aria-labelledby` trade-off it describes no longer ships — plan 94-04 replaced it with a
name-from-content `fieldLabel` shape. The forward-looking question ("is the announcement now
sufficient?") is re-asked as test 6 below, and depends on test 5 establishing what is actually
announced. Do not re-answer this entry; answer 5 then 6.

Why human: this is a disclosed, deliberate trade-off from commit `bd35f1b`, not a defect. Before
the fix the triggers had no caption association at all; now `aria-labelledby` names each one after
its caption, but that *replaces* rather than augments the accessible name, so the selected value
("2025", "All tournaments") is no longer part of what is announced on focus. The spec-correct way
to keep both is a self-referencing `aria-labelledby` (yielding "Season 2025"), which was NOT
shipped because `dom-accessibility-api` — what this repo's tests use — drops the self-reference and
computes just "Season", making that form unverifiable in the suite. Real browsers do honour it.
If the lost value disclosure matters, the follow-up options are that self-referencing form (with a
browser-level check instead of a unit test) or an aria-live region.

### 5. Computed accessible name for the filter triggers carries both field identity and value, in a real browser (G-94-4, plan 94-05)
expected: Each of the three trigger computed accessible names — `/matches` Season, `/matches`
Tournament, and PlayerTradingCard's "By Season" trigger — read out of Chrome's own Accessibility
pane (Computed Properties -> Name) contains BOTH the field identity ("Season"/"Tournament") and the
current selection value (e.g. "Season 2025-26", not "Season"). The words "Season"/"Tournament" are
NOT visible inside the trigger boxes. The PlayerTradingCard selector row still truncates its value
with a trailing ellipsis and keeps its chevron.
result: pending
observed: >-
  Structural DOM was read directly and confirmed for all three triggers: each carries an sr-only
  span with the field-identity text ("Season"/"Tournament") as the first child, followed by the
  visible value span, per 94-04's `fieldLabel` implementation. `document.querySelectorAll('label[for]')`
  on `/matches` returns an empty list — the row-D host-language-label trap is confirmed absent, so
  nothing overrides name-from-content. Neither trigger has `aria-hidden` inside it, `aria-labelledby`
  is null on all three, and `aria-label` is null on all three. The two `/matches` visible captions
  are unchanged. The PlayerTradingCard trigger's value span measured `scrollWidth 57 == clientWidth 57`
  at a 107px button — it did not need to truncate at "2026-27", so truncation itself was not
  exercised, only non-regression of the row's layout (chevron in place, no visual change) was
  observed. Chrome's AX tree exposes both the field-identity node and the value node as children of
  the button (neither is pruned). However, the **composed accessible name string itself** — the one
  property this test exists to confirm — could not be read: `window.getComputedAccessibleNode` is
  not shipped in the available Chrome, and the DevTools Accessibility pane's Computed Properties ->
  Name panel was not reachable through the available tooling. Two indirect probes were tried and
  they contradicted each other (one reported "Season 2026-27" for the trading-card trigger and bare
  "Season" for the `/matches` triggers despite identical DOM shape, most likely a proximity-based
  guess off the visible `/matches` caption rather than a real HTML-AAM computation) — both are
  discounted as evidence per this plan's own rule that only a name read directly out of the
  browser's own accessibility inspector counts.
residual: >-
  Open http://localhost:5173/matches in Chrome, DevTools -> Elements -> select the Season filter
  `button` -> Accessibility pane -> Computed Properties -> Name, and confirm it reads
  "Season 2025-26" rather than "Season". Repeat for the Tournament trigger
  (`#matches-tournament-filter`) and for the PlayerTradingCard season trigger
  (`/players/{id}`, Card tab, "By Season"). Three reads, roughly thirty seconds.

Why human: the reader/viewer user this gap exists for experiences the browser's own accessible-name
computation, not `dom-accessibility-api`'s (what 94-04's unit suite uses). 94-04's assertions prove
the DOM shape and the jsdom-computed name and were built on a plan-time measurement of that library;
per D-03, only a real browser's own accessibility inspector can confirm the two agree. That single
read is the one property in G-94-4 that structural DOM inspection cannot stand in for, and it
remains genuinely unobserved after this session — recorded as pending, not as a pass, per this
plan's explicit prohibition against inferring a name string.

### 6. Post-fix disclosure adequacy — is the shipped announcement sufficient for a real reader/viewer user? (re-asks test 4 after 94-04)
expected: With test 5's observed names in hand, decide whether hearing "<field identity> <value>"
on focus (e.g. "Season 2025-26") is sufficient disclosure for this app's reader/viewer user, or
whether a further follow-up is warranted (e.g. an `aria-live` region announcing the change after a
selection, which 94-04 did NOT ship).
result: pending

Why human: this is a product/UX judgment about a real person's experience, not a mechanical check.
Automated tooling can establish what name IS computed; it cannot weigh whether that is enough. It
is deliberately sequenced after test 5 — answering it before the name is confirmed would be
answering about an assumed announcement rather than the real one.

## Summary

total: 6
passed: 3
issues: 1
pending: 2
skipped: 0
blocked: 0

## Gaps

- gap_id: G-94-4
  truth: "A screen-reader user can hear both the field identity and the currently selected value when focusing a filter trigger"
  status: pending
  reason: "Code fix SHIPPED in plan 94-04: a required fieldLabel prop on the shared MultiSelectDropdown composes an sr-only field-identity span with the visible value across all eight trigger call sites on all four surfaces, proven by rendered accessible-name unit assertions (dom-accessibility-api) on three surfaces plus a type-gate + source grep on the fourth (StatsPage). Plan 94-05's live-browser pass (D-03) confirmed the resulting DOM shape in real Chrome — sr-only field-identity span present, row-D label[for] trap absent, captions and PlayerTradingCard layout unchanged — but could not read the one remaining property, the browser's own COMPOSED accessible-name string, out of the Accessibility pane (tooling limitation, not a contradicting result; see UAT test 5). What remains is that one browser read, not further code work."
  severity: minor
  test: 5
  scope_decision: "All four MultiSelectDropdown surfaces, not just the two /matches triggers phase 94 touched. Widens phase 94 scope by operator decision (2026-09-13)."
  affected_surfaces:
    - path: "frontend/src/features/match/MatchesPage.tsx"
      lines: "182, 196 (94-CONTEXT-era); fieldLabel wiring landed in 94-04"
      state: "FIXED (94-04): fieldLabel=\"Season\"/\"Tournament\" passed; htmlFor association on the captions removed (row-D trap closed, confirmed absent in 94-05's live DOM read)."
      users: "admin, reader"
    - path: "frontend/src/features/stats/StatsPage.tsx"
      lines: "133, 146 (94-CONTEXT-era); fieldLabel wiring landed in 94-04"
      state: "FIXED (94-04): fieldLabel passed at both call sites; proven by required-prop type gate + source grep (NAMED RESIDUAL, no render harness — see 94-04-SUMMARY.md)."
      users: "admin, reader"
    - path: "frontend/src/features/cards/CardsPage.tsx"
      lines: "117, 133 (94-CONTEXT-era); fieldLabel wiring landed in 94-04"
      state: "FIXED (94-04): fieldLabel passed at both call sites; rendered accessible-name assertions added."
      users: "admin, reader"
    - path: "frontend/src/features/player-detail/PlayerTradingCard.tsx"
      lines: "276, 287 (94-CONTEXT-era); fieldLabel wiring landed in 94-04"
      state: "FIXED (94-04): fieldLabel passed at both call sites; rendered accessible-name assertions added; 94-05 confirmed the uncontrolled selector row's layout and truncation shape are unchanged in real Chrome. The ONLY affected surface a token user can reach."
      users: "admin, reader, token"
  missing:
    - "One live-browser read of the composed accessible-name string (Chrome DevTools Accessibility pane, Computed Properties -> Name) for the /matches Season trigger, the /matches Tournament trigger, and the PlayerTradingCard By Season trigger — see UAT test 5's `residual` field for the exact steps. Everything else G-94-4 named is closed."
  notes: "Token users cannot reach /matches (App.tsx:55-56, VIEW-09/D-15), so the phase-94 change itself affects admin and reader only. PlayerTradingCard is the token-reachable surface. IN-01 and IN-03 from 94-REVIEW.md, unrelated code-review residuals surfaced during the same phase, are filed separately as todos under .planning/todos/pending/ rather than tracked here."
