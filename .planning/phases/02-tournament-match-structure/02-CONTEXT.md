# Phase 2: Tournament & Match Structure - Context

**Gathered:** 2026-03-01
**Status:** Ready for planning

<domain>
## Phase Boundary

Manager can create tournaments, schedule matches within them, enter scores and results,
select squads (starters + subs), and record match events (goals, cards, substitutions).
Stats aggregation and standings are Phase 3. CSV import is Phase 4.

</domain>

<decisions>
## Implementation Decisions

### Navigation
- Top navigation bar with three tabs: **Roster | Tournaments | Matches**
- App name visible in the nav header + logo placeholder (swap real logo in when available)
- Proper URL routing via **react-router** — `/roster`, `/tournaments`, `/tournaments/:id`, `/matches`, `/matches/:id`
- Active tab indicator: **filled pill** style

### Tournament data
- Create tournament fields: name, format (LEAGUE or CUP), season, start_date, end_date
- `start_date` and `end_date` are **optional**
- `season` is a **structured string in a consistent format** (e.g. `"2025-26"` for cross-year, `"2025"` for single-year) — not free text; input should be constrained so season-based filtering queries work reliably later
- Tournament list lives at `/tournaments`; clicking a row navigates to `/tournaments/:id` (tournament detail page listing that tournament's matches)

### Match list & detail
- **Matches tab** (`/matches`) shows a flat list of all matches across all tournaments
- Match row displays: date, opponent, score, tournament name, home/away, status
- Match rows are **color-coded by result**: win (green), draw (amber/yellow), loss (red), not played (neutral/muted)
- `venue` and `home_away` are **optional** — can be filled in later
- Matches have their own detail page at `/matches/:id` — squad and events are managed there
- **Match status is set manually** (SCHEDULED → COMPLETED → CANCELLED); it does not auto-transition when a score is entered
- Score (`goals_for` / `goals_against`) entered on the match detail page only
- W/D/L is **derived from score + COMPLETED status at read time** — never stored

### Match events
- Events can be logged on both **SCHEDULED** (live entry) and **COMPLETED** matches
- Every event requires a **player** and a **minute**
- **Own goals** use an "opponent" marker instead of a roster player (nullable `player_id` + `is_own_goal` flag or equivalent — planner to decide implementation)
- **ASSIST is not a standalone event** — it is attached to a GOAL as an optional `assist_player_id` field
- **SUBSTITUTION is a single event** linking two players: player coming on and player going off (not two separate rows)
- Entry UX: **bulk entry table** — manager fills multiple event rows before hitting Save; also supports adding one event at a time via the same table interface
- Events displayed on match detail page sorted **ascending by minute**

### Squad selection
- Squad selection is **optional at match creation** — can be added/edited from the match detail page
- Squad picker shows **all players (active and inactive)** to support retroactive match entry
- Each squad member is flagged as **STARTER** or **SUB** (bench)
- Squad is **editable freely until the match is COMPLETED**; once completed it is locked
- Locked squad can be unlocked with an **explicit confirmation** from the manager

### Schema changes required (V2 Flyway migration)
The following changes to V1 schema are needed and must be planned as a migration:
- `match_events.event_type` CHECK: remove `ASSIST`, `SUBSTITUTION_IN`, `SUBSTITUTION_OUT`; add `SUBSTITUTION`
- `match_events`: add `assist_player_id BIGINT REFERENCES players(id)` (nullable — used only on GOAL events)
- `match_events`: add `player_out_id BIGINT REFERENCES players(id)` (nullable — used only on SUBSTITUTION events)
- `match_events`: handle own goals (nullable `player_id` + flag — planner to finalize approach)
- `match_squads`: add `role VARCHAR(10) NOT NULL DEFAULT 'STARTER' CHECK (role IN ('STARTER', 'SUB'))`

### Claude's Discretion
- Exact season input control (constrained text field, segmented input, or select of recent seasons)
- Own goal implementation detail (nullable FK + boolean vs other approach)
- Empty states for tournament list, match list, squad picker
- Loading and error states

</decisions>

<specifics>
## Specific Ideas

- Match result color-coding is important for at-a-glance readability — win/draw/loss/not-played should be visually distinct
- Season field must support both cross-year formats ("2025-26") and single-year formats ("2025") depending on the competition
- Squad lock after COMPLETED is a soft lock — manager can always override with confirmation, not a hard restriction

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `Dialog` (Radix/shadcn) — used for all form entry in Phase 1; same pattern applies here
- `Form`, `FormField`, `FormItem`, `FormLabel`, `FormMessage` (RHF + shadcn) — established form pattern
- `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableCell` (shadcn + TanStack Table) — reuse for tournament list, match list, event list
- `Button`, `Input`, `Badge`, `Select` — all available in `src/components/ui/`
- `useXxxMutations.ts` pattern — one hook file per feature for mutations + `invalidateQueries`
- `PositionBadge` — toggleable badge pattern reusable for STARTER/SUB toggle or event type selection

### Established Patterns
- `z.number()` + `valueAsNumber` on `<input>` for numeric fields (minute, score) — do NOT use `z.coerce.number()`
- `open` in `useEffect` deps for Radix Dialog form reset
- `DataIntegrityViolationException` → 409 in service layer
- `ResponseStatusException` from service → `GlobalExceptionHandler` → JSON error
- Feature dirs: `frontend/src/features/<feature>/` with `XxxPage.tsx`, `XxxTable.tsx`, `XxxForm.tsx`, `useXxxMutations.ts`

### Integration Points
- `App.tsx` currently renders `<RosterPage />` directly — needs react-router added (`BrowserRouter`, `Routes`, `Route`)
- No navigation component exists — needs to be created (e.g. `src/components/layout/AppNav.tsx` or similar)
- New feature dirs needed: `frontend/src/features/tournament/`, `frontend/src/features/match/`
- New API modules needed: `src/api/tournaments.ts`, `src/api/matches.ts`
- Backend: new feature packages `com.futbold.tournament/` and `com.futbold.match/` following canonical CRUD pattern

</code_context>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope

</deferred>

---

*Phase: 02-tournament-match-structure*
*Context gathered: 2026-03-01*
