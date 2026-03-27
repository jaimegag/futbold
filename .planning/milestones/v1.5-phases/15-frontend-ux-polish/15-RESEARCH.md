# Phase 15: Frontend UX Polish - Research

**Researched:** 2026-03-25
**Domain:** React / TypeScript frontend micro-fixes (Tailwind, React Router, RHF)
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Cup Bracket Winner Styling (CUP-05)**
- D-01: Winner team name and score: `font-bold text-foreground`. Loser team name and score: `text-muted-foreground`. Both currently use `font-medium` — this provides clear contrast without adding color.
- D-02: Determine winner by comparing `homeScore` vs `awayScore`. Apply only when both scores are present (non-null). If `homeScore === awayScore` (draw) or either score is null, no distinction — both teams display as today.
- D-03: The styling applies to both `OUR_MATCH` and `EXTERNAL` match types in `MatchCard`.

**Numeric Input Select-on-Focus (UX-02)**
- D-04: Fire `e.currentTarget.select()` on focus for ALL `type="number"` inputs app-wide — not limited to inputs containing "0". Consistent behavior regardless of current value.
- D-05: Implement as a shared helper exported from `frontend/src/lib/utils.ts`: `export const onFocusSelectAll = (e: React.FocusEvent<HTMLInputElement>) => e.currentTarget.select();`
- D-06: Apply to all `type="number"` inputs in: `PlayerForm.tsx` (jersey number), `MatchDetailPage.tsx` (goals for/against), `MatchEventTable.tsx` (minute), `PlayerStatsTable.tsx` (goals, assists, minutes, etc.).

**Header Logo → Home Link (UX-03)**
- D-07: Wrap the entire logo+name block (the `div` containing `img` and `span`) in a React Router `<Link to="/">`. Single click target for both the logo image and team name text.
- D-08: Add `cursor-pointer` class to the link wrapper. No hover color change — avoid clashing with the muted nav palette.
- D-09: Use React Router `<Link>` (not `<NavLink>`) — this is a brand nav element, not a route tab that needs active styling.

### Claude's Discretion
- Exact Tailwind class composition for the `<Link>` wrapper (keeping existing flex/gap layout intact)
- Whether to strip the default `<a>` underline with `no-underline` utility (expected yes)

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CUP-05 | In cup bracket match rows, the winning team's name and score are visually distinguished (bold or distinct color) from the losing team | D-01/D-02/D-03 in CONTEXT.md; `MatchCard` in `CupBracketSection.tsx` is the sole target; `BracketMatch.homeScore`/`awayScore` are `number | null` |
| UX-02 | Clicking a numeric input that contains "0" selects the entire value, so typing immediately replaces it | D-04/D-05/D-06; `onFocusSelectAll` helper added to `utils.ts`; applied via `onFocus` prop to all `type="number"` inputs in 4 files (plus 3 additional files found in audit — see Open Questions) |
| UX-03 | Clicking the team logo or name in the app header navigates to the home page (`/`) | D-07/D-08/D-09; `AppNav.tsx` modification only; `Link` import addition required |
</phase_requirements>

---

## Summary

Phase 15 is a pure-frontend polish phase. All three requirements are self-contained modifications to existing files — no backend changes, no new components, no new routes, no API calls.

The three changes are independent of each other: winner styling lives entirely in `CupBracketSection.tsx`, the select-on-focus helper lives in `utils.ts` and is wired into four (possibly seven) files via a single prop, and the header link is a two-line change to `AppNav.tsx`.

The only meaningful technical question is the scope of D-06: CONTEXT.md enumerates four files, but a full audit of `frontend/src` reveals seven files containing `type="number"` inputs. D-04 says "ALL `type="number"` inputs app-wide." The three additional files (`LeagueStandingsTable.tsx`, `TournamentForm.tsx`, and `CupBracketSection.tsx`'s `AddExternalMatchForm`) were not listed in D-06. This gap must be resolved in planning — D-04 (the policy) is authoritative over D-06 (the partial enumeration), meaning all seven files should receive the handler.

**Primary recommendation:** Implement all three changes as a single plan with three micro-tasks. Wire `onFocusSelectAll` to all seven files that contain `type="number"` inputs (not just the four listed in D-06), per the "app-wide" intent of D-04.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React Router DOM | v6 (already installed) | `<Link to="/">` for header nav | Project already uses React Router v6 throughout |
| Tailwind CSS v4 | v4 (already installed) | `font-bold`, `text-foreground`, `text-muted-foreground`, `no-underline`, `cursor-pointer` | Project convention per CLAUDE.md |
| shadcn/ui (new-york, slate) | current | Design token source (`text-foreground`, `text-muted-foreground`) | Project convention per CLAUDE.md |

### No New Dependencies
This phase requires zero new npm packages. All tooling (React, React Router, Tailwind, shadcn/ui tokens) is already installed.

**Installation:**
```bash
# None required
```

---

## Architecture Patterns

### Recommended Project Structure
No new files or folders. Changes are confined to existing files:
```
frontend/src/
├── lib/utils.ts                                  # Add onFocusSelectAll export
├── components/layout/AppNav.tsx                  # Wrap logo+name in <Link>
├── features/tournament/CupBracketSection.tsx     # Add winner logic to MatchCard
├── features/roster/PlayerForm.tsx                # Add onFocus to jersey number input
├── features/match/MatchDetailPage.tsx            # Add onFocus to goals for/against
├── features/match/MatchEventTable.tsx            # Add onFocus to minute input
├── features/match/PlayerStatsTable.tsx           # Add onFocus to goals/assists/minutes inputs
├── features/tournament/LeagueStandingsTable.tsx  # Add onFocus (D-04 scope, see Open Questions)
├── features/tournament/TournamentForm.tsx        # Add onFocus (D-04 scope, see Open Questions)
```

### Pattern 1: Select-on-Focus Helper

**What:** A single exported function in `utils.ts` handles the select-all behavior. All call sites import and pass it as the `onFocus` prop.

**When to use:** Any `type="number"` input in the project.

**How it works:** `HTMLInputElement.select()` is a native DOM method that selects all text in the input. Calling it on `e.currentTarget` inside `onFocus` fires synchronously during focus, before the browser renders the cursor position — so the text is always selected when the user lands on the input.

**Example:**
```typescript
// frontend/src/lib/utils.ts
export const onFocusSelectAll = (e: React.FocusEvent<HTMLInputElement>) =>
  e.currentTarget.select();
```

**Call site pattern (shadcn/ui `<Input>`):**
```typescript
import { onFocusSelectAll } from '@/lib/utils';

<Input
  type="number"
  onFocus={onFocusSelectAll}
  {...otherProps}
/>
```

**Call site pattern (bare `<input>` — used in PlayerStatsTable and MatchEventTable):**
```typescript
import { onFocusSelectAll } from '@/lib/utils';

<input
  type="number"
  onFocus={onFocusSelectAll}
  {...otherProps}
/>
```

Note: `MatchEventTable.tsx` and `PlayerStatsTable.tsx` use bare `<input>` elements (lowercase, not shadcn `<Input>`). The same `onFocus` prop works on both.

### Pattern 2: Cup Bracket Winner Styling

**What:** Inline conditional class logic inside the `MatchCard` function component in `CupBracketSection.tsx`.

**When to use:** When `homeScore != null && awayScore != null` (scores are present) and `homeScore !== awayScore` (not a draw).

**How it works:** Compute `homeWins` and `awayWins` booleans, then conditionally apply `font-bold text-foreground` vs `text-muted-foreground` to each team's name and score.

**Example:**
```typescript
// Inside MatchCard — reading directly from match.homeScore / match.awayScore
const scoresComplete = match.homeScore != null && match.awayScore != null;
const homeWins = scoresComplete && match.homeScore! > match.awayScore!;
const awayWins = scoresComplete && match.awayScore! > match.homeScore!;

const homeNameCls = homeWins ? 'font-bold text-foreground' : awayWins ? 'text-muted-foreground' : 'font-medium';
const awayNameCls = awayWins ? 'font-bold text-foreground' : homeWins ? 'text-muted-foreground' : 'font-medium';
```

**Score display split:** The current `score` string combines both team scores as `"3 : 1"` in a single `<span>`. To apply per-team winner styling to the score digits, the score display must be split into three parts: home score, separator, away score — each rendered as separate elements with their own class.

Current structure (single string):
```tsx
<span className="mx-2 text-muted-foreground">{score}</span>
```

Required structure (split for per-team styling):
```tsx
<span className={homeScoreCls}>{homeScoreDisplay}</span>
<span className="mx-1 text-muted-foreground">:</span>
<span className={awayScoreCls}>{awayScoreDisplay}</span>
```

Where `homeScoreCls`/`awayScoreCls` follow the same winner/loser/neutral logic as the name classes.

### Pattern 3: Header Home Link

**What:** Wrap the existing logo+name `<div>` in `AppNav.tsx` with a React Router `<Link to="/">`.

**How it works:** `Link` renders as an `<a>` tag. Adding `className="flex items-center gap-2 mr-4 no-underline cursor-pointer"` preserves the existing layout (flex + gap + margin) while stripping default `<a>` underline and signaling clickability.

**Import change required:** `AppNav.tsx` currently imports only `NavLink` from `react-router-dom`. Must add `Link` to the import.

**Example:**
```tsx
import { NavLink, Link } from 'react-router-dom';

// Replace:
<div className="flex items-center gap-2 mr-4">
  ...
</div>

// With:
<Link to="/" className="flex items-center gap-2 mr-4 no-underline cursor-pointer">
  ...
</Link>
```

### Anti-Patterns to Avoid

- **Using `NavLink` for the brand link:** NavLink adds active styling. The brand logo should always look the same regardless of current route.
- **Splitting score string with `.split(':')`:** Don't parse the score string. Read `match.homeScore` and `match.awayScore` directly from the `BracketMatch` object.
- **Applying winner style when either score is null:** Must guard with `homeScore != null && awayScore != null` before comparing scores.
- **Applying winner style on a draw:** Must check `homeScore !== awayScore` before assigning winner.
- **Using `z.coerce.number()`:** Project CLAUDE.md explicitly forbids this for numeric inputs. Not relevant here since no new Zod schemas are being added, but the existing schemas should not be touched.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Select-all on focus | Custom focus handler with selection range APIs | `e.currentTarget.select()` (native DOM) | `HTMLInputElement.select()` is a 1-line standard API; no custom range logic needed |
| Winner detection | Complex score normalization utility | Direct `homeScore > awayScore` comparison | Both fields are `number | null`; comparison is trivial with null guard |
| Home navigation | `window.location.href = '/'` or `useNavigate()` | `<Link to="/">` from react-router-dom | Link provides client-side routing, SPA behavior, and no full page reload |

---

## Common Pitfalls

### Pitfall 1: Score Split in MatchCard
**What goes wrong:** The current `score` variable is a single string `"3 : 1"`. If you apply winner styling to this string as one unit, you cannot style home and away scores independently. You'd either make the whole score bold (wrong — loser's score shouldn't be bold too) or leave it unstyled.
**Why it happens:** The existing code was written for uniform display; per-team distinction wasn't needed before.
**How to avoid:** Do not use the `score` string for the winner-styled rendering. Render `match.homeScore` and `match.awayScore` as separate elements with individual class bindings.
**Warning signs:** If the score display looks bold on both sides when one team wins, the score was not split.

### Pitfall 2: onFocus Conflicts With RHF-Spread Props
**What goes wrong:** In `PlayerForm.tsx`, the jersey number input uses `{...field}` spread from RHF's `render` prop. If RHF's `field` object includes its own `onFocus`, the spread will overwrite the `onFocusSelectAll` handler (or vice versa, depending on order).
**Why it happens:** `{...field}` spreads all RHF-controlled props. RHF v5 does pass an `onFocus` in `field`.
**How to avoid:** Place `onFocus={onFocusSelectAll}` AFTER the `{...field}` spread, so it takes precedence:
```tsx
<Input
  type="number"
  {...field}
  onFocus={onFocusSelectAll}  // after spread — wins
  value={...}
  onChange={...}
/>
```
RHF's internal `onFocus` tracks field interaction for `isTouched`; `onFocusSelectAll` also calls `select()`. The two do not conflict in behavior, but the prop that appears last in JSX wins the assignment. Since `onFocusSelectAll` is what the user cares about, it should come last.

### Pitfall 3: `register()` Spread in MatchDetailPage
**What goes wrong:** The goals for/against inputs in `MatchDetailPage.tsx` use `{...register('goalsFor', { valueAsNumber: true })}`. Like RHF `field`, `register()` returns an object that may include `onFocus`. Same ordering issue applies.
**How to avoid:** Same fix — add `onFocus={onFocusSelectAll}` after the `{...register(...)}` spread.

### Pitfall 4: Missing `no-underline` on Link Wrapper
**What goes wrong:** A bare `<Link>` in React Router renders as `<a>`, which browsers style with default underline. The header would show an underline under the team name and potentially the logo.
**How to avoid:** Include `no-underline` (Tailwind utility) in the `Link`'s className. This is listed under Claude's Discretion in CONTEXT.md — the expected answer is yes, include it.

### Pitfall 5: D-06 Enumeration vs D-04 Policy Mismatch
**What goes wrong:** CONTEXT.md D-06 lists 4 files, but D-04 states "ALL `type="number"` inputs app-wide." A full audit found 7 files with `type="number"` inputs. If the plan only covers 4 files, 3 files are missed:
- `LeagueStandingsTable.tsx` — edit row inputs and add-form inputs
- `TournamentForm.tsx` — game duration input
- `CupBracketSection.tsx` — `AddExternalMatchForm` home/away score inputs
**How to avoid:** The plan MUST address all 7 files. See Open Questions section.

---

## Code Examples

Verified patterns from reading actual source files:

### Current MatchCard structure (CupBracketSection.tsx, lines 17–41)
```tsx
function MatchCard({ match, onDelete }: { match: BracketMatch; onDelete: () => void }) {
  const home = match.isOurTeamHome && match.type === 'OUR_MATCH' ? teamName : match.homeTeam;
  const away = !match.isOurTeamHome && match.type === 'OUR_MATCH' ? teamName : match.awayTeam;
  const score = match.homeScore != null && match.awayScore != null
    ? `${match.homeScore} : ${match.awayScore}`
    : '? : ?';

  return (
    <div className={`flex items-center justify-between rounded-md border px-3 py-2 text-sm ${match.type === 'OUR_MATCH' ? 'bg-muted/50' : ''}`}>
      <span className="tabular-nums">
        <span className="font-medium">{home}</span>
        <span className="mx-2 text-muted-foreground">{score}</span>
        <span className="font-medium">{away}</span>
      </span>
      ...
    </div>
  );
}
```

### After CUP-05 change (target shape)
```tsx
function MatchCard({ match, onDelete }: { match: BracketMatch; onDelete: () => void }) {
  const home = match.isOurTeamHome && match.type === 'OUR_MATCH' ? teamName : match.homeTeam;
  const away = !match.isOurTeamHome && match.type === 'OUR_MATCH' ? teamName : match.awayTeam;
  const scoresComplete = match.homeScore != null && match.awayScore != null;
  const homeWins = scoresComplete && match.homeScore! > match.awayScore!;
  const awayWins = scoresComplete && match.awayScore! > match.homeScore!;
  const homeNameCls = homeWins ? 'font-bold text-foreground' : awayWins ? 'text-muted-foreground' : 'font-medium';
  const awayNameCls = awayWins ? 'font-bold text-foreground' : homeWins ? 'text-muted-foreground' : 'font-medium';
  const homeScoreCls = homeWins ? 'font-bold text-foreground' : awayWins ? 'text-muted-foreground' : '';
  const awayScoreCls = awayWins ? 'font-bold text-foreground' : homeWins ? 'text-muted-foreground' : '';

  return (
    <div className={`flex items-center justify-between rounded-md border px-3 py-2 text-sm ${match.type === 'OUR_MATCH' ? 'bg-muted/50' : ''}`}>
      <span className="tabular-nums">
        <span className={homeNameCls}>{home}</span>
        <span className="mx-1 text-muted-foreground"> </span>
        {scoresComplete ? (
          <>
            <span className={homeScoreCls}>{match.homeScore}</span>
            <span className="mx-1 text-muted-foreground">:</span>
            <span className={awayScoreCls}>{match.awayScore}</span>
          </>
        ) : (
          <span className="text-muted-foreground">? : ?</span>
        )}
        <span className="mx-1 text-muted-foreground"> </span>
        <span className={awayNameCls}>{away}</span>
      </span>
      ...
    </div>
  );
}
```

### Current AppNav.tsx structure (lines 14–40)
```tsx
import { NavLink } from 'react-router-dom';
// ...
<nav className="border-b bg-background px-6 py-3 flex items-center gap-6">
  <div className="flex items-center gap-2 mr-4">
    {logoUrl && (
      <img src={logoUrl} alt={teamName} className="h-10 w-auto object-contain" />
    )}
    <span className="font-bold text-lg">{teamName}</span>
  </div>
  ...
```

### After UX-03 change (target shape)
```tsx
import { NavLink, Link } from 'react-router-dom';
// ...
<nav className="border-b bg-background px-6 py-3 flex items-center gap-6">
  <Link to="/" className="flex items-center gap-2 mr-4 no-underline cursor-pointer">
    {logoUrl && (
      <img src={logoUrl} alt={teamName} className="h-10 w-auto object-contain" />
    )}
    <span className="font-bold text-lg">{teamName}</span>
  </Link>
  ...
```

### BracketMatch type (tournament.ts, lines 67–76) — confirmed field types
```typescript
export interface BracketMatch {
  id: number;
  type: 'OUR_MATCH' | 'EXTERNAL';
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;   // null = no score recorded
  awayScore: number | null;   // null = no score recorded
  isOurTeamHome: boolean;
  matchId: number | null;
}
```

---

## Runtime State Inventory

Step 2.5 SKIPPED — this is not a rename/refactor/migration phase.

---

## Environment Availability

Step 2.6: Scoped to frontend only. All required tooling is already installed in the project (`react-router-dom`, Tailwind v4, shadcn/ui). No external services, CLIs, or runtimes beyond Node.js are needed.

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| react-router-dom | UX-03 Link component | Already installed | v6 (in use) | — |
| Tailwind CSS v4 | All styling changes | Already installed | v4 (in use) | — |

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (^4.0.18) — installed but not configured |
| Config file | None (vite.config.ts has no `test` block) |
| Quick run command | `cd frontend && npx vitest run` — once Wave 0 sets up config |
| Full suite command | `cd frontend && npx vitest run` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| UX-02 | `onFocusSelectAll` exports a function that calls `e.currentTarget.select()` | unit | `cd frontend && npx vitest run src/lib/utils.test.ts` | ❌ Wave 0 |
| CUP-05 | Winner/loser/draw/null-score class logic is correct | unit | `cd frontend && npx vitest run src/features/tournament/CupBracketSection.test.ts` | ❌ Wave 0 |
| UX-03 | AppNav renders a link to "/" | manual-only | — | — |

**UX-03 rationale for manual-only:** Testing that a `<Link to="/">` renders and navigates requires jsdom + React Router provider setup. For a 2-line change, manual verification (click header logo, confirm URL becomes `/`) is sufficient. The test cost exceeds the value.

### Sampling Rate
- **Per task commit:** Manual visual check in browser
- **Per wave merge:** `cd frontend && npx vitest run` (once Wave 0 creates test files)
- **Phase gate:** All tests green + manual UX check before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `frontend/src/lib/utils.test.ts` — covers UX-02 (onFocusSelectAll helper)
- [ ] `frontend/src/features/tournament/CupBracketSection.test.ts` — covers CUP-05 (winner logic)
- [ ] `frontend/vitest.config.ts` or test block in `vite.config.ts` — Vitest is installed but `package.json` has no `test` script and `vite.config.ts` has no `test` block
- [ ] `frontend/package.json` test script: `"test": "vitest run"`

---

## Open Questions

1. **D-06 scope: 4 files or 7 files?**
   - What we know: D-04 says "ALL `type="number"` inputs app-wide." D-06 enumerates only 4 files.
   - What's unclear: Were `LeagueStandingsTable.tsx`, `TournamentForm.tsx`, and `CupBracketSection.tsx`'s `AddExternalMatchForm` intentionally omitted, or were they simply missed during discussion?
   - Full list of files with `type="number"` inputs: `PlayerForm.tsx`, `MatchDetailPage.tsx`, `MatchEventTable.tsx`, `PlayerStatsTable.tsx`, `LeagueStandingsTable.tsx`, `TournamentForm.tsx`, `CupBracketSection.tsx`.
   - Recommendation: Honor D-04 (the policy intent). The plan should apply `onFocusSelectAll` to all 7 files. The three extra files are straightforward — one prop addition per input.

2. **Score display split layout: spacing between teams**
   - What we know: The current layout uses a single `<span>` containing `home | score | away` as inline text. Splitting score into `homeScore : awayScore` changes spacing.
   - What's unclear: Exact spacing desired between team name and score digits after split.
   - Recommendation: Use `mx-1` for the colon separator and `mx-2` gaps around the score block to match the visual rhythm of the current layout. Planner should verify against the existing `mx-2 text-muted-foreground` score span spacing.

---

## Sources

### Primary (HIGH confidence)
- Source code read directly: `AppNav.tsx`, `CupBracketSection.tsx`, `utils.ts`, `tournament.ts`, `PlayerForm.tsx`, `MatchDetailPage.tsx`, `MatchEventTable.tsx`, `PlayerStatsTable.tsx`, `LeagueStandingsTable.tsx`, `TournamentForm.tsx`
- `CONTEXT.md` Phase 15 — locked decisions from user discussion
- `REQUIREMENTS.md` v1.5 — requirement text for CUP-05, UX-02, UX-03
- `CLAUDE.md` — project conventions (Tailwind v4, shadcn/ui new-york slate, RHF v5 + Zod v4 patterns)

### Secondary (MEDIUM confidence)
- MDN HTMLInputElement.select() — native DOM API, universally supported, stable

### Tertiary (LOW confidence)
- None

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all required libraries already installed; verified in package.json
- Architecture: HIGH — source files read directly; no ambiguity in patterns
- Pitfalls: HIGH — identified from direct code inspection (RHF spread ordering, score split, D-04 vs D-06 gap)

**Research date:** 2026-03-25
**Valid until:** Stable — no external dependencies; code won't change unless another phase modifies these files
