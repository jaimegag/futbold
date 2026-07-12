# Phase 63: League Standings-First Reorder - Context

**Gathered:** 2026-07-08
**Status:** Ready for planning

<domain>
## Phase Boundary

On the tournament detail page (`frontend/src/features/tournament/TournamentDetailPage.tsx`), for **LEAGUE**-format tournaments, the **League Standings** block renders **above** the Matches section. **CUP**-format tournaments keep their current order (Matches → Cup Bracket) — unchanged.

This is UX-08, the only requirement in this phase. It is a section-ordering change in a single component. No backend, no data-model, no new routes, no changes to `LeagueStandingsTable` or `CupBracketSection` internals.

</domain>

<decisions>
## Implementation Decisions

### Section ordering
- **D-01:** LEAGUE order is **always** Standings-first, gated only on `tournament.format === 'LEAGUE'` — **not** conditional on whether standings has data. A brand-new league with no results still leads with the standings block, which renders its own graceful empty state (`LeagueStandingsTable` already shows "No standings data yet." at zero rows). No data-dependent ordering branch.
- **D-02:** CUP order is untouched: Matches section, then Cup Bracket section. The standings block stays LEAGUE-gated and absent for cups.
- **D-03:** Mechanically, this is relocating the existing `{tournament.format === 'LEAGUE' && (...)}` standings block to render **before** the shared Matches `<div>` (currently at ~line 111). The Matches section is shared by both formats and stays in place; only the standings block moves ahead of it. Cup bracket block stays after Matches. (Implementation detail — Claude's discretion on exact JSX arrangement, as long as observed order matches D-01/D-02.)

### Visual treatment
- **D-04:** **Pure reorder — no restyle.** Section headings ("League Standings", "Matches") and spacing stay exactly as-is; only the order swaps. Scope is ordering, not styling.
  - **UAT note:** user wants to eyeball the reordered layout during UAT to confirm it "looks good enough." If the pure reorder reads awkward (e.g. spacing/emphasis), a light visual tweak may be revisited then — but the plan ships pure-reorder first.

### Copy
- **D-05:** While in this file, simplify the Matches empty-state hint from `"No matches in this tournament yet. Create matches from the Matches tab."` to just **`"No matches in this tournament yet."`** — drop the "Matches tab" cross-reference for a cleaner standalone message. (The /matches view still exists this milestone; this is a copy cleanup, not a functional change.)

### Testing
- **D-06:** Add automated coverage. There is **no** existing `TournamentDetailPage` test today (only `TournamentTable.test.tsx`). Add a `TournamentDetailPage.test.tsx` (RTL) asserting DOM **section order** for both formats:
  - LEAGUE → "League Standings" heading appears **before** "Matches" heading in the document.
  - CUP → "Matches" heading appears **before** "Cup Bracket" heading, and no "League Standings" heading is present.
  - This is a regression lock against a future accidental reorder. Fits the project's frontend test-gate culture (`cd frontend && npm run lint && npm run test && npm run build`).

### Claude's Discretion
- Exact JSX structuring of the moved block, mock/query-client setup for the new RTL test, and how the test stubs `LeagueStandingsTable` / `CupBracketSection` / the matches query. Follow existing test patterns (`TournamentTable.test.tsx`, `MatchTable.test.tsx`).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirement
- `.planning/REQUIREMENTS.md` §Tournament UI — UX-08 (the sole requirement; League-only, cup unchanged).

### Code under change
- `frontend/src/features/tournament/TournamentDetailPage.tsx` — the file being reordered. Current order (as scouted): header/metadata `<dl>` → Matches section (~line 111, shared) → League Standings block (~line 185, LEAGUE-gated) → Cup Bracket block (~line 193, CUP-gated).
- `frontend/src/features/tournament/LeagueStandingsTable.tsx` — renders its own loading + empty state ("No standings data yet." at `rows.length === 0`); confirms D-01 (leading with an empty league degrades gracefully). Not modified.
- `frontend/src/features/tournament/CupBracketSection.tsx` — cup bracket block; not modified.

### Test patterns to mirror
- `frontend/src/features/tournament/TournamentTable.test.tsx`
- `frontend/src/features/match/MatchTable.test.tsx`

No external ADRs/specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `LeagueStandingsTable` and `CupBracketSection` are self-contained — the reorder only moves their wrapper `<div>` blocks; no prop or internal changes.
- Existing RTL test files (`TournamentTable.test.tsx`, `MatchTable.test.tsx`) provide the QueryClient/render harness pattern for the new `TournamentDetailPage.test.tsx`.

### Established Patterns
- Format-gated rendering already exists in the file via `{tournament.format === 'LEAGUE' && (...)}` and `{tournament.format === 'CUP' && (...)}` — the reorder reuses this exact gating, just relocating the LEAGUE block.
- Frontend test gate (CLAUDE.md): any phase touching `frontend/` must run `cd frontend && npm run lint && npm run test && npm run build` and not complete while red.

### Integration Points
- `TournamentDetailPage` renders via `/tournaments/:id` route; both manager (session) and viewer roles reach it. No auth/role changes here.

</code_context>

<specifics>
## Specific Ideas

- User wants to validate the reordered layout visually during UAT before considering it final (D-04 UAT note) — otherwise no bespoke visual requirements.

</specifics>

<deferred>
## Deferred Ideas

- **Global `/matches` view rework** (remove or scope-to-recent, relocate "Add match" into the tournament page) — considered and declined for v3.5; tracked in `.planning/REQUIREMENTS.md` Future Requirements. Not in this phase.
- **CI min-instances enforcement** and the **always-warm cost measurement (RUN-04)** / **runbook collapse (DOC-09)** — separate v3.5 phases (65, 64). Not in this phase.

None of these were in-scope for Phase 63 — discussion stayed within the standings-reorder boundary.

</deferred>

---

*Phase: 63-league-standings-first-reorder*
*Context gathered: 2026-07-08*
