---
gsd_state_version: 1.0
milestone: v3.6
milestone_name: Cloud-Primary Transition & Architecture Docs
status: milestone_complete
stopped_at: Milestone complete (Phase 69 was final phase)
last_updated: 2026-07-15T23:32:59.672Z
last_activity: 2026-07-15 -- Phase 69 execution complete (milestone v3.6 done)
progress:
  total_phases: 4
  completed_phases: 4
  total_plans: 4
  completed_plans: 4
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-12 after v3.5)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Milestone complete

---

## Current Position

Phase: 69
Plan: Not started
Status: Milestone complete
Last activity: 2026-07-15

## Roadmap (v3.6)

Execution order 66 → 67 → 68 → 69. Phases are largely independent; the one soft
dependency is 68 → 66 (both touch the README — repositioning wording lands first so
the diagram embeds don't fight the README rewrite). 67 (ops script) and 69 (doc-only
verification close) can slot anywhere.

| Phase | Goal | Requirements | Skill area |
|-------|------|--------------|------------|
| 66 — Deploy Repositioning | Cloud Run reads as primary, Railway secondary + manual-only deploys | CD-01, CD-02, CD-03 | ci / docs |
| 67 — Reverse Data Migration (Cloud SQL → Railway) | A manager can copy data Cloud SQL → Railway with the same TRUNCATE-and-reload safety | OPS-09 | ops / shell |
| 68 — Architecture Diagram Set | README carries three redesigned diagrams (logical + GCP + Railway) | DIAG-01, DIAG-02, DIAG-03 | docs / diagram |
| 69 — UAT Debt Closure | The two Phase 58 null-date UAT items are formally closed as test-covered | DEBT-01 | tech-debt / verification |

**Coverage:** 8/8 v3.6 requirements mapped, no orphans.

**Frontend test gate:** None of these phases modify `frontend/` app code, so the
mandatory `lint + test + build` gate is not triggered. Phase 69 *references* existing
frontend tests (`MatchTable.test.tsx`) as closure evidence but changes no frontend code.

---

## Deferred Items

Closed in Phase 69 (DEBT-01) — no open UAT debt remains. See `.planning/phases/69-uat-debt-closure/69-DEBT-CLOSURE.md`.

| Category | Item | Status |
|----------|------|--------|
| uat_gap | Phase 58 UAT Test 3 — /matches null-date rows sort last | ✅ closed test-covered (Phase 69, DEBT-01) |
| uat_gap | Phase 58 UAT Test 5 — detail pages tolerate a missing date | ✅ closed test-covered (Phase 69, DEBT-01) |

Future requirements tracked but out of this milestone: parameterized/enforced CI
`--min-instances` mechanism; global `/matches` view rework (declined in v3.5).

---

## Accumulated Context

(Full decision log and requirement history in PROJECT.md and MILESTONES.md. Cleared at milestone close.)

### Carried Forward

- **Phase 66 (deploy repositioning) plan 01 executed 2026-07-12 — CD-01/CD-02/CD-03 complete;
  statically verified, secured (66-SECURITY.md, threats_open:0), and UAT'd 2026-07-15
  (66-UAT.md, 3/3 pass, verified against files since not yet pushed) — fully verified.** `.github/workflows/ci.yml` renamed
  via `git mv` to `.github/workflows/ci-railway.yml` (`name: Railway CI/CD`, `on: workflow_dispatch`
  alone — no `push` trigger; jobs/needs/environment/RAILWAY_TOKEN unchanged). README now leads
  with the Cloud Run badge + "Deploy to GCP Cloud Run" section (primary), followed by Railway
  (maintained secondary); `docs/RAILWAY-SETUP.md`, `backend/README.md`, `CLAUDE.md`, and
  `docs/CLOUDFLARE-R2-SETUP.md` destaled of `ci.yml` paths and "auto-deploy on push" claims.
  See `.planning/phases/66-deploy-repositioning/66-01-SUMMARY.md`.

- **Backend runs always-warm** on Cloud Run (`min-instances=1`, Scenario D, v3.5);
  frontend stays scale-to-zero. DIAG-02 must reflect this.

- After Phase 66, **neither platform deploys on push** — both are `workflow_dispatch`
  only (Cloud Run already was; CD-02 made Railway manual too, confirmed above).

- **Phase 67 (reverse data migration) plan 01 executed 2026-07-13 — OPS-09 complete;
  statically verified (bash -n + grep + git checks only — no live DB run), secured
  (67-SECURITY.md, threats_open:0), and UAT'd 2026-07-15 (67-UAT.md, 3/3 pass) — fully
  verified. A doc-completeness fix landed during UAT (d40df9b): DB-MIGRATION.md now
  documents Cloud SQL → Local too (db-import-local.sh is source-agnostic).** `scripts/db-export.sh` renamed via `git mv` to
  `scripts/db-export-railway.sh` (history preserved, contents unchanged); new
  `scripts/db-export-cloudsql.sh` (Cloud SQL Proxy + local `pg_dump`, same overwrite +
  atomic-write guards); new `scripts/db-import-railway.sh` (direct `psql`, no proxy) and
  retrofitted `scripts/db-import-cloudsql.sh` both now require a type-to-confirm guard
  (operator types `TARGET_DB`, derived live from the connection URL) beyond the existing
  y/N before a destructive `TRUNCATE`; `scripts/db-import-local.sh` untouched (plain y/N).
  `docs/DB-MIGRATION.md` bidirectionally restructured with a direction chooser; zero bare
  `db-export.sh` references remain. See
  `.planning/phases/67-reverse-data-migration-cloud-sql-railway/67-01-SUMMARY.md`.

- Existing migration scripts (post-Phase-67): `scripts/db-export-railway.sh` /
  `scripts/db-export-cloudsql.sh` (exporters); `scripts/db-import-cloudsql.sh` /
  `scripts/db-import-railway.sh` / `scripts/db-import-local.sh` (importers). Both prod
  importers share the same type-to-confirm guard; local importer is unchanged plain y/N.

- 12 Flyway migrations applied (V1–V12); next is V13 — v3.6 needs **no** schema change.

---

## Session Continuity

Last session: 2026-07-15T23:20:01.793Z
Stopped at: Milestone v3.6 complete; Phases 66 & 67 UAT'd (3/3 each) — fully verified
Resume with: /gsd-complete-milestone (archive v3.6)

## Operator Next Steps

- Phases 66 & 67 fully verified (both secured, threats_open:0, + UAT 3/3 each). All 4
  v3.6 phases complete and verified — run `/gsd-complete-milestone` to archive v3.6.
