# Requirements: Futbold

**Defined:** 2026-11-25
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v6.5 Requirements

Milestone v6.5 Residuals & Publish Prep. No new features: every requirement closes a carried-forward
item named in brackets.

### Stats

- [x] **STAT-28**: On `/stats`, a manager who clears every tournament or season and then reselects gets the sort column and direction they had before clearing, on both the phone cards and the desktop table (141 WR-01 residual)
- [x] **STAT-29**: The Top Scorers / Top Assisters "+N more" toggle's accessible name starts with its visible text, so a voice-control user can say "click plus 4 more", on `/stats` and on `/tournaments/:id` (105 D-04 reversed)

### Player View

- [x] **VIEW-21**: A token holder requesting a tournament's detail, standings, bracket, matches or top performers for a tournament where their player has no squad row gets 404; for their own tournaments every endpoint answers as before, including all of that tournament's matches (D-09 kept); manager endpoints are unchanged (AR-142-01; reverses 93-02 D-08 and 142 D-10)

### Operations

- [x] **OPS-30**: `db-import-cloudsql.sh`, `db-import-railway.sh` and `db-import-local.sh` refuse, before the TRUNCATE and with a message naming both versions, a dump written by a `pg_dump` newer than major 16, leaving the target untouched (R1)
- [x] **OPS-31**: The same three import scripts refuse, before the TRUNCATE, a dump that still holds a `player_positions` block (a pre-V18 export), pointing to the strip step in `docs/DB-MIGRATION.md` (R1)

### Documentation

- [x] **DOC-35**: `docs/DB-MIGRATION.md`'s troubleshooting entries for a too-new dump and a pre-V18 dump say the import now refuses them up front, instead of "the target is left empty"

### Testing

- [x] **TEST-29**: The `test-scripts` version step in both deploy workflows fails when the `psql` or `pg_dump` major is not 16, instead of only printing the versions (R2)
- [x] **TEST-30**: The preflight of `scripts/__tests__/db-migration.integration.test.sh` fails, naming the found and expected major, when the client is not major 16, not only when it is absent (R3)

### License

- [x] **LIC-4**: `mvn -B help:effective-pom` from `backend/` shows this project's own `<url>`, `<scm>` and `<developers>` (maintainer Jaime Gonzalez Aguilar), not the ones inherited from `spring-boot-starter-parent`; `failsafe-binding.test.sh` stays green, and the make-public todo's step 6 is marked done (make-public step 6)

**Constraint:** the expected client major (16) is named in one place that OPS-30, TEST-29 and
TEST-30 all read, so the Postgres 18 revisit changes it once.

## Future Requirements

- Make-public steps 3–5 (SEED-001 preconditions, visibility flip, public-repo settings): blocked on the GitHub Support purge; pending todo `2026-11-05-make-repo-public-with-license.md`
- Postgres 16 → 18 upgrade: when a revisit trigger fires; pending todo `2026-11-20-revisit-postgres-18-upgrade.md`

## Out of Scope

| Feature | Reason |
|---------|--------|
| Owner/name scrub of 32 tracked planning files (v6.2 residual) | The repo goes public under the same owner/name, so its own URL already carries the handle |
| AR-142-02, AR-142-03, AR-142-04 | Not exposures (non-numeric id rejected before the handler; token in a local console log already in the address bar; no new dependency); stay accepted in `142-SECURITY.md` |
| gsd-core `milestone_name` monitor | Standing upstream monitor, re-probed at each gsd-core upgrade |
| New product features | Operator call for v6.5 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| STAT-28 | Phase 143 | Complete |
| STAT-29 | Phase 143 | Complete |
| VIEW-21 | Phase 144 | Complete |
| OPS-30 | Phase 145 | Complete |
| OPS-31 | Phase 145 | Complete |
| DOC-35 | Phase 145 | Complete |
| TEST-29 | Phase 145 | Complete |
| TEST-30 | Phase 145 | Complete |
| LIC-4 | Phase 144 | Complete |

**Coverage:**
- v6.5 requirements: 9 total
- Mapped to phases: 9 (Phase 143: 2, Phase 144: 2, Phase 145: 5)
- Unmapped: 0

---
*Requirements defined: 2026-11-25*
*Last updated: 2026-11-25 after roadmap creation (traceability mapped to Phases 143–145)*
