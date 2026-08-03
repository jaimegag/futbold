# Roadmap: Futbold

**Updated:** 2026-08-02

---

## Milestones

- ✅ **v0.1 Roster Management** — Phase 1 (shipped 2026-03-02)
- ✅ **v1.0 Full Product** — Phases 2–4 (shipped 2026-03-08)
- ✅ **v1.1 Player Views** — Phase 5 (shipped 2026-03-13)
- ✅ **v1.2 Polish & Enhancements** — Phases 6–8 (shipped 2026-03-19)
- ✅ **v1.3 Fixes & Improvements** — Phases 9–11 (shipped 2026-03-22)
- ✅ **v1.4 Fixes & Tweaks** — Phases 12–13 (shipped 2026-03-25)
- ✅ **v1.5 UX Polish & Fixes** — Phases 14–17 + 999.1 (shipped 2026-03-27)
- ✅ **v1.6 Auth & Stats** — Phases 18–20 (shipped 2026-04-02)
- ✅ **v2.0 Production Deployment** — Phases 21–23 (shipped 2026-04-11)
- ✅ **v2.1 Fixes & Polish** — Phases 24–26 (shipped 2026-04-15)
- ✅ **v2.2 UX & Prod Fixes** — Phases 27–29 (shipped 2026-04-21)
- ✅ **v2.3 Mobile UX & Cards Grid** — Phases 30–32 (shipped 2026-04-27)
- ✅ **v2.4 Cards UI Polish** — Phases 33–34 (shipped 2026-05-04)
- ✅ **v2.5 Cloud Run & Bug Fixes** — Phases 35–38 (shipped 2026-06-01)
- ✅ **v2.6 Documentation & Card Redesign** — Phases 39–41 (shipped 2026-06-08)
- ✅ **v2.7 Ops Tooling** — Phases 42–43 (shipped 2026-06-12)
- ✅ **v2.8 Filters & Cloud Ops Cleanup** — Phases 44–46 (shipped 2026-06-17)
- ✅ **v2.9 Ops Docs & Local DB Migration** — Phases 47–49 (shipped 2026-06-19)
- ✅ **v3.0 Viewer Access & Cup Penalties** — Phases 50–52 (shipped 2026-06-23)
- ✅ **v3.1 Deployment Doc Fixes** — Phases 53–54 (shipped 2026-06-25)
- ✅ **v3.2 Frontend Fixes — Auth Redirect & Penalty Display** — Phase 55 (shipped 2026-06-27)
- ✅ **v3.3 Player View Fixes & Polish** — Phases 56–58 (shipped 2026-07-01)
- ✅ **v3.4 Tech Debt & Sharing Explorations** — Phases 59–62 (shipped 2026-07-05)
- ✅ **v3.5 Cloud Cost Finalize & Tournament Polish** — Phases 63–65 (shipped 2026-07-12)
- ✅ **v3.6 Cloud-Primary Transition & Architecture Docs** — Phases 66–69 (shipped 2026-07-16)
- ✅ **v4.0 Product Redesign — Roster, Positions & Match View** — Phases 70–74 (shipped 2026-07-26)
- 🚧 **v4.1 Design Consistency, Match Events UX & Guard Extraction** — Phases 75–77 (in progress)

---

## Phases

_Prior milestones (v0.1–v4.0) archived — see `.planning/milestones/`._

- [x] **Phase 75: Table Design Rollout** - Roll the approved roster table treatment out to matches, tournaments, and tournament-detail tables, sketch-gated — 5 plans ✓ 2026-07-31 (UAT 8/8, threats_open: 0, UI audit 18/24, nyquist_compliant)
- [x] **Phase 76: Match Events Timeline** - Replace the raw edit grid with a read-first chronological timeline for all viewers, sketch-gated, with an editor toggle — 4 plans ✓ 2026-08-02 (UAT 12/12, threats_open: 0, UI audit 21/24 with all 3 findings fixed)
- [x] **Phase 77: DB Import Guard Extraction** - Close the `db-import-cloudsql.sh` coverage gap, then extract the duplicated type-to-confirm guard with unmodified-suite proof — 4 plans, verified 4/4 must-haves, UAT 6/6, threats_open 0 (completed 2026-08-02)

## Phase Details

### Phase 75: Table Design Rollout

**Goal**: The v4.0 roster table treatment (maroon header, radius-clipped shell, roomier neutral rows, maroon-underlined page title) is applied consistently to `/matches`, `/tournaments`, and the tournament detail tables, resolving the open row-tinting question along the way.
**Depends on**: Nothing (parallel with Phase 76 and Phase 77)
**Requirements**: TBL-01, TBL-02, TBL-03, TBL-04, TBL-05
**Success Criteria** (what must be TRUE):

  1. A human-approved throwaway HTML mockup exists for the matches and tournaments tables before any React is written, and it explicitly resolves whether `MatchTable`'s W/L/D row tinting survives the restyle or gives way to the roster's neutral rows
  2. Manager viewing `/matches` sees the approved table treatment applied to the page shell and table, with row-click navigation, date-desc default sort, nulls-last ordering, and the W/L/D badge column all preserved
  3. Manager viewing `/tournaments` sees the same treatment applied to the page shell and table, with name-link navigation, start-date-desc default sort, and the LEAGUE/CUP format badge preserved
  4. Manager viewing a tournament detail page sees `LeagueStandingsTable` and the in-tournament matches list in the same treatment, with LEAGUE's standings-first order and CUP's matches-then-bracket order unchanged
  5. On a phone (below `md`), `/matches` and `/tournaments` each render a card-stack instead of a horizontally-scrolling table, mirroring the roster's card-stack pattern, with every desktop row action reachable from the card

**Plans**: 5 plans (4 waves)

Plans:

- [x] 75-01-PLAN.md — Sketch gate: throwaway HTML mockup resolving the row-tint question (D-12) and the tournament card shape (D-15), human-approved before any React (wave 1, blocking checkpoint)
- [x] 75-02-PLAN.md — Extract shared `BrandTable` + `PageShell`, refactor the roster onto them, apply the shell to `/stats`, `/cards`, `/import` (wave 2)
- [x] 75-03-PLAN.md — `/matches`: restyle onto `BrandTable`, add `hideTournamentColumn`/`hideActions` props, icon-button actions, mobile card-stack, page shell (wave 3)
- [x] 75-04-PLAN.md — `/tournaments`: restyle onto `BrandTable`, icon-button actions, mobile card-stack in the approved D-15 shape, page shell (wave 3)
- [x] 75-05-PLAN.md — Tournament detail: delete the hand-rolled matches table for `<MatchTable>`, restyle `LeagueStandingsTable` in place, page shell (wave 4)

**UI hint**: yes

### Phase 76: Match Events Timeline

**Goal**: Anyone viewing a match — manager or token viewer — reads its events as a complete, readable chronological timeline instead of an always-on edit grid or a facts-dropping read-only table; managers can still reach the existing edit grid when they need it.
**Depends on**: Nothing (parallel with Phase 75 and Phase 77)
**Requirements**: MATCH-07, MATCH-08, MATCH-09, MATCH-10, MATCH-11
**Success Criteria** (what must be TRUE):

  1. A human-approved throwaway HTML mockup of the events timeline exists before any React is written
  2. Anyone viewing a match sees its events as a chronological timeline ordered by minute, with a per-event-type icon, player name, and minute, styled coherently under the redesigned `MatchScoreboard`
  3. The timeline shows the full event detail today's read-only viewer table drops — goal assists, the player substituted off, own goals, and opponent goals — so a token viewer sees the same facts a manager does
  4. A manager can switch the events section between the timeline and the existing edit grid via an "Edit events" control and back; the grid's save/validation behavior is unchanged, and a viewer never sees the control
  5. On a phone, the events section — timeline and, when a manager is editing, the edit grid — has no horizontal scroll and no fixed-width controls overflowing the viewport

**Plans**: 4 plans (4 waves)

Plans:

- [x] 76-01-PLAN.md — Sketch gate: throwaway HTML mockup of the timeline (desktop + mobile), resolving the D-03 glyph/tint set and the D-11 offset/dim treatment, human-approved before any React (wave 1, blocking checkpoint)
- [x] 76-02-PLAN.md — Build `MatchEventTimeline`: single-column earliest-first timeline with assist sub-lines, one-line substitutions, offset own/opponent goals and a null-minute group, plus its tests (wave 2)
- [x] 76-03-PLAN.md — Wire it up: new `MatchEventsSection` with the canWrite-gated "Edit events" toggle and dirty-discard guard, delete `MatchEventTable`'s read-only branch, mount on `MatchDetailPage` (wave 3)
- [x] 76-04-PLAN.md — Mobile edit grid: below-md card stack from single-definition controls plus a sticky bottom Add/Save bar, and `MatchEventTable`'s first test file (wave 4)

**UI hint**: yes

### Phase 77: DB Import Guard Extraction

**Goal**: The type-to-confirm guard that protects both prod-target import scripts exists in exactly one place, extracted only after the coverage asymmetry between the two importers is closed — so the refactor never edits an untested script blind, and the extraction is proven behavior-identical.
**Depends on**: Nothing (parallel with Phase 75 and Phase 76)
**Requirements**: TEST-04, OPS-10, OPS-11, OPS-12
**Success Criteria** (what must be TRUE):

  1. `scripts/db-import-cloudsql.sh` has DB-free automated coverage of everything it does before `cloud-sql-proxy` starts — argument validation, connection-URL parsing, and the typed-name comparison — mirroring `scripts/__tests__/seed-demo.test.sh`
  2. The type-to-confirm guard body exists in exactly one place, `scripts/lib/confirm-target.sh`, sourced by both `db-import-railway.sh` and `db-import-cloudsql.sh`, with no copy of the guard left in either importer
  3. `bash scripts/__tests__/db-migration.integration.test.sh` passes unmodified (67 assertions, 0 failures) against the refactored scripts
  4. `docs/DB-MIGRATION.md` reflects the extracted structure and its §Test Coverage section states plainly what is directly exercised, what is covered indirectly, and what remains manually verified only — including one recorded manual `db-import-cloudsql.sh` run against a non-production target

**Plans**: 4 plans (4 waves)

Plans:
**Wave 1**

- [x] 77-01-PLAN.md — DB-free golden matrix: freeze both URL derivations, the typed-name comparison, and db-import-cloudsql.sh's pre-proxy validation, against the unmodified importers (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 77-02-PLAN.md — Extract `scripts/lib/confirm-target.sh` and point both importers at it; railway byte-identical, cloudsql gains the D-02 derived display line (wave 2)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 77-03-PLAN.md — Re-point the matrix at the library with expected values unchanged, add the D-09 anti-re-inlining assertions, wire the suite into both CI workflows (wave 3)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 77-04-PLAN.md — Manual three-pass Cloud SQL run against a throwaway database, then rewrite docs/DB-MIGRATION.md and close the source todo (wave 4, blocking human checkpoint)

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1 — Foundation | 6/6 | ✅ Complete | 2026-03-02 |
| 2 — Tournament & Match Structure | 9/9 | ✅ Complete | 2026-03-05 |
| 3 — Stats & Standings | 8/8 | ✅ Complete | 2026-03-07 |
| 4 — CSV Import Pipeline | 3/3 | ✅ Complete | 2026-03-08 |
| 5 — Player Views | 5/5 | ✅ Complete | 2026-03-13 |
| 6 — Stats Enhancements | 3/3 | ✅ Complete | 2026-03-14 |
| 7 — Cup Round UX | 2/2 | ✅ Complete | 2026-03-16 |
| 8 — Import History | 2/2 | ✅ Complete | 2026-03-16 |
| 9 — Backend Connection Pool Fix | 1/1 | ✅ Complete | 2026-03-22 |
| 10 — Frontend Display Fixes | 2/2 | ✅ Complete | 2026-03-24 |
| 11 — CSV Import Accuracy | 1/1 | ✅ Complete | 2026-03-22 |
| 12 — CSV Starter/Sub Detection | 2/2 | ✅ Complete | 2026-03-25 |
| 13 — Cup Round Capacity | 4/4 | ✅ Complete | 2026-03-25 |
| 14 — Backend & Config | 1/1 | ✅ Complete | 2026-03-26 |
| 15 — Frontend UX Polish | 2/2 | ✅ Complete | 2026-03-26 |
| 16 — CSV Import Guest & Skip Fix | 2/2 | ✅ Complete | 2026-03-26 |
| 17 — MatchEventTable Guest Save Fix | 1/1 | ✅ Complete | 2026-03-27 |
| 999.1 — Cup Bracket Score Input UI | 1/1 | ✅ Complete | 2026-03-27 |
| 18 — Manager Authentication | 2/2 | ✅ Complete | 2026-03-29 |
| 19 — Unified Player Detail & Top Performers | 2/2 | ✅ Complete | 2026-03-31 |
| 20 — Trading Card View | 2/2 | ✅ Complete | 2026-04-02 |
| 21 — Docker Containers | 2/2 | ✅ Complete | 2026-04-04 |
| 22 — Production Configuration | 2/2 | ✅ Complete | 2026-04-05 |
| 23 — CI/CD Pipeline | 2/2 | ✅ Complete | 2026-04-07 |
| 24 — CI & Bracket Quick Fixes | 2/2 | ✅ Complete | 2026-04-12 |
| 25 — Top Performers Ties | 1/1 | ✅ Complete | 2026-04-13 |
| 26 — Match View UX Refactor | 2/2 | ✅ Complete | 2026-04-15 |
| 27 — R2 Photo Storage | 3/3 | ✅ Complete | 2026-04-17 |
| 28 — Session Auth in Prod | 1/1 | ✅ Complete | 2026-04-18 |
| 29 — Player UI Visual Redesign | 2/2 | ✅ Complete | 2026-04-21 |
| 30 — Mobile Navigation | 2/2 | ✅ Complete | 2026-04-25 |
| 31 — Mobile Layout Fixes | 1/1 | ✅ Complete | 2026-04-26 |
| 32 — Cards Grid Page | 2/2 | ✅ Complete | 2026-04-27 |
| 33 — Cards Page Sticky Fix | 1/1 | ✅ Complete | 2026-05-03 |
| 34 — Trading Card Sizing | 1/1 | ✅ Complete | 2026-05-04 |
| 35 — PlayerTradingCard Bug Fixes | 1/1 | ✅ Complete | 2026-05-17 |
| 36 — GCP Bootstrap | 2/2 | ✅ Complete | 2026-05-21 |
| 37 — Cloud Run Deployment | 3/3 | ✅ Complete | 2026-05-28 |
| 38 — Custom Domains & CI/CD | 2/2 | ✅ Complete | 2026-06-01 |
| 39 — Developer Documentation | 4/4 | ✅ Complete | 2026-06-07 |
| 40 — Card Design Exploration | 1/1 | ✅ Complete | 2026-06-07 |
| 41 — Card React Implementation | 1/1 | ✅ Complete | 2026-06-08 |
| 42 — DB Data Migration | 2/2 | ✅ Complete | 2026-06-12 |
| 43 — CSV Cleanup | 1/1 | ✅ Complete | 2026-06-12 |
| 44 — Multi-Select Filters | 4/4 | ✅ Complete | 2026-06-15 |
| 45 — Cloud Run Cost & Config | 1/1 | ✅ Complete | 2026-06-16 |
| 46 — GCP Docs & Ops Recordkeeping | 1/1 | ✅ Complete | 2026-06-17 |
| 47 — Cloud Run Cost: Scenario D & Experiment Appendix | 1/1 | ✅ Complete | 2026-06-18 |
| 48 — Railway → Local Postgres Migration | 1/1 | ✅ Complete | 2026-06-18 |
| 49 — Default Date-Descending Table Sort | 1/1 | ✅ Complete | 2026-06-19 |
| 50 — Viewer Role | 2/2 | ✅ Complete | 2026-06-23 |
| 51 — Cup Penalty Shootouts | 6/6 | ✅ Complete | 2026-06-23 |
| 52 — Full-Roster Cards & Direct Player Route | 3/3 | ✅ Complete | 2026-06-23 |
| 53 — Viewer Account Documentation & Pipeline Wiring | 1/1 | ✅ Complete | 2026-06-25 |
| 54 — Cloud Run Cost Doc Corrections | 1/1 | ✅ Complete | 2026-06-25 |
| 55 — Frontend Defect Fixes (Auth Redirect & Penalty Display) | 2/2 | ✅ Complete | 2026-06-27 |
| 56 — Token Card-View Auth Fix | 3/3 | ✅ Complete | 2026-06-29 |
| 57 — Player View UX & Penalty Notation | 1/1 | ✅ Complete | 2026-06-30 |
| 58 — Table A11Y & Null-Date Sort | 3/3 | ✅ Complete | 2026-06-30 |
| 59 — CSV Import Hardening | 1/1 | Complete    | 2026-07-02 |
| 60 — Centralize Frontend Query Keys | 7/7 | Complete    | 2026-07-02 |
| 61 — Card Image Export | 4/4 | Complete    | 2026-07-05 |
| 62 — Shareable QR Code | 2/2 | Complete    | 2026-07-05 |
| 63 — League Standings-First Reorder | 1/1 | Complete    | 2026-07-08 |
| 64 — Runbook Indirection Collapse | 1/1 | Complete    | 2026-07-08 |
| 65 — Always-Warm Cost Measurement | 1/1 | Complete   | 2026-07-12 |
| 66 — Deploy Repositioning | 1/1 | Complete    | 2026-07-12 |
| 67 — Reverse Data Migration (Cloud SQL → Railway) | 1/1 | Complete    | 2026-07-13 |
| 68 — Architecture Diagram Set | 1/1 | Complete    | 2026-07-15 |
| 69 — UAT Debt Closure | 1/1 | Complete    | 2026-07-15 |
| 70 — Position Model | 5/5 | Complete    | 2026-07-19 |
| 71 — Roster Redesign | 3/3 | Complete   | 2026-07-22 |
| 72 — Match-View Redesign | 2/2 | Complete    | 2026-07-25 |
| 73 — README Screenshot Refresh | 3/3 | Complete    | 2026-07-26 |
| 74 — DB-Migration Ephemeral-Postgres Test | 5/5 | Complete    | 2026-07-26 |
| 75 — Table Design Rollout | 5/5 | Complete    | 2026-07-31 |
| 76 — Match Events Timeline | 4/4 | Complete    | 2026-08-02 |
| 77 — DB Import Guard Extraction | 4/4 | Complete    | 2026-08-02 |

## Backlog

_(empty)_

---
*Roadmap created: 2026-02-27*
*v0.1 archived: 2026-03-02*
*v1.0 archived: 2026-03-08*
*v1.1 archived: 2026-03-13*
*v1.2 archived: 2026-03-19*
*v1.3 archived: 2026-03-22*
*v1.4 archived: 2026-03-25*
*v1.5 archived: 2026-03-27 (includes Phase 999.1 backlog)*
*v1.6 archived: 2026-04-02*
*v2.0 archived: 2026-04-11*
*v2.1 archived: 2026-04-15*
*v2.2 archived: 2026-04-21*
*v2.3 archived: 2026-04-27*
*v2.4 archived: 2026-05-04*
*v2.5 archived: 2026-06-01*
*v2.6 archived: 2026-06-08*
*v2.7 archived: 2026-06-12*
*v2.8 archived: 2026-06-17*
*v2.9 archived: 2026-06-19*
*v3.0 archived: 2026-06-23*
*v3.1 archived: 2026-06-25*
*v3.2 archived: 2026-06-27*
*v3.3 archived: 2026-07-01*
*v3.4 started: 2026-07-01*
*v3.4 archived: 2026-07-05*
*v3.5 started: 2026-07-07*
*v3.5 archived: 2026-07-12*
*v3.6 started: 2026-07-12*
*v3.6 archived: 2026-07-16*
*v4.0 started: 2026-07-18*
*v4.0 archived: 2026-07-26*
*v4.1 started: 2026-07-27*
