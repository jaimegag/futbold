---
gsd_state_version: 1.0
milestone: v4.1
milestone_name: Design Consistency, Match Events UX & Guard Extraction
status: Awaiting next milestone
stopped_at: Milestone v4.1 archived and tagged
last_updated: "2026-08-03T01:37:12.107Z"
last_activity: 2026-08-03 — Milestone v4.1 completed and archived
progress:
  total_phases: 3
  completed_phases: 3
  total_plans: 13
  completed_plans: 13
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-08-03 after v4.1 milestone close)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Planning next milestone (v4.2)

---

## Current Position

Phase: Milestone v4.1 complete (Phases 75–77)
Plan: —
Status: Awaiting next milestone
Last activity: 2026-08-03 — Milestone v4.1 completed and archived

## Research Provenance

**v4.1 ran without its own research pass.** `.planning/research/` still holds v4.0's research
verbatim (`SUMMARY.md` header reads "Futbold v4.0 — Product Redesign", researched 2026-07-18);
the v4.1 roadmap was written directly on 2026-07-27. There is therefore **no
`v4.1-RESEARCH-SUMMARY.md`**, and its absence is deliberate — creating one would have filed a
v4.0 document under a v4.1 label.

**All five research files are now archived** (2026-08-03), not just `SUMMARY.md`:
`v4.0-RESEARCH-{SUMMARY,ARCHITECTURE,FEATURES,PITFALLS,STACK}.md` in `.planning/milestones/`.
Previously only `SUMMARY.md` was archived, leaving ~131 KB of research existing in exactly one
place — at risk of silent overwrite by the next `/gsd-new-milestone` research pass. The live
`.planning/research/` copies are untouched.

Next milestone: run research before writing the roadmap, or record here that it was skipped.

## Deferred Items

Items acknowledged and deferred at milestone close on **2026-08-03**. All five are pending todos
in `.planning/todos/pending/`; none blocks the v4.1 close.

| Category | Item | Area | Status |
|----------|------|------|--------|
| todo | `2026-07-29-standings-inline-edit-missing-canwrite-gate` | frontend | pending |
| todo | `2026-08-02-importer-url-derivation-degenerate-shapes` | scripts | pending |
| todo | `2026-08-02-migrate-to-opengsd-gsd-core` | tooling | pending |
| todo | `2026-08-02-orphaned-bash-test-files-not-in-ci` | ci | pending |
| todo | `2026-08-02-parameterize-cloudsql-instance-and-database` | scripts | pending |

**Two worth surfacing before v4.2 planning:**

- **`migrate-to-opengsd-gsd-core`** is marked `do_at: v4.1 milestone close (after Phase 77 ships,
  before starting v4.2)` — that seam is **now**. The GSD upstream was archived read-only
  2026-06-26 and continues as `open-gsd/gsd-core`; `/gsd-update` is not broken, it is querying a
  dead package whose version counter reset on rebrand, so it will report "already on the latest
  version" indefinitely. The todo also records an inverted `rm -rf` hazard in the upstream
  cleanup doc that would delete the *new* install on this box.
- **`standings-inline-edit-missing-canwrite-gate`** is a live authorization gap, not cosmetic: a
  `ROLE_VIEWER` session renders and can click Edit / Del / + Add team on `LeagueStandingsTable`.
  Confirmed by live screenshot during the Phase 75 UI review and deliberately deferred there.

**Resolved this milestone (no longer deferred):** the confirm-target guard extraction shipped as
Phase 77; its todo is in `.planning/todos/completed/`.

**Still out of scope (tracked in PROJECT.md → Requirements → Deferred):**

- Stats/import table restyling (`AggregateStatsTable`, `TopPerformersTable`,
  `PositionBreakdownTable`, `ImportHistoryTable`, `ImportPreviewTable`) — TBL-F1/TBL-F2.
- Match events entry-flow redesign (per-event dialog) — explicitly ruled out; the bulk-replace
  edit grid keeps working as-is.
- `seed-demo.sh`'s `guard_url()` query-string rejection in the importer guard — a behavior
  *change*, deliberately excluded from the byte-identical Phase 77 refactor (OPS-F1).
- Parameterized/enforced CI `--min-instances` mechanism (backend hardcoded `min-instances=1`) —
  RUN-F1.
- Global `/matches` view rework (removal considered and declined in v3.5) — UX-F1.

## Open Gaps Carried Into v4.2

Not blockers, but the only known holes at close:

- ~~**Nyquist: Phases 76 and 77 have no `*-VALIDATION.md`.**~~ **CLOSED 2026-08-03** — both written,
  both `nyquist_compliant: true`. Phase 76 gained three regression guards (D-04 no-maroon-header,
  D-15 sticky action bar, D-13 no-`min-width`); Phase 77 gained two CI-wiring assertions (CI invokes
  `confirm-target.test.sh`; the two workflows stay in `*.test.sh` parity).
- **AR-01 residual risk** (accepted, operator-signed 2026-08-02): the anti-re-inlining assertion
  cannot catch a command substitution with a non-whitespace token wedged between `$(` and the
  call. No live exposure — both importers call the guard as a bare statement. Revisit if the
  project baselines bash 4+ (`BASHPID` detection becomes free) or `shfmt` enters the toolchain.

---

## Accumulated Context

_Cleared at v4.1 close. Full decision log in PROJECT.md → Key Decisions; per-phase detail in
`.planning/milestones/v4.1-phases/` (if archived) or `.planning/phases/`; milestone summary in
MILESTONES.md; retrospective in RETROSPECTIVE.md._

### Carried Forward

- **Backend runs always-warm** on Cloud Run (`min-instances=1`, Scenario D, v3.5); frontend stays
  scale-to-zero. Both platforms deploy **manually only** (`workflow_dispatch`), and both gate
  `deploy` on an identical `test-backend` / `test-frontend` / `test-scripts` job set.

- Migration scripts: `db-export-railway.sh` / `db-export-cloudsql.sh` (exporters);
  `db-import-cloudsql.sh` / `db-import-railway.sh` / `db-import-local.sh` (importers). Both prod
  importers source the single shared guard `scripts/lib/confirm-target.sh` (Phase 77).

- **13 Flyway migrations applied (V1–V13); next is V14.** No schema work in v4.1.

- **Shared frontend components:** `BrandTable` (`components/ui/brand-table.tsx`) and `PageShell`
  (`components/layout/PageShell.tsx`) own the table treatment and page shell; all seven manager
  pages consume them. `LeagueStandingsTable` intentionally imports only
  `BRAND_TABLE_HEADER_CLASS`, not the component (D-11).

- **Test posture:** frontend 32 files / 276 tests (run `--no-file-parallelism` — the suite is
  flaky under default parallelism on this box); backend 53 unit + Testcontainers ITs (need
  explicit `-Dtest=ClassName`; this pom has no Failsafe plugin); five bash suites
  (`db-migration.integration` 70, `confirm-target` 77, `seed-demo` 48, `csv-cleanup` 13,
  `db-import-local` 4). Only the first two run in CI — the other three are unwired in both
  workflows (see `.planning/todos/pending/2026-08-02-orphaned-bash-test-files-not-in-ci.md`).

- Frontend test gate (CLAUDE.md, mandatory): any plan touching `frontend/` must run
  `cd frontend && npm run lint && npm run test && npm run build` as part of verification.

---

## Session Continuity

Last session: 2026-08-03T01:37:12.107Z
Stopped at: Milestone v4.1 archived and tagged
Resume file: None

## Operator Next Steps

- Consider the GSD toolchain migration first — `.planning/todos/pending/2026-08-02-migrate-to-opengsd-gsd-core.md` targets exactly this seam
- Start the next milestone with `/gsd-new-milestone`
