# Phase 121: Trading Card Badge Cap - Context

**Gathered:** 2026-10-15
**Status:** Ready for planning

<domain>
## Phase Boundary

`PlayerTradingCard` renders at most 6 position badges — the 6 with the most minutes, displayed in
GK→ST pitch order, a 6th-place minutes tie broken by pitch order, no "+N" marker — so the badge row
stays on one line and the card's bottom labels (stats panel) sit in the same place on every card.
Tier colouring and the badges of any player with ≤6 positions are unchanged (CARD-25, CARD-26).

One component, three surfaces: the player detail page, the `/cards` grid and the public token view
all render `frontend/src/features/player-detail/PlayerTradingCard.tsx`, so the change lands on all
three by construction. No backend change, no schema change (Flyway V18 stays free).

</domain>

<decisions>
## Implementation Decisions

### Selection (locked by CARD-25/26 — restated, not re-decided)
- **D-01:** Rank by raw `minutes` from `positionBreakdown`, not by the rounded `pct`; keep the top 6;
  a tie at the cut is won by the position earlier in `POSITIONS` (pitch order). Then display the kept
  6 in pitch order, exactly as the current sort does.
- **D-02:** No "+N" / overflow indicator of any kind. Hidden positions are silently dropped from the
  card; the full breakdown remains on the Stats tab and Stats page.
- **D-03:** Top-4 tier assignment (primary / secondary / close-4th) is unchanged. Since the top 4 by
  share are always inside the top 6 by minutes, computing tiers before or after the cap yields the
  same result — planner may pick either, but the observable tiers must not change.

### Percentages for 7+ position players
- **D-04:** Each shown badge's % stays the **share of ALL minutes**, hidden positions included —
  the denominator is not re-normalised over the 6 shown. The 6 shown values may sum to less than
  100%; that is accepted, because each number then matches the Stats tab / Stats page for the same
  player. For ≤6 positions this is byte-for-byte today's behaviour (CARD-26).

### Worst-case overflow fallback
- **D-05:** Expected outcome: six badges fit as-is. Estimate for the worst case (six 3-letter codes —
  e.g. LCB/CDM/LCM/CAM/RCM/RCB — with a 3-letter primary at 17px/9px padding) is ≈288px against
  ≈313px available (357px card − 2×12px shell padding − 2×10px name-block padding). **This estimate
  must be confirmed in a real browser, not trusted.**
- **D-06:** If the worst case wraps, **tighten spacing** — reduce badge horizontal padding and/or the
  row `gap` until six fit on one row — keeping font sizes and the three tier styles intact. Do NOT
  force `flex-nowrap`, and do NOT lower the cap below 6 (that would change CARD-25). Keep
  `flex-wrap` on the row as a safety net.

### UI-SPEC waiver
- **D-07:** **UI-SPEC is waived for this phase.** No new visuals — same badges, same tiers, only
  fewer of them. Despite the ROADMAP `**UI hint**: yes`, skip `/gsd-ui-phase 121`; plan with
  `/gsd-plan-phase 121 --skip-ui`.

### Design-note correction
- **D-08:** Update the `sketch-findings-futbold` skill so it no longer says "cap at 4":
  `.claude/skills/sketch-findings-futbold/references/implementation-constraints.md` ("Badge count
  cap: maximum 4" section, the CSS comment "capped at 4 in JS", the "4-badge cap" code sample and
  the "Showing 5+ badges" anti-pattern) and its index row in
  `.claude/skills/sketch-findings-futbold/SKILL.md` ("Badge cap 4"). New rule: cap 6, ranked by
  minutes, displayed in pitch order, pitch-order tie-break, no "+N"; note that sketch 005's "5 wraps"
  finding was superseded by v5.10 CARD-25. Cheap prose fix (CLAUDE.md calibration rule 2 exemption).
  **`.claude/` is gitignored** — this is a local edit with nothing to commit; the plan must not
  try to `git add` it, and the SUMMARY should say it was edited locally.

### Browser proof (success criterion 3)
- **D-09:** Prove layout in a real browser, rendering the real class list / inline styles at the
  card's fixed 357×476 size, in two states: **(a) worst case** — a player with 7+ positions whose
  kept 6 are all 3-letter codes, with a 3-letter primary; **(b) baseline** — a 2-position card.
  Assert the badge row is one line in (a) and the stats panel's top edge sits at the same y in (a)
  and (b). One surface suffices (shared component). The CLAUDE.md scratch-HTML route
  (Tailwind CDN + `python3 -m http.server`, compare offsets) or the running app are both acceptable.
- **D-10:** jsdom cannot observe layout, so vitest tests cover selection/order/tie-break/tiers/%
  only — never assert "one row" from a unit test. Red-check the new selection tests against the
  uncapped component (memory: red-check every regression test).

### Claude's Discretion
- Whether the cap logic is inlined in `PlayerTradingCard.tsx` or extracted into a small pure helper
  for testability.
- Exact padding/gap values if D-06's fallback is needed.
- Handling of unknown position codes (the existing `999` sort sentinel) — they rank last on pitch
  order ties; keep existing behaviour.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` — CARD-25, CARD-26; Out of Scope ("+N" marker, schema change)
- `.planning/ROADMAP.md` § "Phase 121: Trading Card Badge Cap" — 5 success criteria

### Design history
- `.claude/skills/sketch-findings-futbold/references/implementation-constraints.md` — sketch 005
  "cap at 4" rule this phase supersedes (D-08); fixed 476px card height, name block absorbs growth
- `.claude/skills/sketch-findings-futbold/references/trading-card-design.md` § "Position Badges" —
  three-tier style hierarchy that must stay unchanged
- `.claude/skills/sketch-findings-futbold/SKILL.md` — index row to update (D-08)

### Project rules
- `CLAUDE.md` § "UI Components" — truncation/flex lessons and "prove layout in a real browser,
  jsdom cannot"; scratch-HTML + `python3 -m http.server` route
- `CLAUDE.md` § "Testing & Verification" — frontend gate `npm run lint && npm run test && npm run build`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `POSITIONS` (`frontend/src/types/player.ts:7`) — 16 codes in pitch order; the existing sort
  already uses `POSITIONS.indexOf`, reuse it for both display order and the tie-break.

### Established Patterns
- Badge computation lives at `frontend/src/features/player-detail/PlayerTradingCard.tsx:229-248`:
  `totalMinutes` over all positions → `badges` (position + rounded pct) sorted by pitch order →
  `byPct` top-4 for tiers. The cap slots between the minutes ranking and the pitch-order sort.
- Badge row markup at `PlayerTradingCard.tsx:435-475` — `flex gap-1 justify-center flex-wrap`,
  inline-style tiers (primary `5px 9px` / others `4px 7px` padding). Comment "all positions shown"
  at line 435 must be updated.
- Tests: `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` builds `cardStats` with a
  `positionBreakdown` array; badges are queryable by `aria-label="{POS} {pct}% of minutes"`.

### Integration Points
- Consumers: `PlayerDetailPage.tsx`, `features/cards/CardsPage.tsx`, public token view — no prop
  change needed.

</code_context>

<specifics>
## Specific Ideas

- Worst-case fixture for both the unit test and the browser check: 7+ positions where the top 6 by
  minutes are LCB, CDM, LCM, CAM, RCM, RCB (all 3-letter), primary a 3-letter code.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (gsd-core defect 2,
  `milestone_name` read path) — matched on generic keywords only ("one", "fixed", "phase"); tooling
  monitor unrelated to the trading card. Stays pending.

</deferred>

---

*Phase: 121-trading-card-badge-cap*
*Context gathered: 2026-10-15*
