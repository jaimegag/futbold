---
status: complete
phase: 94-matches-view-rework
source: [94-VERIFICATION.md]
started: 2026-09-13T13:10:00Z
updated: 2026-09-14T03:56:01Z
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
result: pass
resolved_by: 6
reported: "there is a reader/viewer user, don't forget / we need to fix this / [scope decision] All four surfaces"
severity: major
superseded_by: 6

RESOLUTION (2026-09-14): this checkpoint is CLOSED, and the `reported:` line above is retained
verbatim as the historical record of the decision that opened G-94-4 — not as an open defect. The
answer to its question was "no, that is not acceptable", the fix shipped in plan 94-04
(name-from-content `fieldLabel`, all eight call sites on all four surfaces), the resulting browser
accessible name was confirmed in test 5, and the forward-looking adequacy question was re-asked and
passed as test 6. `result:` was flipped from `issue` to `pass` at that point so the phase-completion
predicate reads the true current state; the severity and verbatim report stay for provenance.

NOTE (2026-09-14): the `aria-labelledby` trade-off described below no longer ships — plan 94-04
replaced it with a name-from-content `fieldLabel` shape.

Why human (historical): this was a disclosed, deliberate trade-off from commit `459de0f`, not a
defect. Before that fix the triggers had no caption association at all; `aria-labelledby` then named
each one after its caption, but that *replaced* rather than augmented the accessible name, so the
selected value ("2025", "All tournaments") was no longer part of what is announced on focus. The
spec-correct way to keep both is a self-referencing `aria-labelledby` (yielding "Season 2025"),
which was NOT shipped because `dom-accessibility-api` — what this repo's tests use — drops the
self-reference and computes just "Season", making that form unverifiable in the suite. 94-04 took
the third route instead (an sr-only field-identity span composed with the visible value), which
BOTH `dom-accessibility-api` and real Chrome compute identically — see tests 5 and 6.

### 5. Computed accessible name for the filter triggers carries both field identity and value, in a real browser (G-94-4, plan 94-05)
expected: Each of the three trigger computed accessible names — `/matches` Season, `/matches`
Tournament, and PlayerTradingCard's "By Season" trigger — read out of Chrome's own Accessibility
pane (Computed Properties -> Name) contains BOTH the field identity ("Season"/"Tournament") and the
current selection value (e.g. "Season 2025-26", not "Season"). The words "Season"/"Tournament" are
NOT visible inside the trigger boxes. The PlayerTradingCard selector row still truncates its value
with a trailing ellipsis and keeps its chevron.
result: pass
observed: >-
  RESOLVED BY HUMAN BROWSER READ (2026-09-14). The operator read the composed accessible name out
  of Chrome's own Accessibility pane (Computed Properties -> Name) and reported "Season 2026-27"
  for the `/matches` Season trigger — the trigger whose displayed value is 2026-27 — i.e. field
  identity AND value, not bare "Season". The operator then confirmed the remaining two reads (the
  `/matches` Tournament trigger and the PlayerTradingCard season trigger on `/players/4` -> Card
  tab -> "By Season") also carry both parts. This is the one property 94-05 could not obtain and
  the sole item G-94-4 still listed as `missing`.

  It also SETTLES the contradiction recorded below: the earlier indirect probe that reported bare
  "Season" for the `/matches` triggers was wrong, exactly as 94-05 suspected — Chrome's real
  name-from-content computation concatenates the sr-only field-identity span with the visible value
  span, matching what `dom-accessibility-api` computes in 94-04's unit assertions. D-03's
  requirement (the browser's own computation must agree with the test library's) is met.

  Not re-verified in this session, and not claimed: real ellipsis truncation of the
  PlayerTradingCard value (94-05 measured scrollWidth 57 == clientWidth 57 at "2026-27", so that
  string simply does not overflow a 107px button). Test 1 already proves truncation on the shared
  `min-w-0` shape with a 50-char season, so this is a non-exercised sub-clause, not an open gap.

  PRIOR-SESSION EVIDENCE (94-05, retained — structural DOM, all of it still true): each of the
  three triggers carries an sr-only span with the field-identity text as first child followed by
  the visible value span, per 94-04's `fieldLabel` implementation.
  `document.querySelectorAll('label[for]')` on `/matches` returns an empty list — the row-D
  host-language-label trap is confirmed absent, so nothing overrides name-from-content. No
  `aria-hidden` inside any trigger; `aria-labelledby` and `aria-label` are null on all three. The
  two `/matches` visible captions are unchanged. Chrome's AX tree exposes both the field-identity
  node and the value node as children of the button (neither is pruned). What 94-05 could NOT read
  was the composed name string itself (`window.getComputedAccessibleNode` absent; the DevTools
  Accessibility pane unreachable through its tooling) — which is precisely what this human read
  supplied.

Why human: the reader/viewer user this gap exists for experiences the browser's own accessible-name
computation, not `dom-accessibility-api`'s (what 94-04's unit suite uses). 94-04's assertions prove
the DOM shape and the jsdom-computed name and were built on a plan-time measurement of that library;
per D-03, only a real browser's own accessibility inspector can confirm the two agree. That single
read is the one property in G-94-4 that structural DOM inspection could not stand in for. It has now
been made.

### 6. Post-fix disclosure adequacy — is the shipped announcement sufficient for a real reader/viewer user? (re-asks test 4 after 94-04)
expected: With test 5's observed names in hand, decide whether hearing "<field identity> <value>"
on focus (e.g. "Season 2026-27") is sufficient disclosure for this app's reader/viewer user, or
whether a further follow-up is warranted (e.g. an `aria-live` region announcing the change after a
selection, which 94-04 did NOT ship).
result: pass
observed: >-
  OPERATOR DECISION (2026-09-14): the shipped announcement is sufficient. Focusing any of the eight
  MultiSelectDropdown triggers across `/matches`, `/stats`, `/cards` and PlayerTradingCard announces
  "<field identity> <value>", confirmed in a real browser by test 5. No further accessibility
  follow-up is opened for this phase.
decision: >-
  DECLINED (not deferred): an `aria-live` region announcing the selection AFTER a change. 94-04 did
  not ship one, so today a reader/viewer user hears the new value only on re-focusing the trigger.
  The operator judged the focus-time announcement adequate for this app. This is a closed decision,
  not a pending todo — reopen it only if the reader/viewer user reports the post-change silence as
  a real problem.

Why human: this is a product/UX judgment about a real person's experience, not a mechanical check.
Automated tooling can establish what name IS computed; it cannot weigh whether that is enough. It
was deliberately sequenced after test 5 — answering it before the name was confirmed would have
been answering about an assumed announcement rather than the real one.

## Summary

total: 6
passed: 6
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

- gap_id: G-94-4
  truth: "A screen-reader user can hear both the field identity and the currently selected value when focusing a filter trigger"
  status: resolved
  resolved_by: 94-04-PLAN.md (code fix) + 94-05-PLAN.md (live-browser verification), closed by UAT tests 5 and 6
  resolved_at: 2026-09-14
  reason: "CLOSED. Code fix shipped in plan 94-04: a required fieldLabel prop on the shared MultiSelectDropdown composes an sr-only field-identity span with the visible value across all eight trigger call sites on all four surfaces, proven by rendered accessible-name unit assertions (dom-accessibility-api) on three surfaces plus a type-gate + source grep on the fourth (StatsPage). Plan 94-05's live-browser pass (D-03) confirmed the resulting DOM shape in real Chrome but could not read the composed accessible-name string itself (tooling limitation). That one remaining read was supplied by the operator on 2026-09-14 (UAT test 5): Chrome's own Accessibility pane reports \"Season 2026-27\" for the /matches Season trigger, with the /matches Tournament and PlayerTradingCard triggers confirmed likewise — field identity AND value, not bare \"Season\". This also settles 94-05's contradictory indirect probes in favour of the correct result. UAT test 6 then recorded the operator's judgment that the focus-time announcement is sufficient; an aria-live post-change announcement was considered and DECLINED, not deferred."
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
  missing: []   # was: one live-browser read of the composed accessible-name string. Supplied by the operator 2026-09-14 (UAT test 5). Nothing outstanding.
  notes: "Token users cannot reach /matches (App.tsx:55-56, VIEW-09/D-15), so the phase-94 change itself affects admin and reader only. PlayerTradingCard is the token-reachable surface. IN-01 and IN-03 from 94-REVIEW.md, unrelated code-review residuals surfaced during the same phase, are filed separately as todos under .planning/todos/pending/ rather than tracked here."
