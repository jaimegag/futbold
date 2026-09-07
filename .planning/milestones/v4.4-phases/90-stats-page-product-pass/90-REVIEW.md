---
phase: 90-stats-page-product-pass
reviewed: 2026-09-05T00:00:00Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - frontend/src/components/ui/brand-table.tsx
  - frontend/src/features/stats/AggregateStatsTable.tsx
  - frontend/src/features/stats/AggregateStatsTable.test.tsx
  - frontend/src/features/stats/PositionBreakdownTable.tsx
  - frontend/src/features/stats/PositionBreakdownTable.test.tsx
  - frontend/src/features/stats/TopPerformersTable.tsx
  - frontend/src/features/stats/TopPerformersTable.test.tsx
  - CLAUDE.md
  - scripts/seed-demo.sql
findings:
  critical: 1
  warning: 2
  info: 2
  total: 5
status: issues_found
---

# Phase 90: Code Review Report

**Reviewed:** 2026-09-05T00:00:00Z
**Depth:** standard
**Files Reviewed:** 9
**Status:** issues_found

## Summary

Reviewed the Stats page product-pass surfaces (`BrandTable`, `AggregateStatsTable`,
`PositionBreakdownTable`, `TopPerformersTable`, their tests) plus the two files the diff cross-check
flagged as touched-but-unlisted (`CLAUDE.md`, `scripts/seed-demo.sql`).

The `.tsx`/`.test.tsx` work is solid: the D-12 truncation rule (negative-assertion-first, identity
before class-presence) is followed correctly in all three new/changed test files, the maroon accent
(`#8b1c1c`/`#fdecec`) has exactly one definition (verified by grep — `brand-table.tsx` is the only
place either literal appears under `frontend/src/features/stats/`), the red gradient is inline
`rgba(239, 68, 68, …)` everywhere (never a Tailwind gradient class), the per-row (not fixed-100)
percentage-scaling logic is correctly implemented and the accompanying test (Test B in
`PositionBreakdownTable.test.tsx`) is the right discriminator for it, and the unmapped-position-code
guard (`isPitchPosition`) correctly avoids destructuring an undefined `PITCH` entry before use.

One correctness issue was found in `scripts/seed-demo.sql` that is severe enough to block: it inserts
`team_standings` rows with explicit primary keys but never resets `team_standings_id_seq` in the
sequence-reset block at the bottom of the file, unlike every other table that receives explicit IDs
(`players`, `tournaments`, `matches`, `player_match_stats`, `match_events` are all reset;
`team_standings` is not). Traced against `TeamStanding.java` (`GenerationType.IDENTITY`) and
`TournamentService.addStanding()`, this means the first "Add Standing" call against a freshly seeded
demo database collides with the existing PK (id=1) and surfaces as a **misleading** 409 claiming the
new team already exists. This predates this phase's diff (the diff only touched the
`player_match_position_minutes` block), but the file is in review scope per the scope note and the
defect is live in the reviewed file, so it is reported here.

Two warnings (an avatar-color formula duplicated instead of reused, and a new mobile-card click
target with no keyboard affordance) and two minor info items round out the findings.

## Critical Issues

### CR-01: `team_standings` primary-key sequence never reset — first standings insert after reseed fails with a misleading error

**File:** `scripts/seed-demo.sql:209-222`
**Issue:** The seed inserts `team_standings` rows with explicit ids (1-4, `INSERT INTO team_standings (id, ...)`), but the sequence-reset block at the bottom of the file only calls `setval()` for `players`, `tournaments`, `matches`, `player_match_stats`, and `match_events` — `team_standings` is missing:

```sql
-- lines 209-213
INSERT INTO team_standings (id, tournament_id, team_name, played, won, drawn, lost, goals_for, goals_against, created_at) VALUES
(1, 2, 'Riverbend FC', ...), (2, 2, 'Kestrel Park United', ...), (3, 2, 'Milbrook Wanderers', ...), (4, 2, 'Harborview SC', ...);

-- lines 217-222 — team_standings absent from this list
SELECT setval(pg_get_serial_sequence('players', 'id'), (SELECT MAX(id) FROM players));
SELECT setval(pg_get_serial_sequence('tournaments', 'id'), (SELECT MAX(id) FROM tournaments));
SELECT setval(pg_get_serial_sequence('matches', 'id'), (SELECT MAX(id) FROM matches));
SELECT setval(pg_get_serial_sequence('player_match_stats', 'id'), (SELECT MAX(id) FROM player_match_stats));
SELECT setval(pg_get_serial_sequence('match_events', 'id'), (SELECT MAX(id) FROM match_events));
```

`team_standings.id` is `BIGSERIAL` (`V3__stats_standings_bracket.sql:12`) and the JPA entity uses
`@GeneratedValue(strategy = GenerationType.IDENTITY)` (`TeamStanding.java:15`), i.e. Postgres
`nextval()`. Since the seed never advances that sequence, the first `nextval()` call after seeding
returns `1` — which already belongs to the `Riverbend FC` row. `TournamentService.addStanding()`
(lines 133-160) calls `standingRepository.save(standing)` inside a try/catch that maps
`DataIntegrityViolationException` to:

```java
throw new ResponseStatusException(HttpStatus.CONFLICT,
        "A standing for team '" + req.teamName() + "' already exists in this tournament");
```

So a manager adding a brand-new team (e.g. "Ashcombe Athletic") to the League 2 standings on a
freshly seeded demo database gets a 409 that incorrectly claims that team already exists — the real
cause is the unreset PK sequence colliding on `id=1`, not a duplicate team name. This is a functional
defect a screenshot-capture session (the script's own stated purpose) is likely to hit directly.

**Fix:** Add the missing reset alongside the others:
```sql
SELECT setval(pg_get_serial_sequence('team_standings', 'id'), (SELECT MAX(id) FROM team_standings));
```

## Warnings

### WR-01: Avatar-color formula duplicated instead of reused, drifting from the single canonical implementation

**File:** `frontend/src/features/stats/TopPerformersTable.tsx:81`
**Issue:** `PlayerAvatar.tsx` is the canonical, CLAUDE.md-documented implementation of the avatar
palette rule (`PALETTE[(id >>> 0) % PALETTE.length]`, `PlayerAvatar.tsx:41`). `TopPerformersTable`
needs a smaller (24px) avatar than `PlayerAvatar`'s `SIZE_CLASS` map supports (`md`/`sm` only), so
instead of extending `PlayerAvatar` it hand-rolls the same formula inline:

```tsx
className={`shrink-0 inline-flex items-center justify-center size-6 rounded-full text-white text-[10px] font-bold ${PALETTE[(player.playerId >>> 0) % PALETTE.length]}`}
```

This reimplements — rather than imports — the exact indexing expression CLAUDE.md calls out as a
rule with a documented birthday-paradox history (`(hash >>> 0) % N`, never `Math.abs`). Today the two
copies agree, but nothing enforces that they stay in sync; a future change to `PlayerAvatar`'s
palette-indexing rule (e.g. widening `PALETTE`, or a different seed value) silently diverges here.
**Fix:** Add a third size (e.g. `xs: 'size-6'`) to `PlayerAvatar`'s `SIZE_CLASS` and render
`<PlayerAvatar name={...} photoUrl={null} id={player.playerId} size="xs" />` here instead of
recomputing the color class and markup by hand.

### WR-02: New mobile stat-card list item is a non-interactive `<div onClick>` with no keyboard path

**File:** `frontend/src/features/stats/AggregateStatsTable.tsx:100-104`
**Issue:** The new (this-phase) mobile card-stack view makes each player row navigable via:
```tsx
<div
  key={row.id}
  className="bg-white rounded-md border p-3 cursor-pointer"
  onClick={() => onRowClick(stat.playerId, stat.playerName)}
>
```
A plain `<div>` with only an `onClick` handler is invisible to keyboard/assistive-tech users — there
is no `role="button"`, `tabIndex={0}`, or `onKeyDown` handling `Enter`/`Space`. (`BrandTable`'s
desktop `onRowClick` on `<TableRow>` has the identical gap, but that is pre-existing from Phase 75;
this phase extends the same non-accessible pattern onto a brand-new surface rather than fixing or
avoiding it.)
**Fix:** Either wrap the card content in a `<button type="button" className="... w-full text-left">`
(remembering the truncate-on-button trap from CLAUDE.md — keep the truncating name on an inner
`<span>`, not the button itself) or add `role="button" tabIndex={0}` plus an `onKeyDown` that
activates on `Enter`/`Space`.

## Info

### IN-01: Redundant `getValue()` calls in nullable-cell renderers

**File:** `frontend/src/features/stats/AggregateStatsTable.tsx:50,58`
**Issue:** `cell: info => info.getValue() != null ? info.getValue()!.toFixed(1) : '—'` calls
`info.getValue()` twice per render (once for the null check, once — with a non-null assertion — to
format it). Functionally correct, just needless repetition.
**Fix:**
```tsx
cell: info => {
  const v = info.getValue();
  return v != null ? v.toFixed(1) : '—';
},
```

### IN-02: Mobile card view silently drops `showMinPerGame`/`showPctMinutes`

**File:** `frontend/src/features/stats/AggregateStatsTable.tsx:82-136`
**Issue:** The desktop `BrandTable` columns conditionally include `Min/Game` and `% Min` when the
caller passes `showMinPerGame`/`showPctMinutes`, but the mobile card-stack's fixed 4-stat grid
(`GP`/`Goals`/`Assists`/`Mins`) never surfaces either value regardless of those props. If a caller
passes `showPctMinutes` expecting parity across breakpoints, a phone-width user sees strictly less
information than a desktop user with no visual indication anything was omitted. This may be an
intentional space-constrained design cut (the card grid is fixed at 4 cells) — flagging for
confirmation rather than asserting it's wrong.
**Fix:** If intentional, a one-line comment noting the mobile grid is deliberately capped at 4 stats
would save a future reader from re-deriving this. If not intentional, add the shown stat(s) to the
mobile grid (5th/6th cell, or a compact inline suffix).

---

_Reviewed: 2026-09-05T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
