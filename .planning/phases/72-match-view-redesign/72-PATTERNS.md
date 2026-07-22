# Phase 72: Match-View Redesign - Pattern Map

**Mapped:** 2026-07-22
**Files analyzed:** 4 (1 new component, 1 modified page, 1 sketch artifact, 1 optional new test)
**Analogs found:** 4 / 4

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|-----------------|---------------|
| `frontend/src/features/match/MatchScoreboard.tsx` | component | transform (pure presentational) | `frontend/src/features/roster/PlayerAvatar.tsx` (small presentational component shape) + `MatchDetailPage.tsx`'s own `resultBadge()`/score-display JSX (logic to lift) | role-match (structure) / exact (logic being extracted verbatim) |
| `frontend/src/features/match/MatchDetailPage.tsx` | controller (page) | CRUD (`useQuery` read + two `useMutation` writes) | `frontend/src/features/roster/RosterPage.tsx` (Phase 71 maroon-header restyle shell) + itself (current header/Result section being replaced) | role-match (restyle precedent) / exact (own prior code) |
| `.planning/phases/72-match-view-redesign/sketch/*.html` + `APPROVED-SKETCH.md` | design artifact (throwaway) | n/a | `.planning/phases/71-roster-redesign/sketch/roster-desktop.html` + `roster-mobile.html` + `APPROVED-SKETCH.md` | exact (same gate, same format) |
| `frontend/src/features/match/MatchScoreboard.test.tsx` (likely, optional) | test | transform | `frontend/src/features/roster/PlayerTable.test.tsx` / `frontend/src/features/match/MatchTable.test.tsx` | role-match |

## Pattern Assignments

### `frontend/src/features/match/MatchScoreboard.tsx` (component, transform)

**Analog A — structural shape of a small presentational feature component:** `frontend/src/features/roster/PlayerAvatar.tsx` (full file, 50 lines)

Key conventions to copy:
- Named export, no default export.
- Local, unexported helper constants/functions live above the component (e.g. `PALETTE`, `initials()` in PlayerAvatar; `POSITION_GROUP`, `GROUP_CLASSES` in PositionBadge).
- Props typed inline in the function signature, not a separate `interface` (both `PlayerAvatar` and `PositionBadge` use inline prop typing for small components — but `MatchScoreboard`'s prop list is long enough per UI-SPEC that an `interface MatchScoreboardProps` is fine too; either is acceptable, inline is the house-style default for ≤3 props).
- No data fetching — purely presentational, receives everything via props (exactly what UI-SPEC mandates: "Props (presentational only, no data fetching)").

```typescript
// frontend/src/features/roster/PlayerAvatar.tsx lines 28-50 (full component)
export function PlayerAvatar({
  name,
  photoUrl,
  id,
  size = 'md',
}: {
  name: string;
  photoUrl: string | null;
  id: number;
  size?: 'sm' | 'md';
}) {
  const colorClass = PALETTE[(id >>> 0) % PALETTE.length];
  return (
    <Avatar className={`${SIZE_CLASS[size]} rounded-full ring-2 ring-[#b8b8c8]`}>
      {photoUrl && <AvatarImage src={photoUrl} alt={name} />}
      <AvatarFallback className={`text-white text-xs font-medium ${colorClass}`}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
```

**Analog B — the exact score-formatting + result-badge logic to lift/reuse (do not reimplement):** `frontend/src/features/match/MatchDetailPage.tsx` lines 72-85 and 260-271, plus `frontend/src/types/match.ts` lines 37-48.

```typescript
// MatchDetailPage.tsx lines 72-85 — the W/L/D badge helper (D-04: reuse verbatim, restyled placement only)
const RESULT_CLASS: Record<'W' | 'D' | 'L', string> = {
  W: 'bg-green-100 text-green-800 border-green-300',
  D: 'bg-amber-100 text-amber-800 border-amber-300',
  L: 'bg-red-100 text-red-800 border-red-300',
};

function resultBadge(result: 'W' | 'D' | 'L' | null) {
  if (!result) return null;
  return (
    <Badge variant="outline" className={`text-lg px-3 py-1 ${RESULT_CLASS[result]}`}>
      {result === 'W' ? 'Win' : result === 'D' ? 'Draw' : 'Loss'}
    </Badge>
  );
}
```

```typescript
// frontend/src/types/match.ts lines 37-48 — formatMatchScore(), the score-notation function
// UI-SPEC mandates reusing this rather than reimplementing "–"-separated score formatting.
export function formatMatchScore(m: Pick<Match, 'goalsFor' | 'goalsAgainst' | 'penaltyFor' | 'penaltyAgainst'>): string {
  if (m.goalsFor == null || m.goalsAgainst == null) return '–';
  const pens = m.penaltyFor != null && m.penaltyAgainst != null;
  const home = `${m.goalsFor}${pens ? ` (${m.penaltyFor})` : ''}`;
  const away = `${m.goalsAgainst}${pens ? ` (${m.penaltyAgainst})` : ''}`;
  return `${home} : ${away}`;
}
```

Decision for the executor: `resultBadge`/`RESULT_CLASS` currently live as private helpers inside `MatchDetailPage.tsx`. Since `MatchScoreboard.tsx` needs them too (D-04) and `MatchTable.tsx` already has its own near-duplicate (`resultBadgeClass`, lines 36-41), the plan should either (a) move `resultBadge`/`RESULT_CLASS` into `MatchScoreboard.tsx` and have `MatchDetailPage.tsx` import them from there once the Result `<section>` is deleted, or (b) export them from `types/match.ts` alongside `formatMatchScore` so both `MatchTable.tsx` and `MatchScoreboard.tsx` can share one source. Prefer (a) — `MatchScoreboard.tsx` becomes the new single owner of "how a completed-match result renders," matching the "reuse restyled in the scoreboard" framing of D-04. `formatMatchScore()` itself is already correctly centralized in `types/match.ts` — import it, do not duplicate.

**Env var fallback pattern for "our" team name** (`D-02`/UI-SPEC): `frontend/src/features/tournament/LeagueStandingsTable.tsx` line 25 and `frontend/src/features/player-view/PlayerViewHeader.tsx` line 7 — both use the `?? 'My Team'` fallback (not `'Futbold'`, which is what `AppNav.tsx`/`LoginPage.tsx` use instead — UI-SPEC explicitly names the `'My Team'` variant as the one to match):

```typescript
// LeagueStandingsTable.tsx line 25 / PlayerViewHeader.tsx line 7 — module-scope constant, not re-read per render
const teamName = import.meta.env.VITE_TEAM_NAME ?? 'My Team';
```

**Orientation logic (D-02, net-new — no existing analog, write fresh):** `homeAway === 'HOME'` → us left, opponent right; `'AWAY'` → opponent left, us right; `null` → default us-left (matches today's implicit "vs {opponent}" convention where "us" reads first, per `MatchDetailPage.tsx` line 211's `<h1>vs {match.opponent}</h1>`).

**Truncation convention for long names** (UI-SPEC, mirrors trading-card convention): use `className="truncate"` + `title={fullName}` on the team-name `span`/`div` — same pattern referenced in `sketch-findings-futbold` skill for card name overflow; no direct code in this repo's match feature to copy verbatim, apply the Tailwind `truncate` utility + native `title` attribute directly.

---

### `frontend/src/features/match/MatchDetailPage.tsx` (controller/page, CRUD)

**Analog — Phase 71 maroon-header restyle shell:** `frontend/src/features/roster/RosterPage.tsx` lines 103-123 (title block + maroon underline treatment)

```typescript
// RosterPage.tsx lines 103-123
return (
  <div className="min-h-screen bg-[#f8fafc] px-4 py-6 md:p-6">
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          {/* Maroon title underline per APPROVED-SKETCH.md (refines 71-CONTEXT.md D-01) */}
          <h1 className="text-2xl font-bold inline-block border-b-[3px] border-[#8b1c1c] pb-1">
            Roster
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {players.filter(p => p.active).length} active players
            ...
          </p>
        </div>
        {canWrite && (
          <Button onClick={() => { setEditingPlayer(null); setFormOpen(true); }}>
            Add player
          </Button>
        )}
      </div>
      <PlayerTable ... />
```

Apply the same maroon-accent-restraint discipline here: per UI-SPEC's Color section, the scoreboard card gets exactly ONE brand-accent treatment (border/stripe OR score separator) — do not also add a maroon title underline to `MatchDetailPage.tsx`'s own `<h1>vs {opponent}</h1>` unless the sketch explicitly extends the accent there; the 10%-budget discipline from Phase 71 is the governing precedent, not a mandate to copy the exact underline treatment onto this page's title too.

**Current code being replaced — the "Result" `<section>` and header block to remove/restructure** (own file, lines 202-388 read in full; the two hunks that change):

```typescript
// MatchDetailPage.tsx lines 202-228 — current header (status pill will be added near line ~212, D-06)
return (
  <div className="px-4 py-6 md:p-6 max-w-3xl mx-auto space-y-8">
    {/* Header */}
    <div>
      <Link to="/matches" className="text-sm text-muted-foreground hover:underline">
        &larr; Matches
      </Link>
      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">vs {match.opponent}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {match.matchDate ? format(parseISO(match.matchDate), 'EEEE, MMMM d, yyyy') : '—'}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 mt-1">
          {canWrite && (
            <Button variant="outline" size="sm" onClick={() => setFormOpen(true)}>
              <Pencil className="h-4 w-4 mr-1.5" />
              Edit match
            </Button>
          )}
          <Badge variant="secondary">
            {match.tournamentName}
          </Badge>
        </div>
      </div>
    </div>
```

The read-only status pill (D-06/UI-SPEC §2) is a `Badge variant="secondary"` (or `"outline"`) placed near this date/tournament block — reuse the exact `Badge` import already at line 18, no new import needed. Copy label mapping is `SCHEDULED → "Scheduled"`, `COMPLETED → "Completed"`, `CANCELLED → "Cancelled"` (title case, D-08 legacy-safe — a plain lookup object or ternary chain, matching the `resultBadge()` ternary style already in this file at line 82).

```typescript
// MatchDetailPage.tsx lines 255-271 — the "Result" <section> MatchScoreboard replaces
<section className="space-y-4">
  <h2 className="text-base font-semibold">Result</h2>
  {match.status === 'COMPLETED' && hasScore && (
    <div className="flex items-center gap-4">
      <span className="text-4xl font-bold tabular-nums">
        {match.goalsFor}
        {match.penaltyFor != null ? ` (${match.penaltyFor})` : ''}
        {' – '}
        {match.goalsAgainst}
        {match.penaltyAgainst != null ? ` (${match.penaltyAgainst})` : ''}
      </span>
      {resultBadge(match.result)}
    </div>
  )}
```
This whole block (score display) is superseded by `<MatchScoreboard homeAway={match.homeAway} opponent={match.opponent} goalsFor={match.goalsFor} goalsAgainst={match.goalsAgainst} penaltyFor={match.penaltyFor} penaltyAgainst={match.penaltyAgainst} result={match.result} status={match.status} />` per UI-SPEC's declared props.

**Status `<Select>` reduction (D-07/D-08, lines 346-361 today):**

```typescript
// MatchDetailPage.tsx lines 346-361 — current 3-option Select to reduce to 2 (+ conditional legacy 3rd)
<Select
  value={selectedStatus}
  onValueChange={(v) =>
    setSelectedStatus(v as 'SCHEDULED' | 'COMPLETED' | 'CANCELLED')
  }
>
  <SelectTrigger className="w-44">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="SCHEDULED">Scheduled</SelectItem>
    <SelectItem value="COMPLETED">Completed</SelectItem>
    <SelectItem value="CANCELLED">Cancelled</SelectItem>
  </SelectContent>
</Select>
```
Change: drop the unconditional `<SelectItem value="CANCELLED">` and replace with `{selectedStatus === 'CANCELLED' && <SelectItem value="CANCELLED">Cancelled</SelectItem>}` per UI-SPEC §3 — `selectedStatus` state type (line 94-95: `useState<'SCHEDULED' | 'COMPLETED' | 'CANCELLED'>`) stays unchanged, only the rendered options list changes.

**No-regress read sites to leave untouched (D-10), all in this same file:**
- Line 393: `<SquadPicker matchId={matchId} matchStatus={match.status} canWrite={canWrite} />`
- Line 418: `<PlayerStatsTable matchId={matchId} matchStatus={match.status} canWrite={canWrite} />`
- `showPenalty` derivation (lines 133-137) — depends on `watch()`'d form values, not on anything the header restyle touches.

**Score-save/status-update error pattern (unchanged, D-09 — restyle container only):**
```typescript
// MatchDetailPage.tsx lines 374-387
{canWrite && (updateStatus.isError || updateScore.isError) && (
  <div className="space-y-1">
    {updateStatus.isError && (
      <p className="text-sm text-destructive">
        Failed to update status: {updateStatus.error?.message}
      </p>
    )}
    {updateScore.isError && (
      <p className="text-sm text-destructive">
        Failed to save score: {updateScore.error?.message}
      </p>
    )}
  </div>
)}
```

---

### `.planning/phases/72-match-view-redesign/sketch/*.html` + `APPROVED-SKETCH.md` (design artifact, sketch-first gate)

**Analog:** `.planning/phases/71-roster-redesign/sketch/roster-desktop.html` (full file inspected, lines 1-60 read) + `APPROVED-SKETCH.md` (full file, 58 lines)

Copy the throwaway-HTML scaffold conventions verbatim:
```html
<!-- roster-desktop.html lines 1-46 — scaffold to replicate for the scoreboard sketch -->
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Roster Redesign Sketch — Desktop</title>
<style>
  :root {
    /* Palette anchors — from sketch-findings-futbold/sources/themes/default.css */
    --maroon-base: #450a0a;
    --maroon-light: #8b1c1c;
    --platinum: #b8b8c8;
    --bg: #f8fafc;
    --surface: #ffffff;
    --text: #0f172a;
    --muted: #64748b;
    --border: #e2e8f0;
    --border-strong: #cbd5e1;
    --row-hover: #f8fafc;
  }
  .throwaway-banner {
    max-width: 1100px;
    margin: 0 auto 24px;
    background: #fffbeb;
    border: 1px solid #fcd34d;
    color: #78350f;
    padding: 10px 16px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 700;
    text-align: center;
    letter-spacing: 0.02em;
  }
```
The `.throwaway-banner` (a visible "this is a disposable sketch, not production" banner) and the `:root` CSS custom-property palette anchors are the two conventions to reuse unchanged. Per D-11, the Phase 72 sketch must additionally show: both home/away orientations, the status pill (Scheduled vs Completed), the in-scoreboard W/L/D badge, and the no-score/Scheduled state — likely as stacked example blocks in one HTML file rather than separate desktop/mobile files (Phase 71 needed two files because the mobile card-stack was a structurally different layout; Phase 72's mobile treatment is only a type/spacing shrink of the same 3-column shape per UI-SPEC, so one sketch file with a narrow-viewport example section may suffice — Claude's discretion at plan time).

**`APPROVED-SKETCH.md` format to replicate** (structure only, content will differ):
```markdown
Approved YYYY-MM-DD

# <Feature> — Approved Design Contract

This is the binding design contract for `NN-0X-PLAN.md`. ...

## Visual Direction (approved)
- ...

## Refinement of CONTEXT.md D-0X
`NN-CONTEXT.md` D-0X originally specified: ... . Through the sketch iteration ... **This document refines D-0X** — downstream plans must follow the direction recorded here.

## No-Regress Conventions (explicit — must NOT regress in the React build)
- ...

## Reference Artifacts
- `.planning/phases/NN-.../sketch/....html`
```

---

### `frontend/src/features/match/MatchScoreboard.test.tsx` (test, optional but recommended)

**Analog A (presentational component list-test style):** `frontend/src/features/roster/PlayerTable.test.tsx` lines 1-33 — `makeX()` fixture-builder function + `render()` wrapped in `<MemoryRouter>` (only needed if the component contains a `<Link>`; `MatchScoreboard` per UI-SPEC has no navigation, so `MemoryRouter` is likely unnecessary — plain `render()` suffices).

**Analog B (score-formatting assertions on this exact domain):** `frontend/src/features/match/MatchTable.test.tsx` lines 1-58 — the `makeMatch()` fixture builder is the direct precedent to copy/adapt for `MatchScoreboard`'s props (same field set: `goalsFor`, `goalsAgainst`, `penaltyFor`, `penaltyAgainst`, `homeAway`, `status`, `result`), and its penalty-notation assertion style (`expect(...).toContain('1 (3) : 1 (2)')`) is the pattern for verifying `MatchScoreboard` renders `formatMatchScore()` output correctly, plus new assertions for orientation (home vs away) and the no-score placeholder.

```typescript
// MatchTable.test.tsx lines 8-23 — fixture builder to adapt (drop table-only fields: tournamentId, tournamentName, venue, round)
function makeMatch(overrides: Partial<Match> & { id: number; matchDate: string | null; opponent: string }): Match {
  return {
    tournamentId: 1,
    tournamentName: 'Test Tournament',
    venue: null,
    homeAway: 'HOME',
    status: 'COMPLETED',
    goalsFor: 2,
    goalsAgainst: 1,
    penaltyFor: null,
    penaltyAgainst: null,
    round: null,
    result: 'W',
    ...overrides,
  };
}
```

---

## Shared Patterns

### `useCanWrite` gating (unchanged, applies to `MatchDetailPage.tsx` only — `MatchScoreboard` is read-only/presentational for all viewers)
**Source:** `frontend/src/features/match/MatchDetailPage.tsx` line 88 (`const canWrite = useCanWrite();`), consumed at lines 217, 274, 346, 362.
**Apply to:** the manager score form and status `<Select>`/button stay wrapped in the existing `{canWrite && (...)}` guard — D-09 says restyle in place, not regate.

### Brand accent restraint (10% budget)
**Source:** `.planning/phases/71-roster-redesign/sketch/APPROVED-SKETCH.md` "Visual Direction" + `frontend/src/features/roster/PlayerAvatar.tsx` (platinum ring only) + `RosterPage.tsx` (maroon underline only) + `PlayerTable.tsx` (maroon header-row only, NOT active-row tint — explicitly rejected in Phase 71 review).
**Apply to:** `MatchScoreboard.tsx` gets exactly one accent element (border/stripe or score-separator per UI-SPEC Color section); do not spread maroon/platinum across team names + score + border simultaneously.

### Badge component reuse
**Source:** `frontend/src/components/ui/badge` (shadcn), already imported in `MatchDetailPage.tsx` line 18 and `MatchTable.tsx` line 13.
**Apply to:** the read-only status pill (`variant="secondary"` or `"outline"`, neutral/muted per UI-SPEC hard constraint), the W/L/D result badge inside `MatchScoreboard` (reuse `resultBadge()`/`RESULT_CLASS` verbatim), the `tournamentName` badge (unchanged, stays in header).

### Score-notation single source of truth
**Source:** `frontend/src/types/match.ts` lines 37-48, `formatMatchScore()`.
**Apply to:** `MatchScoreboard.tsx` must import and call this function rather than reimplementing the "–"-separated / penalty-parenthetical notation — it is already shared by `MatchTable.tsx` line 76 (`<span className="tabular-nums">{formatMatchScore(row.original)}</span>`), and `MatchDetailPage.tsx`'s current inline score JSX (lines 262-268) is the one place NOT yet using it — the redesign is the opportunity to consolidate onto the shared helper.

### Numeric form fields (`z.number()` + `valueAsNumber`, unchanged)
**Source:** `frontend/src/features/match/MatchDetailPage.tsx` lines 42-70 (`scoreSchema`) — untouched by this phase per D-09/CLAUDE.md, cited here only so the executor does not accidentally "clean up" the schema while restyling the surrounding form container.

## No Analog Found

None — all four files/artifacts in scope have a strong same-repo, same-or-adjacent-phase analog (Phase 71's sketch-first gate + maroon-restraint restyle is a near-identical precedent to what Phase 72 needs).

## Metadata

**Analog search scope:** `frontend/src/features/match/`, `frontend/src/features/roster/`, `frontend/src/features/tournament/`, `frontend/src/features/player-view/`, `frontend/src/types/match.ts`, `.planning/phases/71-roster-redesign/sketch/`
**Files scanned:** `MatchDetailPage.tsx`, `MatchTable.tsx`, `MatchTable.test.tsx`, `types/match.ts`, `PlayerTable.tsx`, `PlayerTable.test.tsx`, `RosterPage.tsx`, `PlayerAvatar.tsx`, `PositionBadge.tsx`, `LeagueStandingsTable.tsx`, `71-roster-redesign/sketch/APPROVED-SKETCH.md`, `71-roster-redesign/sketch/roster-desktop.html`
**Pattern extraction date:** 2026-07-22
