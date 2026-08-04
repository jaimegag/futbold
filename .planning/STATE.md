---
gsd_state_version: 1.0
milestone: v4.1
milestone_name: Design Consistency, Match Events UX & Guard Extraction
status: Awaiting next milestone
stopped_at: Post-close cleanup complete — Nyquist gaps closed, deferred-items table corrected
last_updated: "2026-08-04T18:24:10.000Z"
last_activity: 2026-08-04 — Nyquist validation closed for Phases 76 and 77; deferred-items table corrected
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
Last activity: 2026-08-04 — Nyquist validation closed for Phases 76 and 77 (`76-VALIDATION.md`,
`77-VALIDATION.md`, both `nyquist_compliant: true`); STATE deferred-items table corrected to the
true 7 pending todos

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

Items acknowledged and deferred at milestone close on **2026-08-03**. **All seven will be tackled
in v4.2** (operator decision, 2026-08-04); none blocked the v4.1 close.

| Category | Item | Area | Status |
|----------|------|------|--------|
| todo | `2026-07-29-standings-inline-edit-missing-canwrite-gate` | frontend | pending |
| todo | `2026-08-02-importer-url-derivation-degenerate-shapes` | scripts | pending |
| todo | `2026-08-02-orphaned-bash-test-files-not-in-ci` | ci | pending |
| todo | `2026-08-02-parameterize-cloudsql-instance-and-database` | scripts | pending |
| todo | `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name` | tooling | pending |
| todo | `2026-08-03-migrate-mockbean-to-mockitobean` | backend | pending |
| todo | `2026-08-03-player-builder-default-annotations` | backend | pending |

**Three worth surfacing for v4.2 scoping:**

- **`orphaned-bash-test-files-not-in-ci`** — `seed-demo` (48), `csv-cleanup` (13) and
  `db-import-local` (4) never run in CI, despite covering destructive prod-import and demo-seed
  paths. Phase 77's new workflow-parity assertion passes *because* both workflows omit them
  equally; closing this todo would allow strengthening it to "every suite on disk is invoked by CI".
- **`importer-url-derivation-degenerate-shapes`** — userinfo leak / derived-DB-name hijack in
  `scripts/lib/confirm-target.sh`, the guard protecting both prod importers that Phase 77 extracted.
  Security-adjacent, and it sits on a destructive operation.
- **`migrate-mockbean-to-mockitobean`** — hard blocker for a Spring Boot 4 upgrade, and safe to
  apply now on 3.4.3 since the replacement annotation already exists.

**`standings-inline-edit-missing-canwrite-gate` is low severity — corrected 2026-08-04.** An earlier
revision of this file called it "a live authorization gap, not cosmetic." That was wrong, and it
contradicted the todo's own `## Severity: low — cosmetic, not a security hole` section. Writes are
genuinely blocked server-side: `SecurityConfig.java:69-72` gates POST/PUT/PATCH/DELETE `/api/**`
behind `hasRole("MANAGER")` (verified by direct read 2026-08-04), so a `ROLE_VIEWER` clicking Del
gets a 403, not a deletion. The real defect is a **UX inconsistency** — `LeagueStandingsTable`
renders Edit / Del / + Add team affordances a viewer cannot use. Traced to Phase 3 (`2301998`),
which predates the viewer role; missed when Phase 50 swept `useCanWrite()` across every other write
surface. Fix it for consistency, not for security.

**Resolved (no longer deferred):** the confirm-target guard extraction shipped as Phase 77, and
`2026-08-02-migrate-to-opengsd-gsd-core` completed at the v4.1 close — both are in
`.planning/todos/completed/`. An earlier revision of this table still listed the gsd-core migration
as pending and omitted the three todos filed on 2026-08-03; both errors are corrected above.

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

- ~~**Nyquist: Phases 76 and 77 have no `*-VALIDATION.md`.**~~ **CLOSED — Phase 76 on 2026-08-03,
  Phase 77 on 2026-08-04** — both written,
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

Last session: 2026-08-04T18:24:10.000Z
Stopped at: Post-close cleanup complete — Nyquist gaps closed, deferred-items table corrected
Resume file: None

## Operator Next Steps

- Start the next milestone with `/gsd-new-milestone` — nothing blocks it. The only remaining entry
  under *Open Gaps Carried Into v4.2* is AR-01, which is accepted and operator-signed.
- Run a research pass before writing the v4.2 roadmap, or record here that it was skipped —
  see *Research Provenance* above: v4.1 shipped without one and `.planning/research/` still holds
  v4.0's content verbatim.
- All seven pending todos are slated for v4.2 (operator decision, 2026-08-04) — use
  `/gsd-review-backlog` to promote them into scope. See *Deferred Items* for the three worth
  scoping first.

_(The GSD toolchain migration that previously headed this list completed at the v4.1 close;
`2026-08-02-migrate-to-opengsd-gsd-core.md` is in `todos/completed/`.)_
