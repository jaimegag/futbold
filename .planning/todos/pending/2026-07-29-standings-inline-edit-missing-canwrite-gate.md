---
created: 2026-07-29T00:00:00.000Z
title: LeagueStandingsTable inline edit/delete/add-team controls are not gated by useCanWrite()
area: frontend
resolves_phase: 82
files:
  - frontend/src/features/tournament/LeagueStandingsTable.tsx
  - frontend/src/hooks/useCanWrite.ts
  - frontend/src/features/tournament/TournamentDetailPage.tsx
---

## Problem

`LeagueStandingsTable.tsx` renders its write controls unconditionally:

- per-row **Edit** / **Del** buttons (the `!row.isOurTeam` branch)
- the **+ Add team** button and its add-team form
- the inline **Save** / **Cancel** controls while a row is being edited

None of them consult `useCanWrite()`. Every other write surface in the app does —
Phase 50 (v3.0, VIEW-01–05) established a single `useCanWrite()` gate as the one source of
truth for write-control visibility, and threaded it through every add/edit/delete/import
control plus the `/import` route guard.

**A read-only `ROLE_VIEWER` account therefore sees editing affordances on any LEAGUE
tournament detail page that it cannot actually use.**

## Severity: low — cosmetic, not a security hole

Writes are genuinely blocked server-side. Phase 50 deliberately enforced viewer restrictions
at the API with Spring Security method/role matchers returning 403, precisely because "UI
hiding is cosmetic; real enforcement must be server-side and independent of the client"
(PROJECT.md Key Decisions). A viewer clicking Del here gets a 403, not a deletion.

So this is a **UX inconsistency**, not a privilege escalation: buttons that promise an action
they can't perform, and an error the user can't act on.

## Provenance — not a Phase 75 regression

Traced to **Phase 3** (commit `2301998`), which predates the viewer role entirely (Phase 50,
v3.0). When Phase 50 swept the app applying `useCanWrite()`, this component was missed.

Phase 75 surfaced it but deliberately did not fix it: decision **D-10** scoped that phase's
change to `LeagueStandingsTable` to header + shell classes only, explicitly leaving the
inline-edit state machine and mutation wiring untouched, because the component has **no
dedicated test file** and its edit flow is unguarded by tests. Widening the change there
would have meant editing untested stateful code inside a restyling phase.

Found by `gsd-verifier` during Phase 75 goal verification and recorded as an informational,
non-blocking finding in `75-VERIFICATION.md`.

## Solution

1. Call `useCanWrite()` in `LeagueStandingsTable` and gate all three control groups on it:
   the per-row Edit/Del pair, the `+ Add team` button and its form, and the Save/Cancel
   controls. Follow the pattern already used in `PlayerTable`/`RosterPage`,
   `MatchTable`/`MatchesPage`, and `TournamentTable`/`TournamentPage`.
2. **Take `canWrite` as a prop — the plumbing already exists.** `TournamentDetailPage` already
   calls `useCanWrite()` (line 15) and already passes the result to its *other* child on the
   same page: `<CupBracketSection tournamentId={tournamentId} canWrite={canWrite} />` (line 126),
   which threads it down into `MatchCard`. `LeagueStandingsTable` is rendered from the same
   component with `tournamentId` only. The fix is to pass the identical prop that its sibling
   already receives — a one-line call-site change plus the gates inside.
3. **Add the missing test file.** `LeagueStandingsTable.test.tsx` does not exist. At minimum
   assert that with `useCanWrite` mocked `false` no Edit/Del/Add-team control renders, and
   with it mocked `true` they all do — mirroring the `hideActions` authz test added to
   `MatchTable.test.tsx` in Phase 75 (75-03). This closes the "unguarded stateful code" gap
   that made D-10 conservative in the first place.

## Definition of done

- No write control in `LeagueStandingsTable` renders for a `ROLE_VIEWER` session.
- `LeagueStandingsTable.test.tsx` exists and covers both the write-allowed and read-only cases.
- Existing inline-edit behavior for a manager is unchanged (add / edit / save / cancel / delete
  all still work).
- Frontend gate green: `cd frontend && npm run lint && npm run test && npm run build`.

## Notes

- **`CupBracketSection.tsx` was checked and is NOT affected** — despite also having inline
  score editing (v1.5), it correctly receives `canWrite` as a prop and threads it into
  `MatchCard`. That makes `LeagueStandingsTable` the lone outlier on its own page, and confirms
  Phase 50's sweep hit the bracket but skipped the standings table.
- A wider sweep for other ungated mutation controls is still worth a few minutes during
  discussion, since Phase 50 demonstrably missed at least one component.
