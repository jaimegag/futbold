---
gsd_state_version: 1.0
milestone: v3.6
milestone_name: Cloud-Primary Transition & Architecture Docs
status: executing
stopped_at: Phase 68 context gathered
last_updated: "2026-07-14T01:18:02.183Z"
last_activity: 2026-07-14 -- Phase 68 execution started
progress:
  total_phases: 4
  completed_phases: 2
  total_plans: 3
  completed_plans: 2
  percent: 50
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-12 after v3.5)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 68 — architecture-diagram-set

---

## Current Position

Phase: 68 (architecture-diagram-set) — EXECUTING
Plan: 1 of 1
Status: Executing Phase 68
Last activity: 2026-07-14 -- Phase 68 execution started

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

Carried from v3.4/v3.5 close — **both are the target of Phase 69 (DEBT-01)** this milestone:

| Category | Item | Status |
|----------|------|--------|
| uat_gap | Phase 58 UAT Test 3 — /matches null-date rows sort last | to be formally closed as test-covered (Phase 69) |
| uat_gap | Phase 58 UAT Test 5 — detail pages tolerate a missing date | to be formally closed as test-covered (Phase 69) |

Future requirements tracked but out of this milestone: parameterized/enforced CI
`--min-instances` mechanism; global `/matches` view rework (declined in v3.5).

---

## Accumulated Context

(Full decision log and requirement history in PROJECT.md and MILESTONES.md. Cleared at milestone close.)

### Carried Forward

- **Phase 66 (deploy repositioning) plan 01 executed 2026-07-12 — CD-01/CD-02/CD-03 complete,
  statically verified, not yet UAT'd or security-audited.** `.github/workflows/ci.yml` renamed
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

- **Phase 67 (reverse data migration) plan 01 executed 2026-07-13 — OPS-09 complete,
  statically verified (bash -n + grep + git checks only — no live DB run), not yet
  UAT'd or security-audited.** `scripts/db-export.sh` renamed via `git mv` to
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

Last session: 2026-07-14T00:04:49.926Z
Stopped at: Phase 68 context gathered
Resume with: /gsd-verify-work 66 and /gsd-verify-work 67 (UAT + security audit before either phase can be marked complete)

## Operator Next Steps

- Run phase verification for Phase 66 and Phase 67 (`/gsd-verify-work` or equivalent UAT +
  `/gsd-secure-phase` for each) before either is checked off complete in ROADMAP.md.
