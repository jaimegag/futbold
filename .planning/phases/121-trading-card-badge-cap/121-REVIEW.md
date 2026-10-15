---
phase: 121-trading-card-badge-cap
reviewed: 2026-10-15T13:20:00Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/player-detail/cardBadges.test.ts
  - frontend/src/features/player-detail/cardBadges.ts
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
status: issues_found
---

# Phase 121: Code Review Report

**Reviewed:** 2026-10-15T13:20:00Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found

## Summary

Reviewed the new `selectCardBadges` helper, its call site in `PlayerTradingCard.tsx`, and both
test files, against the diff from `47dfc7ce` and the locked decisions in `121-CONTEXT.md` /
`121-01-PLAN.md`.

The selection logic is correct for every case I traced:
- ranking by raw minutes, with a pitch-order tie-break at the cut (D-01);
- pitch-order display, stable for two unknown codes (it sorts the kept entries in API order);
- the share-of-all-minutes pct with the zero-total guard (D-04), which matches `PositionBars.tsx`
  (same `Math.round(minutes / total * 100)` and the same guard);
- identity for 6 or fewer entries (CARD-26).

The tier code is byte-identical and reads the capped list. The removed `POSITIONS` import has no
other use in the component.

I mentally applied each test's mutation:
- dropping the tie-break reds TIE;
- ranking by pct reds RAW;
- the old `-1` sentinel reds both unknown-code cases;
- re-normalising reds D-04 (CAM 33);
- capping after the pitch sort reds WORST_CASE;
- the uncapped component reds all three render tests.

The tests are not vacuous. Both files pass locally (37/37), and eslint and `tsc -p
tsconfig.app.json` are clean on the touched directory.

I found no blocker. The one real risk is how much room the "one line on every card" claim really
has (WR-01). The rest are comment accuracy and test-fixture hygiene.

## Warnings

### WR-01: The one-row guarantee was measured with 5px of headroom, on one platform only

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:426` (row `gap-1`), `:437-440` (badge padding `5px 9px` / `4px 7px`)
**Issue:** CARD-25's purpose is that the badge row stays on one line, so the stats panel sits at the
same y on *every* card. The SUMMARY's browser proof found only **5px of headroom out of 305px** on
the worst case. That measurement used macOS `ui-sans-serif, system-ui`, which resolves to SF.

The fonts are `system-ui`, so the token view on Android (Roboto) or Windows (Segoe UI) renders with
different bold glyph metrics. 5px is about 1.6% of the row, and one 3-letter code at 14px bold is
about 30px wide. A wider font on any of the six worst-case badges therefore wraps the row. The panel
then drops 25px and the GLS label is clipped: the control run measured exactly this, panel 356 →
381.1 and GLS bottom 475.1 against an inner bottom of 472.

Nothing in the code holds margin against that. Under D-06 the spacing was left alone because the one
measured browser did not wrap. The SUMMARY records this as residual A-04. With this little margin,
the residual is close to the failure the phase exists to remove.

**Fix:** This stays inside D-06's allowed levers (padding/gap only; fonts, tiers and the cap
unchanged). Either:

(a) confirm the worst-case fixture on a Windows or Android browser during UAT before closing, or

(b) take margin now by trimming horizontal padding by 1px. That gains about 12px across 6 badges:
```tsx
...(isPrimary
  ? { background: '#8b1c1c', padding: '5px 8px' }
  : isSecondary
  ? { background: 'rgba(184,184,200,0.18)', padding: '4px 6px' }
  : { background: 'rgba(255,255,255,0.07)', padding: '4px 6px' }),
```
With (b), re-run the D-09 measurement and record the new headroom.

## Info

### IN-01: The docstring's "always inside the top 6" invariant is false under rounded pct

**File:** `frontend/src/features/player-detail/cardBadges.ts:31-32`
**Issue:** The comment says tiers are computed over the capped list because "the top 4 by share are
always inside the top 6 by minutes". The tier code ranks by the *rounded* `pct` and breaks ties by
pitch order, not by raw share. So the invariant fails whenever several positions round to the same
pct.

Probed counterexample: CAM 510, CDM 200, ST 80, RW 54, LW 53, RCM 52, GK 51.
- Before the cap, the top 4 is CAM, CDM, ST, **GK**: GK wins the 5% tie on pitch order, yet it is
  7th by minutes and hidden.
- After the cap, the top 4 is CAM, CDM, ST, **RCM**.

The post-cap behaviour is the right one, and the plan's A-02 accepts it. But the comment states the
opposite of A-02 as a guarantee. A later refactor that "simplifies" by computing tiers before the
cap, trusting this comment, would give a hidden position a tier. The JSX comment at
`PlayerTradingCard.tsx:425` also hardcodes "6" next to the `CARD_BADGE_CAP` constant.

**Fix:** This is a cheap prose fix (calibration rule 2 exemption):
```ts
 * Tiers (primary/secondary) are the caller's job and must be computed over this capped list
 * (D-03, A-02): for exact shares the top 4 always lie inside the top 6 by minutes, but tiers rank
 * by rounded pct, so a rounding tie can otherwise give a hidden position a tier.
```
and say "at most CARD_BADGE_CAP badges" in the JSX comment.

### IN-02: Tier primary ranks by rounded pct while the cap ranks by raw minutes (pre-existing, locked)

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:232`
**Issue:** `byPct` sorts by rounded `pct` and breaks ties by pitch order. Take CB 331 and ST 334 out
of 1000: both read 33%, so **CB** becomes primary with fewer minutes than ST. The same card now uses
raw minutes for the cut (D-01), so the two rankings can disagree on one card. This is pre-existing
and frozen by D-03/CARD-26, so it is not a phase defect. Recorded so it is not mistaken for a
regression.
**Fix:** None this phase. If it is ever revisited, tie-break `byPct` on `b.minutes - a.minutes`
before pitch order (`CardBadge` already carries `minutes`).

### IN-03: The WORST_CASE fixture is duplicated across both test files

**File:** `frontend/src/features/player-detail/PlayerTradingCard.test.tsx:917-926`, `frontend/src/features/player-detail/cardBadges.test.ts:6-15`
**Issue:** The 8-entry worst-case fixture is copied verbatim into both suites (the plan asked for
this). If one copy is edited, the render test and the helper test pin different cases with nothing
to flag the drift. The 6-position fixture is duplicated inline the same way.
**Fix:** Optional. Export the fixtures from `cardBadges.test.ts`, or a small
`cardBadges.fixtures.ts`, and import them in the render suite.

---

_Reviewed: 2026-10-15T13:20:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
