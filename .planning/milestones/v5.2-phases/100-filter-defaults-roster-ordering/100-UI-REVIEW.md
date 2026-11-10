# Phase 100 — UI Review

**Audited:** 2026-09-22
**Baseline:** 100-UI-SPEC.md (approved, behavioral-correction contract — spacing/typography/color/copywriting declared "unchanged")
**Screenshots:** not captured (dev server at :5173 responded 200, but Playwright browsers are not installed in this environment — `npx playwright install` required; audit proceeded on code review plus the phase's own recorded real-browser UAT evidence in 100-03-SUMMARY.md)

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | No new copy introduced; contract explicitly N/A and code confirms it (no new strings added to CardsPage.tsx/PlayerTradingCard.tsx/PlayerTable.tsx). |
| 2. Visuals | 4/4 | Zero new components/variants; hidden grouping column correctly never renders a header or cell — verified by both code and a dedicated negative test. |
| 3. Color | 4/4 | No new color tokens; deactivated-row treatment (`opacity-60 bg-muted/30`) reused byte-for-byte on both renderers. |
| 4. Typography | 4/4 | No new type scale or weight introduced anywhere in the diff. |
| 5. Spacing | 4/4 | No new spacing values; `columnCount` fix (`getVisibleLeafColumns().length`) prevents an off-by-one empty-state colSpan regression the hidden column would otherwise have caused. |
| 6. Experience Design | 3/4 | Filter defaults, tournament preselection, empty-list fallback, and sort-grouping are all correct and well-tested — but a real production defect (roster page freeze on every row action) shipped past 475/475 green tests and was only caught by human real-browser UAT, not by any repo guard. |

**Overall: 23/24**

---

## Top 3 Priority Fixes

1. **No regression guard exists for unstable `state.sorting` object identity causing infinite TanStack re-derivation.** — User impact: `/roster` froze completely (Edit, Add player, Get Link all unresponsive) until a human caught it in a real browser; jsdom's 475/475 green suite gave no signal. — Concrete fix: this was fixed in commit `03f457cf` (stored composed sorting in state with a functional updater instead of rebuilding a fresh array every render) and 3 regression tests were added for the re-render path — confirm those tests assert on identity-stability of `state.sorting` across a wired `setState`-driven re-render (not just a bare `vi.fn()` handler), since the original test gap was exactly a `vi.fn()` handler that never triggered a real re-render.

2. **`CardsPage.tsx`'s three query-loading flags are combined into one blanket `isLoading` gate (line 42), masking which of players/seasons/tournaments is slow.** — User impact: on a slow tournaments fetch, the user sees a generic "Loading cards..." with no indication anything is different from a normal load; this also means the All-Time-fallback effect (line 70-81) is provably unreachable in the current UI (the comment at line 73-75 admits this: "Unreachable today ... but that gate is the only thing holding it"). — Concrete fix: not a blocker for this phase (explicitly out of scope — this is pre-existing behavior), but worth a follow-up: either narrow the loading gate or add a lint-visible `TODO` linking to the dead-code risk, since the fallback path has real test coverage that currently can never execute in production.

3. **Deactivate/Delete still block browser-based verification of this phase's own roster changes.** — User impact: none for end users, but it's a standing verification gap — CLAUDE.md documents that native `confirm()` on Deactivate/Delete freezes any CDP-based automation tool, so any future regression in the deactivated-row grouping this phase just shipped can only be caught by a human clicking through a real browser, exactly as happened with the freeze bug above. — Concrete fix: no code change needed; keep the standing project note that ROST-11-adjacent changes require a human pass below 768px and through Deactivate, and consider a lightweight Playwright/CDP-free integration check (e.g. a `page.on('dialog', d => d.accept())` handler) if this class of regression recurs.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
`frontend/src/features/cards/CardsPage.tsx`, `frontend/src/features/player-detail/PlayerTradingCard.tsx`, `frontend/src/features/roster/PlayerTable.tsx`, `frontend/src/features/roster/columns.tsx` — grepped for new string literals; all user-facing text (tab labels, empty states, error strings) is pre-existing, unchanged. The single new label site is `columns.tsx:27` (`header: ''`) for the hidden grouping column — correctly empty, never rendered.

### Pillar 2: Visuals (4/4)
The hidden `active` column (`columns.tsx:22-30`) is excluded from the header row and body cells via `columnVisibility: { active: false }` (`PlayerTable.tsx:48,78`) and `table.getVisibleLeafColumns().length` for `columnCount` (`PlayerTable.tsx:93`). A dedicated negative test (`PlayerTable.test.tsx`, "never renders the grouping column as a visible header") backs this. No icon-only-button or new focal-point concerns — no new components introduced.

### Pillar 3: Color (4/4)
`PlayerTable.tsx:95-99,121-125` reuses the exact pre-existing `opacity-60 bg-muted/30` classes on both the desktop row and the mobile card wrapper, matching the contract's explicit "unchanged" declaration. `columns.tsx:49-53` reuses `opacity-50 line-through pointer-events-none` on the name link unmodified.

### Pillar 4: Typography (4/4)
No `text-*` or `font-*` class changes appear in any diff across the three touched files. Confirmed against `git diff` referenced in the SUMMARYs' self-checks.

### Pillar 5: Spacing (4/4)
No new padding/margin/gap classes. The one spacing-adjacent correctness fix — `columnCount` switching from `columns.length` to `getVisibleLeafColumns().length` (`PlayerTable.tsx:93`) — prevents the hidden column from inflating the empty-state `colSpan` by one, which the plan's own threat model (T-100-06) flagged and mitigated.

### Pillar 6: Experience Design (3/4)
Strengths: all four filter behaviors (order, default, tournament preselection, empty-list fallback) and all sort-grouping states (ascending/descending × jersey/name, sort-removed, empty, single-row) are pinned in vitest per D-100-13, with a deliberately discriminating fixture (#6 low, #50 high) per D-100-12 — directly addressing a previously recorded non-discriminating-fixture failure mode (D-99-07). The WR-01 per-player reset correctly includes the new All-Time-fallback ref so a second player on the card isn't stranded on a prior player's fallback tab.

Weakness, and the reason this isn't a 4: a genuine production-breaking defect (unstable `state.sorting` reference → infinite re-derivation → frozen `/roster` on every row action) shipped through a fully green 475/475 automated suite and was caught only by human real-browser UAT (100-03-SUMMARY.md, "A production defect was found by this verification"). The SUMMARY itself is candid that "jsdom structurally cannot observe this class of defect" and that the regression tests added (`03f457cf`) guard the re-render *path*, not the *symptom* — meaning any future change to this sort-composition code carries the same blind spot until a human drives a real browser again. This is a real coverage gap in the Experience Design pillar even though the underlying bug was caught and fixed before this review.

---

## Registry Safety

Registry audit: `components.json` present, but UI-SPEC.md declares no third-party registry usage for this phase (Select is shadcn official, pre-existing, unmodified). No registry safety section required.

---

## Files Audited

- `frontend/src/features/cards/CardsPage.tsx`
- `frontend/src/features/player-detail/PlayerTradingCard.tsx`
- `frontend/src/features/roster/PlayerTable.tsx`
- `frontend/src/features/roster/columns.tsx`
- `frontend/src/lib/statsFilterOptions.ts` (referenced, not separately quoted)
- `.planning/phases/100-filter-defaults-roster-ordering/100-UI-SPEC.md`
- `.planning/phases/100-filter-defaults-roster-ordering/100-CONTEXT.md`
- `.planning/phases/100-filter-defaults-roster-ordering/100-01-SUMMARY.md`
- `.planning/phases/100-filter-defaults-roster-ordering/100-02-SUMMARY.md`
- `.planning/phases/100-filter-defaults-roster-ordering/100-03-SUMMARY.md`
