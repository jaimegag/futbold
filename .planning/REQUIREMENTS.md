# Requirements: Futbold — v4.1

**Defined:** 2026-07-27
**Milestone:** v4.1 Design Consistency, Match Events UX & Guard Extraction
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v4.1 Requirements

Requirements for this milestone. Each maps to exactly one roadmap phase.

### Table Design Rollout

The v4.0 roster redesign (Phase 71) established an approved table treatment that only `/roster`
uses. These requirements roll it out to the remaining primary table views.

Reference implementation: `frontend/src/features/roster/PlayerTable.tsx` +
`RosterPage.tsx`. The treatment is: maroon `#8b1c1c` inverted header row with `#fdecec` bold
text, radius-clipped shell (`rounded-md border overflow-hidden`), roomier neutral data rows
(`[&_td]:py-3`), `#f8fafc` min-h-screen page background, and a maroon-underlined page title.

- [x] **TBL-01**: A human-approved throwaway HTML mockup exists for the matches and tournaments
      tables before any React is written, and it resolves whether `MatchTable`'s W/L/D row tinting
      (`bg-green-50` / `bg-red-50` / `bg-amber-50`) survives the restyle or gives way to the
      roster's neutral rows
- [x] **TBL-02**: Manager sees `/matches` rendered in the approved table treatment — including the
      page shell (background + underlined title) — with row-click navigation, date-desc default
      sort, nulls-last ordering, and the W/L/D badge column all preserved
- [x] **TBL-03**: Manager sees `/tournaments` rendered in the approved table treatment — including
      the page shell — with name-link navigation, start-date-desc default sort, and the
      LEAGUE/CUP format badge all preserved
- [x] **TBL-04**: Manager sees the tournament detail page's `LeagueStandingsTable` and its
      in-tournament matches list in the same treatment, with the v3.5 standings-first section
      order for LEAGUE (standings above matches) and CUP order (matches → bracket) unchanged
- [x] **TBL-05**: On a phone (below the `md` breakpoint), `/matches` and `/tournaments` each render
      a card-stack instead of a horizontally-scrolling table, mirroring the roster's card-stack
      pattern; every action available on the desktop row is reachable from the card

### Match Events

Today `MatchEventTable` is a spreadsheet-style edit grid that managers see unconditionally, and
viewers get a stripped read-only table. The entry flow itself is **not** in scope — the
bulk-replace edit grid keeps working as it does today.

- [x] **MATCH-07**: Anyone viewing a match sees its events as a chronological timeline ordered by
      minute — per-event-type icon, player name, and minute — styled in the v4.0 visual language
      so it reads coherently under the redesigned `MatchScoreboard`
- [x] **MATCH-08**: The timeline shows the full detail that today's read-only viewer table silently
      drops — goal assists, the player substituted off, own goals, and opponent goals — so a token
      viewer sees the same event facts a manager does
- [x] **MATCH-09**: A manager can switch the events section from the timeline to the existing edit
      grid via an "Edit events" control and back again; the grid's save/validation behavior is
      unchanged, and a viewer never sees the control
- [x] **MATCH-10**: The events section is usable on a phone — no horizontal scroll and no
      fixed-width controls overflowing the viewport — in both the timeline and, where a manager
      is editing, the edit grid
- [x] **MATCH-11**: A human-approved throwaway HTML mockup of the events timeline exists before any
      React is written

### DB Import Guard

The carried-forward v4.0 todo
(`.planning/todos/pending/2026-07-26-extract-confirm-target-guard-shared-helper.md`). Ordered so
the coverage asymmetry is closed **before** the shared helper is introduced.

- [x] **TEST-04**: `scripts/db-import-cloudsql.sh` has DB-free automated coverage of everything it
      does before `cloud-sql-proxy` starts — argument validation, connection-URL parsing, and the
      typed-name comparison — mirroring how `scripts/__tests__/seed-demo.test.sh` tests a
      destructive script's rejection branches with no database at all
- [x] **OPS-10**: The type-to-confirm guard exists in exactly one place —
      `scripts/lib/confirm-target.sh`, sourced by both `db-import-railway.sh` and
      `db-import-cloudsql.sh` — with no copy of the guard body left in either importer
- [x] **OPS-11**: `bash scripts/__tests__/db-migration.integration.test.sh` passes **unmodified**
      (67 assertions, 0 failures) against the refactored scripts; needing to relax an assertion is
      treated as evidence the refactor changed behavior, not as a test to fix
- [x] **OPS-12**: `docs/DB-MIGRATION.md` reflects the extracted structure, and its §Test Coverage
      section states plainly what is directly exercised, what is covered indirectly, and what
      remains manually verified only — including one recorded manual `db-import-cloudsql.sh` run
      against a non-production target

## Future Requirements

Acknowledged but deferred — not in the v4.1 roadmap.

### Table Design Rollout

- **TBL-F1**: Apply the treatment to the stats tables — `AggregateStatsTable` (a raw `<table>`, not
  shadcn, so a structural conversion rather than a restyle), `TopPerformersTable`,
  `PositionBreakdownTable`
- **TBL-F2**: Apply the treatment to the import tables — `ImportHistoryTable`, `ImportPreviewTable`

### DB Import Guard

- **OPS-F1**: Adopt `seed-demo.sh`'s `guard_url()` query-string rejection (the `?host=` / `?dbname=`
  libpq-override defense) in the importers' type-to-confirm guard

### Deploy

- **RUN-F1**: A general enforced/parameterized CI `--min-instances` mechanism (the backend value is
  currently hardcoded `min-instances=1` in both deploy files)

### Matches

- **UX-F1**: Global `/matches` view rework (removal was considered and declined in v3.5)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Match events entry-flow redesign (per-event dialog, type-aware rows) | Explicitly ruled out during questioning — the bulk-replace edit grid works; the problems are reading, styling, and mobile |
| Stats and import table restyling | Deferred to keep v4.1 tight; `AggregateStatsTable` needs a structural conversion off its raw `<table>`, not a restyle — see TBL-F1/TBL-F2 |
| Query-string hardening of the importer guard | A behavior *change*; smuggling it into a byte-identical-behavior refactor would invalidate the "Phase 74 suite passes unmodified" safety signal — see OPS-F1 |
| Schema changes | Nothing in v4.1 needs one; V13 stands and the next migration remains V14 |
| Backend changes | All three tracks are frontend, docs, or bash; the events timeline reads data the API already returns |

## Traceability

Which phases cover which requirements. Populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| TBL-01 | Phase 75 | Complete |
| TBL-02 | Phase 75 | Complete |
| TBL-03 | Phase 75 | Complete |
| TBL-04 | Phase 75 | Complete |
| TBL-05 | Phase 75 | Complete |
| MATCH-07 | Phase 76 | Complete |
| MATCH-08 | Phase 76 | Complete |
| MATCH-09 | Phase 76 | Complete |
| MATCH-10 | Phase 76 | Complete |
| MATCH-11 | Phase 76 | Complete |
| TEST-04 | Phase 77 | Complete |
| OPS-10 | Phase 77 | Complete |
| OPS-11 | Phase 77 | Complete |
| OPS-12 | Phase 77 | Complete |

**Coverage:**
- v4.1 requirements: 14 total
- Mapped to phases: 14
- Unmapped: 0 ✓

---
*Requirements defined: 2026-07-27*
*Last updated: 2026-07-27 after v4.1 roadmap creation*
