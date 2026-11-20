# Requirements: Futbold

**Defined:** 2026-11-15
**Milestone:** v6.3 Top 5 Performers, Import Fit & Housekeeping
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v1 Requirements

Requirements for this milestone. Each maps to exactly one roadmap phase. Phases start at **137**;
the next Flyway migration is still **V19**.

### Stats — Top Performers

- [x] **STAT-22**: Manager sees the Top Scorers card list 5 places (1st–5th) instead of 3, keeping today's rules: tied players share a place, up to 3 names show per place, then "+N more"
- [x] **STAT-23**: Manager sees the Top Assisters card list 5 places (1st–5th) instead of 3, under the same tie rules
- [x] **STAT-24**: Both 5-place cards read cleanly on `/stats` at desktop width and at 390px and 360px phone widths — no overflow, no clipped names — verified in a real browser

### Import

- [x] **IMPT-22**: On a phone (390px and 360px), the manager can see and operate every row of the CSV import's name-matching step (CSV name, status, player dropdown) with no horizontal scroll and nothing cut off
- [x] **IMPT-23**: On a phone (390px and 360px), the rest of the import dialog (opponent and date fields, re-import warning, Confirm/Cancel) is reachable within the screen width — verified in a real browser

### License

- [x] **LIC-01**: The repo carries a root `LICENSE` file for the license chosen in discuss-phase
- [x] **LIC-02**: `frontend/package.json` and `backend/pom.xml` declare the same license, and the README names it
- [x] **LIC-03**: A recorded check confirms no committed image, font or fixture carries rights the chosen license cannot cover

### Verification Records

- [x] **VER-01**: The archived VERIFICATION reports of phases 97, 100, 112, 124 and 136 are re-verified so `verification.status` no longer reads `stale` for any of them, closing `2026-11-05-fix-stale-archived-verification-reports.md`

### Ops

- [x] **OPS-29**: A written Postgres 16 → 18 assessment, ending in a go/no-go, covers Cloud SQL (version offered in the region, downtime, backup plan), local Homebrew, docker-compose/Testcontainers images and the pinned CI clients, treated as one coordinated move; no upgrade ships in v6.3

## Future Requirements

Deferred. Tracked but not in this roadmap.

- **Make the repo public** — the visibility flip in `2026-11-05-make-repo-public-with-license.md`, gated on the GitHub Support purge and a 0-fetchable sweep of the full commit-map
- **Postgres 18 upgrade itself** — only if OPS-29's assessment returns go

## Out of Scope

| Feature | Reason |
|---------|--------|
| Flipping repo visibility to public | Blocked until GitHub completes the Support purge requested 2026-11-13 |
| Executing the Postgres 18 upgrade | v6.3 decides; Postgres 16 is supported until November 2028, so nothing forces it now |
| A "5 players max" cut of the top performers | Operator chose 5 places with today's tie-sharing kept |
| Horizontal scroll for the import name-matching table | Operator chose a fit-to-width restack, not a sideways scroll |
| gsd-core `milestone_name` monitor todo | Standing monitor by operator decision, re-probed at upgrades only |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| STAT-22 | Phase 137 | Complete |
| STAT-23 | Phase 137 | Complete |
| STAT-24 | Phase 137 | Complete |
| IMPT-22 | Phase 138 | Complete |
| IMPT-23 | Phase 138 | Complete |
| LIC-01 | Phase 139 | Complete |
| LIC-02 | Phase 139 | Complete |
| LIC-03 | Phase 139 | Complete |
| VER-01 | Phase 140 | Complete |
| OPS-29 | Phase 140 | Complete |

**Coverage:**
- v1 requirements: 10 total
- Mapped to phases: 10 (Phases 137–140)
- Unmapped: 0 ✓

---
*Requirements defined: 2026-11-15*
*Last updated: 2026-11-15 after roadmap creation (Phases 137–140)*
