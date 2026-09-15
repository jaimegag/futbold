---
gsd_state_version: "1.0"
milestone: v5.0
milestone_name: Player-Facing Views, Stats Defaults & Matches Rework
current_phase: 95
current_phase_name: Failsafe Corpus Paydown
status: ready_for_verification
stopped_at: Completed 95-03-PLAN.md — Phase 95 fully executed, D-13 discharged by real CI run
last_updated: "2026-09-15T01:48:35.204Z"
last_activity: 2026-09-14
last_activity_desc: Phase 95 all 3 plans executed; awaiting /gsd-verify-work 95
state_head: 294102cf8f8e1f2181141fe34dc88d33b875107c
progress:
  total_phases: 4
  completed_phases: 3
  total_plans: 16
  completed_plans: 16
  percent: 75
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-09-07 after v4.4 milestone close)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 95 — Failsafe Corpus Paydown

---

## Current Position

Phase: 95 (Failsafe Corpus Paydown) — ALL PLANS COMPLETE, AWAITING VERIFICATION
Plan: 3 of 3 (all complete)
Status: Plans 01, 02 and 03 complete. Table-driven corpus collapse shipped (all 42 ids converted,
appliers merged into apply_corpus_mutation, docs landed in 95-02); D-13 discharged in 95-03 by a
real CI run (workflow_dispatch 34917989419, test-scripts and the Failsafe-binding step both green
at 31/0) against pushed commit 294102c. Phase 95's ROADMAP checkbox is still `[ ]` — phase
completion is not automatic; run `/gsd-verify-work 95` next.
truths the earlier pass had left unverified (long-text season truncation, mobile card truncation at
390px, sub-`md` filter stacking) are now VERIFIED — `94-UAT.md` recorded live-browser passes for all
three under Chrome device emulation, superseding the older report.

G-94-4 (dropdown accessible name) is **code-closed**: 94-04 added a required `fieldLabel` prop to
`MultiSelectDropdown`, composing an sr-only field identity with the visible value across all eight
trigger call sites on all four surfaces, replacing the `aria-labelledby` shape that had dropped the
value. `labelledBy` is gone and the `/matches` captions lost their `htmlFor` (a surviving native
label silently overrides name-from-content). Frontend gate independently confirmed green: lint
clean, 42 files / 437 tests, build ok.

**Two human items remain before this phase can close** (`94-UAT.md` tests 5 and 6, `/gsd-verify-work 94`):

1. Read the composed accessible name out of Chrome DevTools -> Accessibility -> Computed Properties
   -> Name for three triggers (~30s). Automated tooling could not do this:
   `window.getComputedAccessibleNode` is not shipped in Chrome 152 and the DevTools Accessibility
   pane is not reachable from the available browser automation. The structural DOM half WAS directly
   observed and is correct.
2. Judge whether the resulting announcement is sufficient for the reader/viewer user, now that the
   `aria-labelledby` trade-off no longer ships (this re-asks test 4, which is kept as the historical
   record of the decision that opened G-94-4).

Open code-review finding worth acting on (`94-REVIEW.md`, 0 blockers / 4 warnings): **WR-02** — the
`/matches` accessible-name assertions use `\s*` (zero-or-more), so they pass against "Season2025"
and do not pin the `{' '}` separator the component depends on. That separator is currently pinned
only by CardsPage's and PlayerTradingCard's tests, not by the surface G-94-4 was filed against.
Coverage-durability gap, not a live defect. Fix is `\s*` -> `\s+` plus a comment.

UX-15 is NOT marked complete in REQUIREMENTS.md and Phase 94 is NOT marked complete in ROADMAP.md.

Carried open item (not Phase 94): UX-14's live-browser proof at 360px/390px was deferred to a
browser-capable session per 92-04-SUMMARY.md, so UX-14 is still NOT marked complete in
REQUIREMENTS.md pending that proof.

Known reds, out of Phase 94's scope:

- `scripts/__tests__/doc-links.test.sh` fails at HEAD in a clean worktree (5 passed, 1 failed) on a
  dead citation of `.planning/research/SUMMARY.md` from this file. Gates `test-scripts`, which gates
  `deploy` in both CI workflows.
- The plain parallel `npm run test` intermittently reports ~4 spurious file failures on this box
  (42/42 green under `--no-file-parallelism`). CI runs the parallel form and gates both deploys on it.

Last activity: 2026-09-14 — Phase 95 execution started

## v5.0 Roadmap Structure

4 phases (92–95), continuing numbering from v4.4's Phase 91. `config.json` sets
`granularity: "coarse"` (2–4 phases). No research pass ran for this milestone
(`.planning/research/SUMMARY.md` does not exist — deliberately skipped per the operator).

| Phase | Requirements | Note |
|-------|--------------|------|
| 92 — Stats Page Defaults & Mobile Readability | TOUR-06, STAT-15, STAT-16, UX-14 | TOUR-06 (active-tournament flag) and STAT-15 (the dropdown consuming it) are tightly coupled; STAT-16 and UX-14 share `StatsPage.tsx`/`PlayerMatchBreakdownDialog` and the same mandatory frontend gate. STAT-16 is reproduce-then-fix — diagnose against live data before touching `findDistinctSeasons()`. UX-14 has two independent causes, both required, verified only in a real browser at 360px/390px (jsdom cannot observe overflow). |
| 93 — Player-Facing Tournament Access | VIEW-07, VIEW-08, VIEW-09 | The milestone's biggest and riskiest track — the first surface built for unauthenticated token holders. **Open decision, not yet resolved:** VIEW-07's scope (global tournament list, the shipped D-02 behaviour, vs. player-scoped, the operator's stated ideal) must be settled with a written rationale in `/gsd-discuss-phase 93` before planning — see REQUIREMENTS.md's scope notes. VIEW-09 depends only on the surfaces VIEW-07/08 create, so it stays in the same phase — no cross-phase sequencing needed. |
| 94 — Matches View Rework | UX-15 | Promoted ahead of SEED-002's own trigger (2 tournaments, 5 matches — "unusable" hasn't fired) because Phase 93 changes how matches are reached. Three recorded options (filter+group / recency-scoped default / remove-and-redirect) stay open for `/gsd-discuss-phase 94` — this roadmap does not pre-select one. Option 3 costs more than it did in v3.5 because Phase 82 built origin-aware back navigation through `/matches`. |
| 95 — Failsafe Corpus Paydown | TEST-20 | Independent of everything else. Direction is already decided and binding (CLAUDE.md calibration rules): shrink the corpus machinery (mutation appliers, fixture helpers, corpus drivers) only — never the verdict functions (`pom_binding_offenders`, `workflow_gate_offenders`, `ledger_offenders`). A new `BYPASS_CORPUS` id needs a new rule signature or an accident-class regression, never another spelling. |

All four phases touch disjoint files and could run in any order; numbering follows scoping order,
not a dependency chain. Full detail (goals, success criteria): `.planning/ROADMAP.md` → Phase
Details.

## Milestone History — v4.4 (closed 2026-09-07)

Full record: `.planning/milestones/v4.4-ROADMAP.md`, `v4.4-REQUIREMENTS.md`,
`v4.4-MILESTONE-AUDIT.md`, the per-phase directories under `v4.4-phases/`, and the sketches under
`v4.4-sketches/`. MILESTONES.md carries the shipped summary, known gaps, and process outcomes.

4 phases (88–91), 15 plans, 40 tasks, 12/12 requirements. Closeout `verified_closeout`:
0 newly acknowledged, 3 carried forward from the v4.3 close. Milestone audit **passed** — 4/4
phases verified, integration clean, 0 broken flows. First milestone where all four phases carry a
`VALIDATION.md`, though three record `nyquist_compliant: false` deliberately under the calibration
rules. v4.4 ran without its own research pass, like v4.1–v4.3; scope was the operator's
"everything except the SEEDs" — the stats work v4.3 held back, widened into a product pass, plus
the four debt items carried out of the v4.3 close.

**This close archived `.planning/sketches/` for the first time**, executing the classification
table Phase 91 wrote. Sketches 001–009 → `.planning/milestones/v4.4-sketches/`; the version prefix
records when the directory was archived, not each sketch's own milestone.

<details>
<summary>v4.3 (closed 2026-08-31)</summary>

4 phases (84–87), 28 plans, 77 tasks, 12/12 mapped requirements (+2 satisfied before start).
Closeout `override_closeout`: 3 items acknowledged, 2 carried forward from the v4.2 close.
v4.3 ran **without its own research pass** (`research_enabled: false`) — an internal debt-paydown
milestone with no new domain. Scope came from `.planning/todos/pending/`, three deferred candidates
promoted from PROJECT.md, and one Phase 80 residual. Same posture as v4.1 and v4.2.

</details>

## Open Gaps Carried Forward

- **`.planning/todos/pending/` holds one todo**, the gsd-core monitor
  (`2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`, `resolves_phase: null`). Both
  v4.4-targeted todos — the `scripts/__tests__` line cap and archiving finished artifacts under
  `milestones/` — were closed by Phases 89 and 91 respectively.
- **`failsafe-binding.test.sh` is still the one plainly disproportionate suite.** TEST-18 replaced
  the global ceiling with per-suite proportionality rather than shrinking the file. Paydown
  direction is the corpus machinery (mutation appliers, fixture helpers, corpus drivers), never the
  verdict functions — those *are* the guard. **Now scheduled: v5.0 Phase 95 (TEST-20).**
- **All four v4.4 `REVIEW.md` files read `status: issues_found`** though every finding was fixed and
  committed. `--fix` does not reconcile the review file it acted on, so frontmatter alone misreports
  the milestone. gsd-core behaviour; monitor.
- **Documentation drift from Phase 87's CR-01** — the archived `87-01-PLAN.md` and the archived
  ROADMAP's Wave-1 line still describe the superseded pre-CR-01 badge mechanism. Recorded, not
  silently rewritten; the shipped code and test use the opposite polarity.
- **Nyquist traceability:** phases 79, 81, 82, 84, 85 and 87 have real automated coverage but no
  `VALIDATION.md`; 86 is a deliberate partial. Not worth a phase — revisit only if a future Nyquist
  audit demands it. All four v4.4 phases *do* have one.
- **gsd-core defect 2** (`milestone_name` read-path mis-binding) — reconfirmed on 1.13.0,
  deliberately **not filed upstream** (operator decision 2026-08-22). Standing monitor only.
  Defect 1's local `audit.cjs` patch is **retired** (fixed upstream in 1.12.0) and defect 3
  (`init.phase-op` on archived phases) is closed — the reapply-after-`/gsd-update` obligation for
  defect 1 is discharged. The 1.12.0 stale-hooks statusline false positive is also **retired**
  (fixed upstream in 1.13.0, #4092).
- **`SEED-001`** (dormant) — GCP identity history scrub, fires only if the repo leaves private.
  Excluded again at v5.0 scoping (2026-09-07); trigger has not fired.
  **`SEED-002`** (global `/matches` rework) — **no longer dormant.** Promoted ahead of its own
  trigger into v5.0 as UX-15, Phase 94 (2026-09-07 operator decision, since VIEW-07/08/09 change how
  matches are reached). Three recorded options stay open for `/gsd-discuss-phase 94`.

## Accumulated Context

### Carried Forward

- **The deploy gates now gate (v4.3).** `mvn --batch-mode verify` — what both CI workflows run —
  executes all seven `*IT.java` Testcontainers classes and fails the build when one fails, with
  `failIfNoTests=true` so a zero-IT run fails loudly instead of reporting a silent green. All seven
  green, zero quarantined. Proven cold on Railway CI/CD run
  [32923081416](https://github.com/jaimegag/futbold/actions/runs/32923081416): `test-backend` 108s
  against a 30s pre-phase baseline — a **+78s delta**, well under the +180s shared-container
  refactor bar, so that refactor is **not** justified today. `mvn -B test` stays the fast unit-only
  path (`*Test.java`, no Docker). See CLAUDE.md § Testing & Verification for the by-name IT state.

- **Bash suite posture (v4.3 close):** **12** suites on disk, every one invoked by the
  `test-scripts` job of both `ci-cloudrun.yml` and `ci-railway.yml`, every one executable, and every
  one self-checking its **runtime** assertion count against `scripts/__tests__/README.md` via
  `verify_own_assertion_count`. The central `[D-14]` re-run loop is deleted; the property is now
  composed per suite. Proven adversarially in 85-05, not just observed.

- **`scripts/__tests__/` proportionality is per-suite, not a shared ceiling (Phase 89, D-89-11).**
  CLAUDE.md calibration rule 3 carries no repository-wide number; `failsafe-binding.test.sh` is
  named there as the one plainly disproportionate suite (2,134 lines, re-derive with `wc -l` before
  trusting any figure), not brought under a threshold. **v5.0 Phase 95 (TEST-20) is the paydown
  attempt** — corpus machinery only, verdict functions untouched.

- **Deploy-path duplication is closed (v4.3, Phase 86).** `scripts/deploy-cloudrun.sh` now runs the
  same `ci-verify-backend-origin.sh` fail-closed gate CI runs, unconditionally, immediately before
  the frontend Docker build; `_parse_db_url` refuses `host`/`hostaddr`/`port`/`dbname`/`service`
  query parameters case-insensitively **before** either prod importer opens a connection; and
  `ci-wiring.test.sh`'s `[RUN-06]` block proves backend/frontend `--min-instances` cannot drift
  between `scripts/deploy-cloudrun.sh` and `ci-cloudrun.yml`. `BACKEND_URL` and `VITE_API_URL`
  deliberately keep their names.

- **Backend hygiene** (v4.2 BACK-02/BACK-03, reconfirmed at v4.3 scoping): zero
  `@MockBean`/`@SpyBean` in `backend/src` (guarded by `NoDeprecatedMockAnnotationsTest`);
  `Player.java` carries `@Builder.Default` on both `positions` and `active` (guarded by
  `PlayerBuilderDefaultsTest`).

- **Frontend test posture (v4.3 close):** 36 test files / 329 tests. Run the full suite with
  `--no-file-parallelism` — the default parallel run is flaky on this box. `npm run build`
  (`tsc -b && vite build`) is the deterministic type-check signal, green at 2,375 modules. The
  CLAUDE.md gate is mandatory for any plan touching `frontend/`:
  `cd frontend && npm run lint && npm run test && npm run build`. **All four v5.0 phases touch
  `frontend/` — the gate applies to every one.**

- **Backend runs always-warm** on Cloud Run (`min-instances=1`, Scenario D, v3.5); frontend stays
  scale-to-zero. Both platforms deploy **manually only** (`workflow_dispatch`), and both gate
  `deploy` on an identical `test-backend` / `test-frontend` / `test-scripts` job set.

- Migration scripts: `db-export-railway.sh` / `db-export-cloudsql.sh` (exporters);
  `db-import-cloudsql.sh` / `db-import-railway.sh` / `db-import-local.sh` (importers). Both prod
  importers source the single shared guard `scripts/lib/confirm-target.sh` (Phase 77, hardened
  Phase 78, query-string rejection added Phase 86).

- **14 Flyway migrations applied (V1–V14); next is V15.** No schema work in v4.3 or v4.4;
  **v5.0 Phase 92 (TOUR-06) is expected to add V15** — the `tournaments.active` flag.

- **Shared frontend components:** `BrandTable` (`components/ui/brand-table.tsx`) and `PageShell`
  (`components/layout/PageShell.tsx`) own the table treatment and page shell; all seven manager
  pages consume them. `ImportHistoryTable`/`ImportPreviewTable` consume the shared *constants*
  in place rather than swapping in `BrandTable`, which is `hidden md:block` and would remove them
  on phones (v4.3 UX-13, following the `LeagueStandingsTable` precedent).

- **Two rules v4.3 wrote into CLAUDE.md, both learned the expensive way:** the five
  **test/guard calibration rules** (guard accidents, never owner sabotage; one gap-closure round
  then named residuals; a guard may not outgrow what it guards; threat registers scale to the app;
  don't build a checker for the checker), and the **computed-`display`** rule — check computed
  `display`, not the tag, before bounding text on any element, and assert the **negative** in the
  test.

- **`useCanWrite()` and `TournamentDetailPage`'s read-only threading already exist** (v4.0/v4.2).
  `useCanWrite()` returns true only for `role === 'MANAGER'` (fail-safe), and standings/matches/
  bracket already honour it. **v5.0 Phase 93 (VIEW-07/08) is a reachability fix, not new read-only
  UI** — the blockers are `ProtectedRoute` wrapping both routes and `/api/tournaments` not being
  token-reachable. The `/api/player/{token}/**` prefix is already `permitAll` + interceptor-guarded
  and already serves a tournaments list (Phase 50/v3.0), so there's an established pattern to
  extend.

## Session Continuity

Last session: 2026-09-15T01:48:34.678Z
Stopped at: Completed 95-03-PLAN.md — Phase 95 fully executed, D-13 discharged by real CI run
All three of Phase 94's plans (94-01, 94-02, 94-03) are executed and committed — the
season-scoped default, the Season+Tournament filter axes, and the D-17 filtered-to-zero
empty state are all shipped, tested, and green on the mandatory frontend gate. What
remains is the D-03 live-browser proof (long-text truncation, breakpoint stacking, filter
round-trip) against a staged `futbold_demo` — this executor's context had no
`mcp__claude-in-chrome__*` tool access, so that proof is deferred to a browser-capable
follow-up session. See `94-03-SUMMARY.md` § "Next Phase Readiness" for the exact resume
steps, login, and teardown command. UX-15 stays NOT complete in REQUIREMENTS.md and Phase
94 stays NOT complete in ROADMAP.md until that proof runs.
Resume file: None

## Operator Next Steps

- **Complete Phase 94's deferred D-03 live-browser proof.** A staged `futbold_demo`
  (6 tournaments, 4 seasons + 1 null-season, 13 matches), the backend (`:8080`, one-shot
  `SPRING_DATASOURCE_URL`), and the frontend dev server (`:5173`, one-shot `VITE_API_URL`)
  are left RUNNING for this. Drive the `<human-check>` in `94-03-PLAN.md` Task 3, then drop
  `futbold_demo` and mark UX-15 complete. See `94-03-SUMMARY.md` § "Next Phase Readiness"
  for exact steps.
- Still outstanding from v5.0's earlier phases: UX-14's live-browser proof at 360px/390px.

### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 260906-eey | F-2 (90-SECURITY.md) investigated and **dissolved** — mutation proof showed the matrix NaN risk is unreachable (`pct > 0` implies `maxPct > 0`) and the cited `not.toContain('NaN')` assertion cannot fail for style values in jsdom; the regression is already pinned by Test A. No code change; SECURITY.md F-2 amended (after Phase 90 secure-phase) | 2026-09-06 | `c45c070` | [260906-eey-pin-matrix-nan-safety](./milestones/quick/260906-eey-SUMMARY.md) |
| 260823-d7k | Archived-phase link rot — repoint 11 dead refs after the v4.2 archive, add CI-gating `doc-links.test.sh` + milestone-close rule; de-race `assert_contains` (SIGPIPE/pipefail false FAILs) and guard it (after Phase 83, post-v4.2-close) | 2026-08-23 | `30854ae`..`eb15dd4` | [260823-d7k-archived-phase-link-rot](./milestones/quick/260823-d7k-SUMMARY.md) |
| 260809-0rz | Cloud Run runbook region literals — replace 8 hardcoded `us-central1` command-block literals with `${REGION}`/`${SQL_INSTANCE_CONN}`, fix C-1 single-quoting defect (after Phase 79) | 2026-08-08 | `ab86716` | [260809-0rz-runbook-region-literals](./milestones/quick/260809-0rz-SUMMARY.md) |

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
| Phase 88 P01 | 25min | 2 tasks | 2 files |
| Phase 88 P02 | ~20min | 3 tasks | 6 files |
| Phase 89 P01 | 27min | 3 tasks | 2 files |
| Phase 89 P02 | 35min | 2 tasks | 2 files |
| Phase 89 P03 | ~33min | 3 tasks | 5 files |
| Phase 90 P01 | 40min | 2 tasks | 2 files |
| Phase 90 P02 | 15min | 2 tasks | 3 files |
| Phase 90 P03 | 50min | 3 tasks | 2 files |
| Phase 90 P04 | 35min | 3 tasks | 2 files |
| Phase 90 P05 | 30min | 3 tasks | 9 files |
| Phase 90 P06 | ~35min | 3 tasks | 2 files |
| Phase 90 P07 | ~40min | 3 tasks | 4 files |
| Phase 91 P01 | 20min | 2 tasks | 3 files |
| Phase 91 P02 | 25min | 3 tasks | 11 files |
| Phase 92 P01 | ~50min | 3 tasks | 14 files |
| Phase 92 P02 | 30 min | 3 tasks | 4 files |
| Phase 92 P03 | ~20min | 2 tasks | 2 files |
| Phase 93 P01 | ~45min | 3 tasks | 11 files |
| Phase 93 P02 | ~35min | 3 tasks | 10 files |
| Phase 93 P03 | ~30min | 3 tasks | 6 files |
| Phase 94 P01 | ~40m | 2 tasks | 7 files |
| Phase 94-matches-view-rework P02 | ~15 min | 2 tasks | 4 files |
| Phase 94 P03 | ~35min (Tasks 1-2) + ~15min (Task 3 staging) | 3 tasks | 2 files |
| Phase 95 P01 | 55min | 3 tasks | 1 files |
| Phase 95 P02 | 95min | 3 tasks | 3 files |
| Phase 95 P03 | 25min | 3 tasks | 0 files |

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
- [Phase 88]: Kept the mikefarah-identity grep byte-unchanged, replaced only the version-substring operand with a capability probe over three constructs (xml-to-json attribute parse, recursive map-node select, yq -e exit-code semantics) per D-88-01/D-88-02
- [Phase 88]: Accepted a +16-line total-repo exceedance of CLAUDE.md's 6,027-line ceiling (now 6,043, under the D-88-09 +18 budget) with no funding deletion from any guard suite; R-88-01 (probe's own load-bearingness against a lying parser) recorded as an open named residual per operator decline
- [Phase 88]: 88-02: swept all six doc surfaces (CLAUDE.md, README.md, both CI workflows, STATE.md, pending todo) that 88-01's capability-probe widening falsified; reworded (not retired) the WR-10 residual clause as R-88-01, and removed CLAUDE.md limitation item 4 and the STATE.md gap entry outright rather than leaving rewritten stubs
- [Phase 89]: 89-01: expected_offenders() measured (never predicted) the 48-id-to-offender mapping in a mktemp sandbox; 48 ids -> 26 distinct rule signatures, matching the origin todo exactly and reconciling its 17-ids/3-rules sub-claim as the three largest clusters, not a disagreement
- [Phase 89]: Phase 89 Plan 02: retired 22 duplicate-signature BYPASS_CORPUS ids (48->26), operator-approved 'as measured' with no amendments. — D-89-06's mechanical predicate over Plan 01's measured mapping; zero rule-signature coverage lost (mechanically proven).
- [Phase 89]: Phase 89 Plan 03: rewrote CLAUDE.md calibration rule 3 as per-suite proportionality with no number, naming failsafe-binding.test.sh by name (2,134 lines) with reason and paydown direction; removed both operator-approved exceedance narratives outright; reconciled STATE/MILESTONES/PROJECT.md against the retired global ceiling and NR-87-01's actual (already-closed) status; closed TEST-19 via requirements mark-complete with nuance in a footnote.
- [Phase 90]: D-07 executed: AggregateStatsTable adopts BrandTable in full (not in-place restyle), deleting the hand-rolled sortable header block
- [Phase 90]: 90-02: TopPerformersTable rewritten as a stat-card row (44px tabular-nums figure per category); ties stacked as individual avatar rows replacing the join(', ') defect; rendered empty state added; BRAND_ACCENT_TEXT_CLASS/BRAND_ACCENT_ACTIVE_CLASS added to brand-table.tsx as the maroon accent's non-table-header home.
- [Phase 90]: PositionBreakdownTable: PITCH typed Record<Position, readonly [number,number]> is the sole drift guard for the 14-code vocabulary; the per-row denominator (Math.max over pctByPos) is byte-preserved from production, confirmed via a scratch-copy fixed-100 edit that made Test B go red (0.4 vs 0.7), then restored.
- [Phase 90]: Phase 90: 90-04 task-1 checkpoint answered A (capture against fabricated futbold_demo seed); live browser capture deferred to phase-end UAT — this executor's context has no mcp__claude-in-chrome__* tool access, demo backend+frontend left running for the human-check — D-04/D-10 forbid substituting a scratch page or vitest assertion as phone-width proof; plan's own contingency text authorizes deferring the human-check rather than fabricating evidence
- [Phase 90]: 90-05: D-14 executed exactly as recorded — LWB/RWB retired in-place (preserving PlayerTradingCard's indexOf sort), LW/RW added as midfielders (green) with new attacking-third pitch coordinates; CR-01 closed as a rider on the same seed edit; no new seed-demo.test.sh assertion added per calibration rules 3/5
- [Phase 90]: 90-06: D-13 executed exactly as recorded (static COLUMN_RANK, presentPositions Set replacing minutes-derived sort); G-90-3b's GROUP_RGB imported via POSITION_GROUP (single mapping); G-90-3c narrowed to the muted-foreground class only; Test F asserts rgb-triple substrings, not an rgba( prefix, since jsdom normalizes alpha=1 to rgb(...).
- [Phase 90]: 90-07: WR-01/IN-01/IN-02/WR-02 closed (avatarColorClass single definition, single-read nullable cells, documented 4-cell mobile cap, keyboard-reachable mobile stat card via role/tabIndex/onKeyDown never a <button> tag)
- [Phase 90]: 90-07: Task 3's live-browser re-verification of G-90-3a/b/c/d could not be performed (no mcp__claude-in-chrome__* tool access in this executor context, confirmed by invoking the skill directly); demo environment reseeded and verified pointed at futbold_demo and left running; STAT-12/13/14 deliberately NOT marked Complete in REQUIREMENTS.md pending a human/browser-capable session completing the deferred human-check
- [Phase 91]: 91-01: Grouped 11 loose top-level .planning/ files into one 'stays live' table row per CONTEXT.md discretion; used angle-bracket vX.Y placeholder form for versioned archive paths (F-2); included .planning/milestone.lock in the loose-files bucket since it now exists on disk
- [Phase 91]: Human approved deletion of .planning/ui-reviews/ (21 files, 1.0 MB, untracked) verbatim as 'approve', no salvage location
- [Phase 91]: Fixed a mid-execution commit-splitting defect (gsd_run commit --files scoped to explicit paths, leaving git rm/mv-staged deletions uncommitted) via git commit --amend --no-edit, preserving DOC-16's one-commit requirement
- [Phase 92]: 92-01: Tournament.active field named per Player.active precedent (not isActive) to avoid Jackson boolean-bean accessor collision; TournamentService.activate uses saveAndFlush on the cleared row (Rule 1 fix) since Hibernate's default flush order does not guarantee the clear commits before the set against the V15 partial unique index
- [Phase 92]: D-09 diagnosis confirmed (not falsified): staged season absent from stat-sourced query, present in tournament-sourced query; proceeded to D-10 source swap — Live dev data before staging could not demonstrate the defect (both queries agreed) — staging one tournament with a real season and zero stat rows discriminated the two sources
- [Phase 92]: 92-03: defaultTournamentSelection seeds By Tournament from Tournament.isActive with today's tournaments[0] fallback; eslint-disable-next-line react-refresh/only-export-components scoped to the one export since the plan keeps the helper in StatsPage.tsx rather than a new file — D-06/D-07/D-08/D-12 followed exactly; seed-once guard and By Season rule byte-unchanged
- [Phase 92]: Phase 92 Plan 04: Tasks 1-2 complete (D-13/D-14/D-15 shipped in PlayerMatchBreakdownDialog.tsx, frontend gate green). Task 3 (D-16 live-browser proof at 360px/390px) explicitly deferred to the orchestrator's Chrome-capable session per this run's spawn instructions; UX-14 not yet marked complete pending that proof.
- [Phase 93]: 93-01: player-scoped tournaments list ships D-01..D-14 exactly as recorded; AppNav restored on TournamentPage's loading/error states (not just body) to avoid a D-11-introduced chrome regression
- [Phase 93]: 93-02: four token GETs mirrored under /api/player/{token}/tournaments/{id} (detail/standings/bracket/matches), detail and standings/bracket deliberately unscoped (D-08), matches read returns the tournament's full fixture list (D-09); TournamentDetailPage rebuilt dual-auth with self-rendered chrome at every state, fixing a chrome regression Plan 01's route move left behind
- [Phase 93]: [Phase 93]: 93-03: disableNavigation threaded as an explicit prop on MatchTable/CupBracketSection (never the write-capability hook), computed once at TournamentDetailPage as !isManager; whole-page cross-site vitest case un-stubs CupBracketSection to catch a missed thread between page and children
- [Phase 94]: 94-01: Gated the Season filter row on sortedRealSeasons.length>0 (not raw seasonOptions.length) so a lone — No season option never renders an inert filter control (D-09/E1-empty).
- [Phase 94-matches-view-rework]: Tournament filter axis added beside Season on /matches, ANDed together, options constrained to the season slice by construction (E3/empty), impossible selections pruned from the URL on season change (E3/partial). — Completes UX-15 success criterion 2 (find matches by season or tournament) inside /matches per D-15/D-16; also fixes the shared MultiSelectDropdown trigger truncation trap (min-w-0).
- [Phase 94]: [Phase 94]: 94-03: isFilteredEmpty fires only when filtersAvailable AND an active selection on either axis AND zero filteredMatches (D-17); Tournament axis cannot independently trigger it by 94-02's own D-16/E3-empty construction, so both reachable-zero tests exploit resolveSeasonSelection treating NO_SEASON_VALUE as unconditionally known — live-browser proof of UX-15 deferred (no Chrome tool access in this executor), staged futbold_demo/backend/frontend left running for a follow-up session per 90-04/90-07 precedent
- [Phase 95]: Phase 95 plan 01: proved the table-driven corpus collapse mechanism end-to-end on a 3-id thin slice (D-01/D-02/D-03/D-04); recovered task ordering after a prior pass applied task 3's edits before task 2's D-12/D-11 instruments
- [Phase 95]: Phase 95 plan 02: converted the remaining 39 corpus ids onto the table-driven record (16 after-line, 6 before-line, 7 replace-in-line, 3 delete-line, 10 bespoke — matching the final op vocabulary exactly), merged apply_bypass_mutation()/apply_healthy_mutation() into a single apply_corpus_mutation() dispatcher, and removed the `legacy` scaffold entirely; all three D-11 regions measurably smaller than baseline (454/181/126 vs 513/203/130), file total 2,136->2,051; D-12 byte-identical capture diff held across every task boundary; CLAUDE.md + README.md landed in the same commit as the final code change (D-14). 95-03-PLAN.md remains, requiring developer-authorized CI push to discharge D-13.
- [Phase 95]: Phase 95 plan 03: D-13 discharged by real CI run (workflow_dispatch 34917989419) against pushed commit 294102c — developer chose Route A (fix doc-links ALLOW_ABSENT, then push+dispatch), test-scripts and Failsafe-binding step both green (31 passed, 0 failed), deploy also ran as accepted consequence.

## Deferred Items — Acknowledged at Milestone Close

Items acknowledged and deferred at milestone close, most recent first. This records items
deferred *out of* a milestone; items pulled *into* one live in that milestone's archived
REQUIREMENTS.md under `.planning/milestones/`.

Acknowledgement suppresses an item from `audit-open` only while its observed state is unchanged;
edit the artifact and it resurfaces at the next scan and must be acknowledged again.

**v4.4 close (2026-09-07):** 0 items newly acknowledged — the close was `verified_closeout`. The 3
rows below still carrying suppression are the two v4.3 todos (both since resolved by Phases 89 and
91) and the two dormant seeds; only the gsd-core monitor todo and SEED-001 remain genuinely open —
**SEED-002 was promoted into v5.0 (Phase 94) at 2026-09-07 scoping and is no longer dormant.**

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| todos | 2026-08-31-archive-all-finished-artifacts-under-milestones.md | (presence-only) | 2026-08-31 | v4.3 |
| todos | 2026-08-31-failsafe-guard-outgrew-what-it-guards.md | (presence-only) | 2026-08-31 | v4.3 |
| seeds | SEED-002-global-matches-view-rework | promoted → v5.0 Phase 94 | 2026-08-31 | v4.3 |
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

### Blockers

- Phase 94: UX-15 D-03 live-browser proof outstanding — this executor's context had no mcp__claude-in-chrome__* tool access. Staged futbold_demo (backend :8080, frontend :5173) left running for a follow-up browser-capable session; see 94-03-SUMMARY.md § Next Phase Readiness for exact resume steps and teardown command.
