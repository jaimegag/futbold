# Phase 121: Trading Card Badge Cap - Pattern Map

**Mapped:** 2026-10-15
**Files analyzed:** 4 (+2 local-only skill files)
**Analogs found:** 4 / 4 (skill files: edit in place, no analog needed)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` (modify, lines 229-248, 435) | component | transform | itself (existing badge computation) | exact |
| `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` (modify, add describe block) | test | request-response (query-cache seeded render) | same file, lines 452-471 + `renderCard` helper | exact |
| optional `frontend/src/lib/positionBadges.ts` + `.test.ts` (new, if extracted) | utility + test | transform | `frontend/src/lib/slugify.ts` + `slugify.test.ts` | role-match |
| `.claude/skills/sketch-findings-futbold/{SKILL.md,references/implementation-constraints.md}` | doc | n/a | n/a | local edit only |

`.claude/` is gitignored (`git ls-files` finds 0 sketch-findings files). Do not `git add` it; say "edited locally" in the SUMMARY.

## Pattern Assignments

### `PlayerTradingCard.tsx` (component, transform)

**Current computation** (lines 229-248). The cap slots between the `.map` and the pitch-order `.sort`:
```typescript
const positionBreakdown = cardStats?.positionBreakdown ?? [];
const totalMinutes = positionBreakdown.reduce((s, pm) => s + pm.minutes, 0);
const badges = positionBreakdown
  .map(pm => ({
    position: pm.position,
    pct: totalMinutes > 0 ? Math.round((pm.minutes / totalMinutes) * 100) : 0,
  }))
  .sort((a, b) => {
    const ai = POSITIONS.indexOf(a.position as typeof POSITIONS[number]);
    const bi = POSITIONS.indexOf(b.position as typeof POSITIONS[number]);
    return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
  });
const byPct = [...badges].sort((a, b) => b.pct - a.pct).slice(0, 4);   // tiers; unchanged (D-03)
```
Required change:
1. Keep `minutes` on each mapped item. `pct` still uses the ALL-minutes `totalMinutes` (D-04).
2. Rank by raw `minutes` desc, tie broken by `POSITIONS.indexOf` asc, with unknown codes (-1) mapped to 999 as today.
3. `.slice(0, 6)`, then run the existing pitch-order sort on the kept 6.
4. Leave `byPct`/`primaryPos`/`secondarySet` as is. It may keep reading the capped `badges`, since the top 4 are inside the top 6. Caveat: `byPct` ranks by rounded `pct`, while the cap ranks by raw minutes, so in a rounding tie the tier order is unchanged only because the tier sort is stable on the pitch-ordered array. Keep that input order.
5. Update the comment at line 435: `all positions shown; top-4 by pct ...` becomes `max 6 by minutes, pitch order; top-4 by pct ...`.

**Badge row** (line 436): `<div className="flex gap-1 justify-center flex-wrap">`. Keep `flex-wrap` (D-06). If the browser check shows a wrap, tune only the inline `padding` (`'5px 9px'` primary, `'4px 7px'` others, lines 447/449/450) and the `gap-1`. Do not touch the font sizes (17/14/10px).

### `PlayerTradingCard.test.tsx` (test)

**Analog:** same file. No badge test exists yet; `positionBreakdown: []` is the only current usage (lines 83, 463). There is also no `makeStats` variant carrying a breakdown.

**Seed pattern** (lines 452-471). Seed the query cache with a real breakdown, then assert on the aria-labels:
```typescript
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
client.setQueryData(['stats-seasons'], []);
client.setQueryData(['tournaments'], []);
const cardStatsKey = ['player-detail', 'card-stats', 1, 'manager', 'all-time'];
client.setQueryData(cardStatsKey, {
  player: { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null, positions: [] },
  appearances: 10, goals: 0, assists: 0, minutesPlayed: 900,
  positionBreakdown: [ /* { position: 'LCB', minutes: 300 }, ... */ ],
} satisfies StatsResponse);
mockPlayerViewApi.getManagerStats.mockReturnValue(new Promise(() => {}));
renderCard({ client });
```
The `PositionMinute` shape is in `frontend/src/api/playerView.ts` (the `StatsResponse.positionBreakdown` type, line 99). Check its fields before writing fixtures.

Query badges with `screen.getAllByLabelText(/% of minutes$/)`. The label is `"{POS} {pct}% of minutes"`.

Cases to cover (D-10):
- 7+ positions renders exactly 6 badges.
- The 6 kept are the top 6 by raw minutes, displayed in GK-to-ST pitch order (assert DOM order).
- A 6th-place minutes tie goes to the earlier `POSITIONS` index.
- Ranking uses raw minutes, not the rounded pct (a fixture where two positions share a pct but differ in minutes).
- % is share of ALL minutes (the 6 shown sum to less than 100).
- 6 or fewer positions is unchanged (all shown, same pct).
- Worst-case fixture: LCB, CDM, LCM, CAM, RCM, RCB are the top 6, plus a 7th position.
- Do not assert "one row"; jsdom cannot (D-10).

Red-check each new test against the uncapped component before trusting it green. `vi.mock` blocks and the `renderCard` helper are at the top of the file; reuse them, and add a new `describe` at the bottom.

### Optional pure helper (Claude's discretion): `frontend/src/lib/positionBadges.ts`

**Analog:** `frontend/src/lib/slugify.ts` is a single exported pure function with a JSDoc block explaining the rules. `slugify.test.ts` is its colocated test.

Test pattern (`slugify.test.ts`, lines 1-6):
```typescript
import { describe, it, expect } from 'vitest';
import { slugify } from './slugify';

describe('slugify', () => {
  it('lowercases and hyphenates a simple name', () => {
    expect(slugify('Jane Doe')).toBe('jane-doe');
  });
```
If extracted, a helper such as `capBadges(breakdown, 6)` gets its own `.test.ts` for the selection cases. Keep one render-level test in `PlayerTradingCard.test.tsx` to prove the wiring. Inlining is equally acceptable for a one-component phase.

## Shared Patterns

- **Position order:** `POSITIONS` (`frontend/src/types/player.ts:7`, 16 codes, `as const`). Use `POSITIONS.indexOf(x as typeof POSITIONS[number])` with `-1` mapped to 999. Use the same expression for both the tie-break and the display sort.
- **Frontend gate (CLAUDE.md):** `cd frontend && npm run lint && npm run test && npm run build`. Memory note: the full `vitest run` is flaky under parallelism here, so use `--no-file-parallelism` or run the feature directory in isolation for the true result.
- **Browser proof (D-09):** the CLAUDE.md scratch-HTML route (Tailwind CDN + `python3 -m http.server`), with scratch written only under the session scratchpad or `local/`, never the repo root. Compare the badge row height and the stats-panel top y between the worst-case card and a 2-position card at 357x476.

## No Analog Found

None. The skill-file edits (D-08) are prose edits to existing local files, not code patterns.

## Metadata

**Analog search scope:** `frontend/src/features/player-detail`, `frontend/src/lib`
**Pattern extraction date:** 2026-10-15
