# Requirements: Futbold — v4.0 Product Redesign (Roster, Positions & Match View)

**Defined:** 2026-07-18
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v1 Requirements

Requirements for milestone v4.0. Each maps to exactly one roadmap phase.

### Position System (POS)

- [x] **POS-01**: Each tournament records its squad size (7 / 9 / 11) via a new `tournaments.squad_size` field; a V13 Flyway migration backfills all existing tournaments to 7 (all history to date is 7v7).
- [x] **POS-02**: The position vocabulary supports 9v9/11v11 — wing-back codes **LWB**/**RWB** and centre-back codes **LCB**/**RCB** are added (14 codes total: GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST), consistent everywhere so badges and forms never desync.
- [x] **POS-06**: The position vocabulary is centralized so adding or removing a label in the future is a low-friction change in a single (or minimal) authoritative location, rather than editing the four independent copies that exist today (`Position.java`, `types/player.ts`, the `PlayerForm.tsx` literal array, and `PositionBadge.tsx`'s group map). A guard (test or generation step) prevents the copies from silently drifting.
- [x] **POS-03**: A player's **actual** on-pitch role is derived from `player_match_position_minutes` (read-time aggregation, reusing the existing division-by-zero guard; no summing of pre-rounded percentages) and exposed for display.
- [x] **POS-04**: The roster shows each player's **preferred** positions (manual badges) alongside a compact indicator of their **actual** role, so the gap between declared and played position is visible at a glance.
- [x] **POS-05**: The player detail page / card shows a fuller **preferred-vs-actual** breakdown using the existing %-by-position bar visualization (no pitch heatmap — the data has no x/y coordinates).

### Roster Redesign (ROST)

- [x] **ROST-07**: The roster (`/players`) is visually and structurally redesigned, arrived at through a sketch-first exploration (throwaway mockup approved before build); `/players` stays table-first and the separate `/cards` grid is not merged into it.
- [x] **ROST-08**: The redesigned roster preserves existing table behaviors — sorting, active/inactive dimming, jersey numbers, and correct avatar colors (any card-style context uses `player.id % PALETTE.length`, never `row.index`).
- [x] **ROST-09**: The redesigned roster surfaces the reworked position information (POS-04) without regressing the position-badge red-scale gradient or `selected` ring conventions.

### Match-View Redesign (MATCH)

- [x] **MATCH-04**: The match view has a redesigned scoreboard header (new `MatchScoreboard` component) with the score centered and the two team names side-by-side, replacing the current in-body "Result" presentation.
- [x] **MATCH-05**: The rarely-used match status is relocated out of the scoreboard header to a secondary metadata area (kept, not removed; the status data/feature is untouched).
- [x] **MATCH-06**: The redesign preserves the single-page "all info included" layout — Squad, Events, and per-player Stats sections remain intact and functional below the new header, and the header is responsive on mobile.

### README Screenshot Refresh (DOC)

- [x] **DOC-10**: All README screenshots are refreshed to reflect the v4.0 redesigns (roster + match view), replacing the current stale images.
- [x] **DOC-11**: Every screenshot uses **fully synthetic** data — invented team name, player names, and fabricated stats — so no real player/team PII (currently leaked in `roster.png` and `match-view.png`) appears anywhere in the repo.
- [x] **DOC-12**: The README includes an anonymous player trading card in the newest card design, using the same fully-synthetic identity/data.

### DB-Migration Integration Test (TEST)

- [x] **TEST-02**: The DB-migration bash scripts (`db-export-*.sh` / `db-import-*.sh`) are integration-tested end-to-end against an ephemeral `postgres:16` container (tests live in `scripts/__tests__/`), pointed at a distinct port so the destructive `TRUNCATE`/import can never touch a real dev/prod database.
- [x] **TEST-03**: The test drives the scripts non-interactively (confirm prompts fed via stdin so they don't hang in non-TTY CI) and asserts on **actual restored row data**, not merely exit codes; it is wired into the CI backend job (with a check that `psql`/`pg_dump` are on the runner PATH).

## v2 Requirements

Deferred to a future release. Tracked but not in the current roadmap.

### Position System

- **POS-F1**: 11v11 position/formation support (squad_size = 11) — the team moves to 11v11 after 9v9; `squad_size` is modeled as a flexible integer now, but the 11v11 vocabulary/UI work is deferred until the team actually reaches it.
- **POS-F2**: Formation diagram / pitch-layout view (positions placed on a pitch) — deferred; requires spatial layout data and a bigger design effort than v4.0's bar-based comparison.

### Match View

- **MATCH-F1**: Team crests/logos flanking the scoreboard score — deferred until per-opponent branding assets exist.

## Out of Scope

Explicitly excluded from v4.0. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Removing the match status field/data | User chose to relocate, not remove — data column stays for safety |
| Merging `/players` and `/cards` into one view | Codebase deliberately split them (v2.3); research flagged merging as an anti-pattern |
| A third-party football-pitch/formation React library | Ecosystem is immature; hand-rolled SVG + existing bar components are the right call (zero new deps) |
| Pitch heatmap for actual position | `player_match_position_minutes` has no x/y data — a heatmap would fabricate spatial precision |
| Screenshot-automation tooling (Playwright/Puppeteer) | Once-per-milestone docs task; manual capture matches existing convention |
| Prod-target DB-import script coverage (`db-import-cloudsql.sh` / `db-import-railway.sh`) in the integration test | Start with local/ephemeral-only per the deferred-todo sketch; prod-script coverage can follow later |
| JUnit/Testcontainers Java test for the migration scripts | User chose bash tests that exercise the real scripts end-to-end |

## Traceability

Which phases cover which requirements. Filled during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| POS-01 | Phase 70 | Complete |
| POS-02 | Phase 70 | Complete |
| POS-03 | Phase 70 | Complete |
| POS-04 | Phase 70 | Complete |
| POS-05 | Phase 70 | Complete |
| POS-06 | Phase 70 | Complete |
| ROST-07 | Phase 71 | Complete |
| ROST-08 | Phase 71 | Complete |
| ROST-09 | Phase 71 | Complete |
| MATCH-04 | Phase 72 | Complete |
| MATCH-05 | Phase 72 | Complete |
| MATCH-06 | Phase 72 | Complete |
| DOC-10 | Phase 73 | Complete |
| DOC-11 | Phase 73 | Complete |
| DOC-12 | Phase 73 | Complete |
| TEST-02 | Phase 74 | Complete |
| TEST-03 | Phase 74 | Complete |

**Coverage:**
- v1 requirements: 17 total
- Mapped to phases: 17/17 ✓
- Unmapped: 0

---
*Requirements defined: 2026-07-18*
*Last updated: 2026-07-18 — roadmap created, all 17 requirements mapped to Phases 70–74*
</content>
