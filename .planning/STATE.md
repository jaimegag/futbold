---
gsd_state_version: 1.0
milestone: v4.3
milestone_name: Test Gate Integrity & Debt Paydown
current_phase: 87
current_phase_name: Frontend Fixes
status: verifying
stopped_at: Completed 87-02-PLAN.md
last_updated: "2026-08-31T04:30:27.223Z"
last_activity: 2026-08-31
last_activity_desc: Phase 87 execution started
state_head: 3417522b9987bddeb9e82dea823c7eafc698667e
progress:
  total_phases: 4
  completed_phases: 3
  total_plans: 28
  completed_plans: 28
  percent: 75
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-08-22 after v4.2 milestone close)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 87 — Frontend Fixes

---

## Current Position

Phase: 87 (Frontend Fixes) — EXECUTING
Plan: 2 of 2
Total Plans in Phase: 2
Status: Phase complete — ready for verification
Phase-level ROADMAP checkbox deliberately left `[ ]` until `/gsd-secure-phase 85`
reports threats_open: 0 and `/gsd-verify-work 85` passes UAT.
Last activity: 2026-08-31 — Phase 87 execution started

## Research Provenance

**v4.3 runs without its own research pass** (`research_enabled: false` — explicit milestone
framing, 2026-08-23: this is an internal debt-paydown milestone with no new domain). No
`.planning/research/` directory exists for this milestone. Scope came directly from
`.planning/todos/pending/` (8 of 9 files promoted; the gsd-core tooling monitor excluded by
2026-08-22 operator decision) plus three deferred candidates promoted from PROJECT.md's Deferred
list and one residual (V-80-R1) promoted from Phase 80 — not from fresh research. Same posture as
v4.1 and v4.2.

## v4.3 Roadmap Structure

4 phases (84–87), continuing numbering from v4.2's Phase 83. `config.json` sets
`granularity: "coarse"`, but the grouping below was scoped explicitly against the operator's hard
constraints given at roadmap creation (2026-08-23), not derived by generic compression:

| Phase | Requirements | Note |
|-------|--------------|------|
| 84 — Failsafe Binding & IT Quarantine | TEST-07, TEST-08, TEST-09 | **Own phase, alone, by explicit hard constraint** — the source todo says do NOT fold into a feature phase; duration is genuinely unknown until the seven ITs first run together in CI. Runs first to surface that risk early. |
| 85 — CI Wiring Integrity | TEST-10, TEST-11, TEST-12 | CI-wiring-adjacent, same files (`ci-wiring.test.sh`, both workflows) — grouped to avoid repeated churn. TEST-12 (V-80-R1) is the meaningful new work; TEST-10/TEST-11's underlying state was already true as of 2026-08-23 (all 10 on-disk suites wired + executable in both workflows) — this phase's job for those two is enforcement + closing the matching stale todos, not a fresh build. |
| 86 — Deploy Path Consistency | OPS-17, OPS-18, RUN-06 | Deploy/script-path work, grouped together per sequencing guidance |
| 87 — Frontend Fixes | UX-11, UX-12, UX-13 | UI hint: yes — mandatory frontend gate (`lint && test && build`, `--no-file-parallelism`) applies |

**No Backend Hygiene phase — TEST-13/TEST-14 are deliberately unmapped.** An earlier scoping pass
proposed a fifth phase ("87 — Backend Hygiene Regression Lock") for them, but both fixes had already
shipped in v4.2 (BACK-02, BACK-03) and were reconfirmed satisfied on 2026-08-23:
`grep -rn 'MockBean\|SpyBean' backend/src` returns 0 hits (guarded by `NoDeprecatedMockAnnotationsTest`)
and `Player.java` already carries both `@Builder.Default` annotations. The phase was dropped before
the roadmap was written and Frontend Fixes took the 87 slot. `REQUIREMENTS.md` records both as
`—  Satisfied before milestone start`, and both source todos are already in `todos/completed/`.

**Provenance of this correction (2026-08-29).** `ROADMAP.md` has carried exactly these four phases
since its creating commit `e595aff` ("create milestone v4.3 roadmap (4 phases)"). That same commit
wrote this section describing five — an inconsistency introduced at creation, not drift. ROADMAP is
authoritative; this table was corrected to match it.

Full detail (goals, success criteria): `.planning/ROADMAP.md` → Phase Details.

## Deferred Items — Promoted Into v4.3

Six of the eight todos below map to a v4.3 phase (table above); the two backing TEST-13/TEST-14 map
to none, because those requirements were already satisfied before the milestone started (see the note
above). A mapped todo stays physically in `.planning/todos/pending/` until its phase closes, at which
point it moves to `todos/completed/`. Four requirements (TEST-12, OPS-18, RUN-06, UX-13) have no
dedicated todo file — they were promoted directly from PROJECT.md's Deferred list or a phase
residual, not a `todos/pending/` file.

| Todo file | Phase | Requirement(s) |
|-----------|-------|-----------------|
| `2026-08-17-no-failsafe-binding-its-never-run-in-ci.md` | 84 | TEST-07, TEST-08, TEST-09 |
| `2026-08-02-orphaned-bash-test-files-not-in-ci.md` | 85 | TEST-10 |
| `2026-08-08-new-test-suites-missing-exec-bit.md` | 85 | TEST-11 |
| (V-80-R1 residual, no dedicated todo file) | 85 | TEST-12 |
| `2026-08-07-backend-origin-named-twice-across-deploy-paths.md` | 86 | OPS-17 |
| (OPS-F1, deferred candidate promoted from PROJECT.md) | 86 | OPS-18 |
| (RUN-F1, deferred candidate promoted from PROJECT.md) | 86 | RUN-06 |
| `2026-08-03-migrate-mockbean-to-mockitobean.md` | — (unmapped) | TEST-13 |
| `2026-08-03-player-builder-default-annotations.md` | — (unmapped) | TEST-14 |
| `2026-08-18-match-detail-tournament-badge-clips-mid-word.md` | 87 | UX-11 |
| `2026-08-18-no-scroll-reset-on-route-navigation.md` | 87 | UX-12 |
| (import-table treatment, deferred candidate promoted from PROJECT.md) | 87 | UX-13 |

**Still out of scope (tracked in PROJECT.md → Requirements → Future Requirements, and
REQUIREMENTS.md → Out of Scope):**

- The gsd-core tooling todo (`2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`)
  stays open as a standing monitor — not filed upstream, by the 2026-08-22 operator decision. No
  v4.3 work.

- `SEED-001` (dormant) — GCP identity history scrub, triggers only if the repo leaves private.
- `SEED-002` (dormant) — global `/matches` rework, converted from UX-F1 at v4.3 scoping; triggers
  when the flat cross-tournament list becomes unusable as seasons accumulate.

- Stats-table roster treatment (`UX-F2`) — held back for a product-focused milestone at wider
  scope, not reduced to a table-treatment rollout here.

## Open Gaps Carried Into v4.3

- **Nyquist:** phases 79, 81, and 82 have real automated coverage but no `VALIDATION.md`
  traceability doc. Explicitly not scoped for v4.3 (REQUIREMENTS.md → Out of Scope) — not worth a
  phase; revisit only if a future Nyquist audit demands it.

- **gsd-core defects 1 and 2** (audit-open count cap past 5; `milestone_name` read-path
  mis-binding) — confirmed present on gsd-core 1.11.0, deliberately not filed upstream (operator
  decision 2026-08-22). Defect 1 stays covered by the local `audit.cjs` patch (reapply-after-
  `/gsd-update` obligation unchanged, see CLAUDE.md). Standing monitor only; no v4.3 work.

---

## Accumulated Context

### Carried Forward

- **Backend test gate now has Failsafe bound, proven on a real cold runner (Phase 84, closed
  2026-08-26).** `mvn --batch-mode verify` (what both CI workflows run) now executes all seven
  `*IT.java` Testcontainers classes and fails the build when one fails. Proven on Railway CI/CD run
  [32923081416](https://github.com/jaimegag/futbold/actions/runs/32923081416): `test-backend` passed
  cold in 108s (30s pre-phase baseline, +78s delta, well under the +180s refactor threshold), all
  seven ITs green, `deploy` succeeded end-to-end. See `.planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md`
  and `CLAUDE.md` § Testing & Verification for the full evidence and by-name IT state.

- **Bash suite posture (2026-08-23):** 10 suites on disk, all 10 currently wired into the
  `test-scripts` job of both `ci-cloudrun.yml` and `ci-railway.yml`, all 10 carry the executable
  bit. The real gap Phase 85 closes is `ci-wiring.test.sh`'s assertion-count check comparing two
  static values instead of a real runtime self-run (V-80-R1) — the mechanism that let the count
  drift three times without being caught.

- **Deploy-path duplication (2026-08-23):** backend origin is named `BACKEND_URL` locally
  (`scripts/deploy-cloudrun.sh`) and `VITE_API_URL` in CI (`ci-cloudrun.yml`) with nothing linking
  or cross-checking them; `scripts/lib/confirm-target.sh`'s `_parse_db_url` has no explicit
  query-string (`?host=`/`?dbname=`) rejection, unlike `seed-demo.sh`'s `guard_url()`;
  `--min-instances=1` for the backend is a literal repeated independently in both
  `scripts/deploy-cloudrun.sh` and `ci-cloudrun.yml`. Phase 86 closes all three.

- **Backend hygiene fixes already shipped (v4.2, BACK-02/BACK-03) and reconfirmed 2026-08-23:**
  zero `@MockBean`/`@SpyBean` hits in `backend/src` (guarded by
  `NoDeprecatedMockAnnotationsTest`); `Player.java` already carries `@Builder.Default` on both
  `positions` and `active`. No v4.3 phase covers these — they were already satisfied at milestone
  start, so TEST-13/TEST-14 are unmapped and both source todos are now in `todos/completed/`.

- **Frontend test posture (2026-08-23):** 33 test files under `frontend/src` (exact test count not
  re-run this session — run `cd frontend && npm run lint && npm run test && npm run build` per
  CLAUDE.md's mandatory gate, `--no-file-parallelism` for the true unit-suite result).

- **Backend runs always-warm** on Cloud Run (`min-instances=1`, Scenario D, v3.5); frontend stays
  scale-to-zero. Both platforms deploy **manually only** (`workflow_dispatch`), and both gate
  `deploy` on an identical `test-backend` / `test-frontend` / `test-scripts` job set.

- Migration scripts: `db-export-railway.sh` / `db-export-cloudsql.sh` (exporters);
  `db-import-cloudsql.sh` / `db-import-railway.sh` / `db-import-local.sh` (importers). Both prod
  importers source the single shared guard `scripts/lib/confirm-target.sh` (Phase 77, hardened
  Phase 78) — Phase 86 adds the query-string rejection.

- **13 Flyway migrations applied (V1–V13); next is V14.** No schema work scoped in v4.3.

- **Shared frontend components:** `BrandTable` (`components/ui/brand-table.tsx`) and `PageShell`
  (`components/layout/PageShell.tsx`) own the table treatment and page shell; all seven manager
  pages consume them. Phase 87's UX-13 extends this to `ImportHistoryTable`/`ImportPreviewTable`.

- Frontend test gate (CLAUDE.md, mandatory): any plan touching `frontend/` must run
  `cd frontend && npm run lint && npm run test && npm run build` as part of verification —
  applies to Phase 87.

---

## Session Continuity

Last session: 2026-08-31T04:30:24.613Z
Stopped at: Completed 87-02-PLAN.md
Resume file: None

## Operator Next Steps

- Run `/gsd-plan-phase 84` to plan the Failsafe binding phase (recommended first — carries the
  milestone's only unbounded-duration risk).

### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 260823-d7k | Archived-phase link rot — repoint 11 dead refs after the v4.2 archive, add CI-gating `doc-links.test.sh` + milestone-close rule; de-race `assert_contains` (SIGPIPE/pipefail false FAILs) and guard it (after Phase 83, post-v4.2-close) | 2026-08-23 | `30854ae`..`eb15dd4` | [260823-d7k-archived-phase-link-rot](./quick/260823-d7k-SUMMARY.md) |
| 260809-0rz | Cloud Run runbook region literals — replace 8 hardcoded `us-central1` command-block literals with `${REGION}`/`${SQL_INSTANCE_CONN}`, fix C-1 single-quoting defect (after Phase 79) | 2026-08-08 | `ab86716` | [260809-0rz-runbook-region-literals](./quick/260809-0rz-SUMMARY.md) |

## Performance Metrics

| Plan | Duration | Tasks | Files |
|------|----------|-------|-------|
| Phase 78 P01 | 25min | 3 tasks | 4 files |
| Phase 78 P02 | 30min | 3 tasks | 2 files |
| Phase 78 P03 | ~20min | 3 tasks | 1 files |
| Phase 79 P01 | 35min | 2 tasks | 2 files |
| Phase 79 P02 | ~15min | 2 tasks | 3 files |
| Phase 79 P03 | 15min | 2 tasks | 3 files |
| Phase 79 P04 | 10min | 2 tasks | 1 files |
| Phase 79 P05 | ~7min (+ operator checkpoint window) | 5 tasks | 5 files |
| Phase 80 P01 | 9min | 2 tasks | 6 files |
| Phase 80 P02 | 28min | 3 tasks | 8 files |
| Phase 80 P03 | ~14min active (+ operator checkpoint window) | 4 tasks | 8 files |
| Phase 81 P01 | 13min | 2 tasks | 2 files |
| Phase 81 P02 | 5min | 2 tasks | 2 files |
| Phase 82 P01 | 18min | 2 tasks | 3 files |
| Phase 82 P02 | ~15min | 3 tasks | 9 files |
| Phase 83 P01 | ~35min | 3 tasks | 1 files |
| Phase 83 P02 | ~10min | 3 tasks | 5 files |
| Phase 83 P03 | 15min | 3 tasks | 3 files |
| Phase 84 P04 | 32min | 3 tasks | 6 files |
| Phase 84 P05 | ~25min | 3 tasks | 5 files |
| Phase 84 P06 | ~20min | 2 tasks | 2 files |
| Phase 84 P07 | ~15min | 3 tasks | 3 files |
| Phase 84 P08 | ~15min | 2 tasks | 1 files |
| Phase 84 P09 | ~25min | 3 tasks | 4 files |
| Phase 84 P10 | 28min | 3 tasks | 2 files |
| Phase 84 P11 | 15min | 3 tasks | 2 files |
| Phase 84 P12 | ~25min | 3 tasks | 4 files |
| Phase 84 P13 | 35min | 2 tasks | 2 files |
| Phase 84 P14 | ~40min | 3 tasks | 2 files |
| Phase 84-failsafe-binding-it-quarantine P15 | ~110min | 3 tasks | 1 files |
| Phase 84-failsafe-binding-it-quarantine P16 | ~95min | 3 tasks | 1 files |
| Phase 84 P17 | 55min | 2 tasks | 3 files |
| Phase 85 P01 | ~15min | 3 tasks | 2 files |
| Phase 85 P02 | 10min | 2 tasks | 2 files |
| Phase 85 P03 | ~5min | 3 tasks | 9 files |
| Phase 85 P05 | ~15min | 2 tasks | 0 files |
| Phase 85 P06 | ~13min | 3 tasks | 3 files |
| Phase 86 P01 | ~25min | 3 tasks | 6 files |
| Phase 86 P02 | ~35min | 3 tasks | 8 files |
| Phase 87 P01 | ~15min | 2 tasks | 5 files |
| Phase 87 P02 | ~20min | 3 tasks | 6 files |

## Decisions

- [Phase ?]: Sentinel assignments in confirm-target.sh are plain global (never local) per RESEARCH Pitfall 1; danger-site check duplicated in both importers, not centralized (D-09); T-78-06 caller-pre-sets-sentinel residual recorded as accepted, not closed
- [Phase ?]: 78-02: _parse_db_url implemented as pure bash parameter expansion (zero sed invocations), copied verbatim from RESEARCH's empirically-verified body — eliminates BSD/GNU sed parity risk entirely
- [Phase ?]: 78-03: Residual sentinel/library-edit limitation stated plainly in docs/DB-MIGRATION.md itself (not only 77-SECURITY.md); AR-01 enforcement-route decision (runtime sentinel over BASHPID/shfmt) recorded operator-facing per ROADMAP criterion 4
- [Phase ?]: 78-03: Two stale cross-references (67-assertion count, pre-archival 77-SECURITY.md path) fixed as in-scope accuracy corrections while rewriting the same Test Coverage section for D-13
- [Phase ?]: Phase 79 Plan 01: MANAGED_VARS save/restore around optional source gives shell-exported values precedence over local/deploy.env (D-03); REPO derived from REGION+PROJECT_ID+AR_REPO_NAME at use time instead of stored (D-06); byte-identical stub-capture harness proves deploy-cloudrun.sh rewrite is behavior-preserving (D-08)
- [Phase ?]: Phase 79 Plan 02: AR-78-05 closed via a two-way message discriminator inside _parse_db_url's existing userinfo-slash branch (whether a '/' remains after the last '@' in before_query) — D-04 raw-slash message unchanged when a path still follows, new D-09 %40 message when it does not; userinfo/host boundary rule and all 107 pre-existing assertions unchanged, suite now 124/124
- [Phase ?]: bootstrap-gcp.sh's RUNTIME_SA/DEPLOYER_SA renamed to RUNTIME_SA_NAME/DEPLOYER_SA_NAME (T-79-15) to remove a cross-script naming collision with deploy-cloudrun.sh's full-address RUNTIME_SA variable
- [Phase ?]: Importer's SQL_INSTANCE_CONN preflight ordered after the pinned CLOUDSQL_DATABASE_URL/SQL_FILE checks per plan's ordering_constraint, preserving confirm-target.test.sh's four pinned pre-proxy assertions
- [Phase ?]: GITHUB_REPO and a new APEX_DOMAIN variable required (not defaulted) in bootstrap-gcp.sh, per the plan's scope_note: both gate GCP trust boundaries or are committed identity hits
- [Phase ?]: 79-04: Cloud Run deploy workflow now resolves identity from secrets.*/vars.* per D-05, closes the double Cloud SQL instance hardcode to one source, and fails fast via a preflight step before any build when repository config is incomplete
- [Phase ?]: Phase 79 Plan 05: scrub gate scoped to nine deployment-facing files, excluding the phase's own two regression suites which legitimately embed synthetic literal-shaped test fixtures; A-8 setup gate found and fixed three genuine runbook defects (restated preamble values, silent branding-var overwrite risk, undocumented gh CLI prerequisite) before the operator's live deploy proved the workflow end-to-end
- [Phase ?]: 80-01: D-05/D-06 relocate static CI-wiring assertions into new DB-free ci-wiring.test.sh (out from behind db-migration.integration.test.sh's Docker preflight); anti-circularity backstop in db-migration.integration.test.sh asserts ci-wiring.test.sh is itself invoked by both workflows
- [Phase ?]: 80-01: D-08 sha256 byte-pin on db-migration.integration.test.sh (from Phase 78/79) deliberately expires and is not re-pinned; new hash b4405a46... is expected, not a violation
- [Phase ?]: 80-02: mktemp-generated tmpdir paths in csv-cleanup.sh's own stdout are inherent nondeterminism (confirmed via self-diff of unmodified script), normalized before the D-09 byte-identical golden-capture comparison — not a retrofit regression
- [Phase ?]: 80-02: ci-wiring.test.sh's new [D-11] README-coverage block reuses the existing SUITES_ON_DISK enumeration (D-07(1)) rather than re-walking the directory, inheriting its non-vacuity guard
- [Phase ?]: 80-02: REQUIREMENTS.md/ROADMAP.md amended count-free per D-02 except TEST-05's five suites, named as a closed historical set with observed assertion counts (26/124/13/4/57/39/45/48 across all 8 on-disk suites)
- [Phase ?]: 80-03: D-13 gate extracted to scripts/ci-verify-backend-origin.sh (not inline YAML) so its fail-closed path is provable locally against a stubbed gcloud; both BACKEND_URL and VITE_API_URL stay, no rename
- [Phase ?]: 80-03: first live dispatch (run 31648752519) failed on PERMISSION_DENIED for run.domainmappings.list — roles/run.developer lacks it, roles/run.viewer has it; bootstrap-gcp.sh now grants roles/run.viewer, gate classifies IAM denials distinctly without changing abort behavior; second dispatch (run 31678208007) succeeded, all four jobs green
- [Phase ?]: 80-03: two Rule-1 bugs found and fixed in ci-wiring.test.sh before commit — step_name_for crashed under set -e/pipefail on an unwired suite (masking the D-11 assertion), and the four new [D-13] env-key assertions were vacuous due to a CHECK_*-prefix substring collision, fixed with anchored regex
- [Phase ?]: 81-01: D-01 rung 1 (straight @MockitoBean swap) sufficient — no @TestConfiguration fallback needed; teeth-proven scanner (NoDeprecatedMockAnnotationsTest) uses fully-qualified inline annotation reference for the apply-then-revert reintroduction, avoiding import churn
- [Phase ?]: 81-02: Added @Builder.Default to Player.positions and Player.active; teeth-proven by observed apply-then-revert FAILs (D-05).
- [Phase ?]: 81-02: PlayerMatchStat.positionMinutes audited — already correct since bf91bf7, zero entity diff, closure evidenced by regression assertion (D-04).
- [Phase ?]: 82-01: canWrite-as-prop gating closes VIEW-06 — LeagueStandingsTable now honours useCanWrite() on both control groups (actions cell, add-team block); tracer checkpoint deferred to UAT per plan's own non-blocking verification framing
- [Phase ?]: 82-02: resolveBackTarget derives back-link label from resolved destination (D-04 adjacency), accepts only in-app absolute paths, rejects protocol-relative/absolute-URL origins
- [Phase ?]: 82-02: ImportDialog origin applies generic D-03 rule with no hardcoded literal — accepted consequence is back-from-imported-match returns to /import, not the tournament
- [Phase ?]: 82-02: D-01 tournament-card long-name proof test passed unmodified against current TournamentTable.tsx — no D-02 treatment needed there, confirming D-09's prediction
- [Phase ?]: 83-01: Defect 1 (audit-open count cap) routed to file upstream + local patch (unreported, blocking complete-milestone); defects 2/3 have no capturable before-state on installed 1.10.0, so no local patch authorized for either — resolved via direct source inspection, not date adjacency
- [Phase ?]: 83-02: countReal fix confined to the reduce accumulator (typeof _remainder_count === 'number' guard, not truthiness); display cap/sentinel push/renderer left provably untouched
- [Phase ?]: 83-02: detect-custom-files cannot detect this patch (path-membership check, not content-hash) — durability proven instead via direct inspection of the real installer's saveLocalPatches, which does hash-compare and will back up the file on the next /gsd-update
- [Phase ?]: 83-03: operator selected file-none (2026-08-20) — deferred both remaining upstream defects, drafts preserved in 83-TRIAGE.md for later filing
- [Phase ?]: 83-03: todo kept in pending/ — defect 2's re-test obligation only becomes actionable at the v4.2-close between-milestones window
- [Phase 84]: 84-04: Operator approved Railway CI/CD dispatch only (not Cloud Run) for the live cold-runner proof; run 32923081416 green end-to-end — Smaller blast radius for a real production deploy; both test-backend job blocks are byte-identical so one cold run evidences both criterion-4 files
- [Phase 84]: 84-04: D-01 threshold set at +180s delta on test-backend job wall clock; observed +78s (30s->108s) is well under it, refactor not justified — Cold-CI measurement only, per D-02; re-check if a future IT addition pushes the delta near 180s
- [Phase 84]: 84-05: Rejected 84-REVIEW.md's CR-01 fix code (unanchored /<pluginManagement>/ match broke on a comment); wrote strip_xml_comments()+extract_build_plugins() with whole-line anchoring instead
- [Phase 84]: 84-05: Overturned WR-01's recommendation to delete the redundant local Failsafe execution; kept it as deliberate insurance and guarded the real hazard (execution-level <configuration> breaking Surefire's dedup) instead
- [Phase 84]: 84-06: ledger_offenders() extracted so the D-03 quarantine ledger's live check and a mktemp-scoped synthetic fixture harness share the exact enforcement path; both discrimination directions (stub-always-0, stub-always-1) proven and reverted — Discharges 84-VERIFICATION.md's only behavior_unverified item (IN-01) with an automated, repeatable proof instead of a manual one-off repro
- [Phase 84]: 84-07: Adopted 84-REVIEW.md's suggested INFRA_PATTERN/ASSERT_PATTERN replacement text largely verbatim for WR-02/WR-03, but only after independently verifying each against a real fixture run rather than trusting it by citation, since the review's own CR-01 fix code (closed in 84-05) was already proven broken once this phase.
- [Phase 84]: 84-07: sanitise_evidence() neutralises only the LEADING '::' marker (anchored to line start after optional whitespace), not every '::' occurrence in a line, since GitHub Actions only recognises a workflow command at the start of a line.
- [Phase 84]: 84-08: Enumerated-shapes list scoped to the five mutations 84-05/84-06 actually proved (excludes bookkeeping-only findings WR-05/WR-06/WR-07); Task 2 sweep ran no maven and dispatched no workflow since this set changed no maven behavior and Criteria 1/3/4 already hold on Railway run 32923081416
- [Phase 84]: 84-09: D-08 parser spine (tracer) — pom_binding_offenders/workflow_gate_offenders take an optional pre-parsed-JSON second arg to avoid a double yq invocation on the live path while staying path-parameterized for 84-11's fixture corpus; only the ONE assertion each function's rule replaces was migrated, leaving the rest on text-based extraction until 84-10
- [Phase 84]: 84-10: pom_binding_offenders/workflow_gate_offenders now carry the full rule set (10 pom + 11 workflow offender codes), collapsing 50 assertions to 19 with zero coverage lost via aggregate offender-count assertions
- [Phase 84]: 84-10: shipped a self-discipline assertion enforcing D-08 in code (zero text-matching invocations against pom/workflow path variables in the suite's own comment-stripped source)
- [Phase 84]: literal_replace() uses perl's index()/substr() rather than bash's ${var/pattern/replacement} — the bash form measured 2-4s on patterns containing regex-special characters like () and ==, a glob-engine pathology that would have made the 32-fixture corpus take over a minute
- [Phase 84]: Every wf-* bypass/healthy corpus id mutates a copy of ci-railway.yml only (never ci-cloudrun.yml) since workflow_gate_offenders() is path-parameterized and already proven against both files live
- [Phase 84]: 84-12: Diverged from review-suggested INFRA_PATTERN/ASSERT_PATTERN text (subsumed alternative; order-dependent match) — re-derived and verified both against real captured logs instead.
- [Phase 84]: 84-13: deleted the old five-item enumerated guard-shape list wholesale, replacing it with the D-08 parsed-verdict + bypass/healthy corpus framing, since the corpus now subsumes all five shapes
- [Phase 84]: 84-13: declined to extend ci-wiring.test.sh's [D-11] README-coverage check to require block containment — out of files_modified scope, deferred as a follow-up
- [Phase 84]: 84-14: closed the deploy-gate job graph as a set-equality property (WF-DEPLOY-NEEDS-CLOSED) plus a no-condition companion rule (WF-DEPLOY-UNCONDITIONAL), using a subtract-then-length scalar reduction since yq v4.53.6 does not deep-compare sequences with ==; did not touch REQUIREMENTS.md/ROADMAP per plan prohibition
- [Phase 84]: 84-15: Whole-body/whole-value PROPERTY pins (WF-RUN-BODY, WF-ENV-CLOSED, classifier pins) replace per-fact rules for the maven step's shell program, env, and classifier — closing round-4 laundering, env-cascade, and classifier-containment findings by construction rather than by enumerated spelling.
- [Phase 84]: 84-16: closed the Failsafe element's key sets at all three levels (plugin, configuration, execution) as allow-sets rather than a two-key read, plus a whole-document skip-shape rule for the maven-property/different-plugin route those closed sets cannot see; both reproduced knobs and two adversarial unnamed parameters close by construction
- [Phase 84]: 84-17: deleted CLAUDE.md's third consecutive falsified guard claim rather than softening it, narrowed the self-discipline assertion's label to its actual name-shaped regex, and named seven round-4 residuals (including container.env and image-baked ENV by name) so the next review can tell a decision from an oversight. — D-09/D-13 standard applied a third time: an unbacked or overclaiming documentation sentence is deleted, not reworded into something vaguer that could still be falsified next round.
- [Phase 85]: 85-01: In-process self-count mechanism (D-01/D-02/D-03) landed in _helpers.sh, tracer-proven on identity-scrub.test.sh — Followed CONTEXT.md decisions exactly; tracer checkpoint auto-approved since its verify is a pure CLI check with no human-judgment component
- [Phase 85]: 85-02: Followed CONTEXT.md D-03/D-04/D-05/D-06 exactly — full [D-14] deletion, no compensating central check, bare README number, no pinned literal re-added; observed count (40) matched the corrected D-03 prediction exactly, no third-value halt needed
- [Phase 85]: 85-03: wired all nine remaining DB-free suites to the shared self-check across all three tail shapes (uniform, inlined-Results, diagnostic-echo fallthrough) — Followed the plan's per-file placement/bracket-fold prescriptions exactly; no bracket-style normalization, no print_results conversion for csv-cleanup/db-import-local; all nine unchanged counts (29/124/39/48/13/4/23/6/33) reconfirmed live
- [Phase 85]: [Phase 85]: 85-05: Adversarially proved TEST-10/TEST-11 by mutation (unwired probe suite, stripped exec bit) rather than inheriting REQUIREMENTS.md's already-satisfied claim — both mutations reverted, tree clean, D-08 non-strengthening reconfirmed
- [Phase 85]: [Phase 85]: 85-06: Rewrote ROADMAP criteria 3/4 in-phase (D-11) with provenance recorded (0.29s vs ~16s cost estimate, [D-14] loop deletion), retired both folded todos on 85-05's adversarial evidence rather than an inherited claim, and enforced D-09's line-budget gates (355<453, 5996<=6019) with a full green 12-suite sweep -- zero gap-closure rounds run (D-10)
- [Phase 86]: 86-01: _parse_db_url rejects exactly five libpq connection-overriding keys (host, hostaddr, port, dbname, service, case-insensitive, plus any percent-encoded key) rather than a blanket query rejection (D-01/D-02); both prod importers' existing derive_target_db call relocated (not duplicated) above their first psql call, closing review finding 3; abort message names only the matched canonical keyword, never the raw key (review finding 9); confirm-target.test.sh grew by exactly +11 lines (124->141 assertions), full budget used with zero headroom rolled forward
- [Phase 86]: [Phase 86]: 86-02: OPS-17 origin gate placed in new section 5b immediately before the frontend docker build (D-12 as locked, scope-corrected); PROJECT_ID/REGION/BACKEND_SERVICE/VITE_API_URL explicitly exported for the gate's child-process invocation (Rule 3 fix, found by Step A's own RED run); deploy-cloudrun-resolution.test.sh delta landed at exactly +8, the plan's full D-14 allocation
- [Phase 87]: 87-01: max-w-[12rem] literal used as planned with a title attribute added at implementer discretion; window.scrollTo stubbed by direct assignment (primary path worked, vi.spyOn fallback unused); ScrollToTop keys on location.key + navigationType, never pathname — No deviations from plan; both tasks' full acceptance criteria and gate passed on first attempt
- [Phase 87]: 87-02: both import tables restyled in place (D-03/D-04) via BRAND_TABLE_HEADER_CLASS/BRAND_TABLE_ROW_CLASS, never a BrandTable swap; ROADMAP criterion 3 and UX-13 restated in-phase (D-05) to the property actually delivered — BrandTable is hidden md:block and would remove each table on phones; for the preview it would also drop the max-h-72 cap that keeps the dialog's Confirm/Cancel buttons on screen

## Deferred Items — Acknowledged at Milestone Close

Items acknowledged and deferred at milestone close, most recent first. Distinct from
"Deferred Items — Promoted Into v4.3" above, which records items pulled *into* a milestone.

Acknowledgement suppresses an item from `audit-open` only while its observed state is unchanged;
edit the artifact and it resurfaces at the next scan and must be acknowledged again.

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| seeds | SEED-001-gcp-identity-history-scrub | dormant | 2026-08-22 | v4.2 |
| todos | 2026-08-02-orphaned-bash-test-files-not-in-ci.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-03-migrate-mockbean-to-mockitobean.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-03-player-builder-default-annotations.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-07-backend-origin-named-twice-across-deploy-paths.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-08-new-test-suites-missing-exec-bit.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-17-no-failsafe-binding-its-never-run-in-ci.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-18-match-detail-tournament-badge-clips-mid-word.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-18-no-scroll-reset-on-route-navigation.md | (presence-only) | 2026-08-22 | v4.2 |

**Note on the gsd-core todo:** kept deliberately open rather than resolved — defect 2
(`milestone_name` read path) can only be reproduced in the between-milestones window this close
creates. **Done 2026-08-22: re-tested in that window and it reproduced** (`milestone_name: null`
against a correct `STATE.md`; root cause unchanged on 1.11.0, symptom milder than the `'milestone'`
literal seen on 1.9.1/1.10.0). Evidence in the todo; `83-TRIAGE.md`'s Draft 2 amended to match.
The todo stays open for the unfiled upstream report only — no longer window-bound, so it does not
gate starting v4.3. **Superseded 2026-08-22 (later same day):** operator decided both remaining
gsd-core defects (1 and 2) will NOT be filed upstream — the todo is now a standing monitor, not an
obligation; re-check periodically whether upstream fixes either. See the todo's own front matter
for the current authoritative status.
