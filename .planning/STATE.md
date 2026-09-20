---
gsd_state_version: "1.0"
milestone: v5.1
milestone_name: Positions, Import Fixes & Mobile Polish
current_phase: 99
current_phase_name: Position Vocabulary Reorder
status: completed
stopped_at: "Phase 99 COMPLETE and closed. UAT 1/1 passed (the narrow-viewport truncation backstop, discharged with DevTools device emulation at 390px on Silas Orwin #6). 99-VERIFICATION.md canonicalized human_needed -> passed; 99-VALIDATION.md nyquist_compliant true (0 MISSING/0 PARTIAL, so the nyquist auditor was correctly SKIPPED per validate-phase step 3, not omitted); 99-SECURITY.md threats_open 0 (12/12 closed, ASVS L1 short-circuit); 99-UI-REVIEW.md 23/24 with 0 blocking findings. ROADMAP [x] and POS-08 Complete were verified BY HAND, not trusted from phase.complete's own report. Phase-99 todo moved to completed/. The backend is RESTORED to the real futbold dev DB (pid 84611, zero SPRING_DATASOURCE_URL) — the futbold_demo binding is gone, do not re-apply it, and never run scripts/seed-demo.sh (D-99-10 truncates to 14 codes and destroys the LCM/RCM rows). Phase 99 was the LAST phase of v5.1 (is_last_phase true, next_phase null): the next command is /gsd-complete-milestone, NOT a phase command — there is no Phase 100 directory, CONTEXT.md or UI-SPEC.md. /gsd-audit-milestone HAS ALREADY RUN — do NOT re-run it (2026-09-20, commit c9c51a46, report at .planning/v5.1-MILESTONE-AUDIT.md). Verdict tech_debt: 8/8 requirements satisfied, 4/4 phases passed, 8/8 integration paths wired, 4/4 E2E flows, ZERO blockers — nothing blocks completing the milestone. Its findings have since been ACTIONED (2026-09-19, commits 199dcca7 / 6014e10e / 6084b002 / and the audit-correction commit): the PII traceability gap is recorded at .planning/todos/completed/2026-09-16-anonymize-csv-cleanup-dirty-fixture-pii.md; phase 97 now has 97-VALIDATION.md (nyquist_compliant true) and 97-SECURITY.md (threats_open 0); WINDOWS id 3 (squad-removal cache) was genuinely FIXED in useMatchMutations.ts with a new pinning test, full frontend gate 457/457 + lint + build green; WINDOWS id 1 was WAIVED by operator decision because it has no live target (its grep exists in no script/workflow/guard, and the D-08 check it guarded was deleted in D-89-19). The broken-windows ledger is now CLEAR: open_count 0, waived_count 1, fixed_count 2. Three non-blocking items remain, all recorded in the audit: phase 98's stale inline comment, phase 98's missing UAT file, and verification freshness. IMPORTANT — ALL FOUR phases (96/97/98/99) now report verification.status STALE. This is a digest artifact, NOT a regression: every phase's covered_files includes .planning/REQUIREMENTS.md, which every phase close edits, so closing any phase invalidates every earlier phase's covered_digest and phase 99's close invalidated its own. Phase 97 proves it — its three source files last changed 2026-09-17, its verification ran 2026-09-18. Fix ONLY by regenerating the artifact (/gsd-verify-work per phase), NEVER by hand-editing a digest or status field; or accept it as a known state at close. Two things to fix at close: ROADMAP line 40 still reads 'Phases 96-98' for v5.1 and should read 96-99, and phase.complete wrote completed_phases: 8 against total_phases: 4 (hand-corrected to 4 here — re-check it after any state.record-session call). KEEP THIS VALUE ON ONE LINE: state.record-session overwrites only the first line and orphans any continuation."
last_updated: "2026-09-20T02:16:48.454Z"
last_activity: 2026-09-19
last_activity_desc: Phase 99 complete + v5.1 milestone audit run (tech_debt, 0 blockers) — ready for /gsd-complete-milestone
state_head: ce336770fb9b82d578225bf4d6faf4848aca544c
progress:
  total_phases: 4
  completed_phases: 4
  total_plans: 11
  completed_plans: 11
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-09-15 at v5.1 milestone start)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v5.1 complete (Phases 96–99) — ready for `/gsd-complete-milestone`

---

## Current Position

Phase: 99 — **COMPLETE and closed** (2026-09-19)
Plan: 4 of 4 complete
Status: v5.1 fully executed — all four phases (96–99) complete. **The next command is
`/gsd-complete-milestone`**, NOT a phase command: `phase.complete` returned `is_last_phase: true`
and `next_phase: null`, and there is no Phase 100 directory, `100-CONTEXT.md` or `100-UI-SPEC.md`
(checked with `find`, per the zsh multi-pattern-glob lesson).
`/gsd-execute-phase 99` is **DONE — do not re-run it**, nor `/gsd-ui-phase 99` or
`/gsd-plan-phase 99`.

- **99-01** tracer: canonical order into both vocabulary sources + both drift guards, D-96-07
  supersession recorded. **99-02**: `columnRank()` derived from `POSITIONS`, `COLUMN_RANK` map
  deleted, Test E re-fixtured on the three flip pairs. **99-03**: `PlayerResponse.positions`
  `Set`→ordered `List`, sorted before mapping, order-sensitive IT (`mvn -B verify` green, all
  seven Testcontainers ITs). **99-04**: real-browser verification, no source changes.
- **Gates:** backend 76/76; frontend lint + 456/456 + build; regression gate green; three
  `execute:wave:post` gates `block: false`; code review `99-REVIEW.md` **clean 0/0/0** (`c81db1ac`);
  verifier `99-VERIFICATION.md` now **`status: passed`, 4/4 ROADMAP criteria verified** (canonicalized
  from `human_needed` once UAT discharged the one held-out item).
- **UAT 1/1 PASSED.** The narrow-viewport truncation backstop was discharged with DevTools device
  emulation at 390px on `/roster`, player **Silas Orwin (#6)** (8 preferred positions spanning all
  three flipped regions): badges wrap onto multiple lines, none clipped mid-text. That was the sole
  item holding the phase at `human_needed`.
- **Closure verified BY HAND, not trusted from tooling** — ROADMAP `[x]` at line 73
  ("completed 2026-09-19"), Progress table row `4/4 | Complete | 2026-09-19`, and POS-08 `Complete`
  were each re-grepped after `phase.complete`, which CLAUDE.md documents as claiming success whether
  or not it wrote anything.
- **Post-UAT hooks all green:** `99-VALIDATION.md` `nyquist_compliant: true` (0 MISSING / 0 PARTIAL,
  so the nyquist auditor was correctly SKIPPED per validate-phase §3 — skipped over an empty gap set,
  not omitted); `99-SECURITY.md` `threats_open: 0` (12/12 closed — 9 mitigate re-verified at HEAD
  rather than cited from the executor, 2 accepted risks logged, ASVS L1 short-circuit);
  `99-UI-REVIEW.md` **23/24, 0 blocking findings**. Re-ran at HEAD `84cd09a8`: backend 76/76,
  frontend lint + 456/456 + build.
- **Backend RESTORED to the real `futbold` dev DB.** Now pid 84611 — Flyway logged
  `jdbc:postgresql://localhost:5432/futbold` and its env carries **zero** `SPRING_DATASOURCE_URL`
  entries. The `futbold_demo`-bound pid 71760 is gone. Do not re-apply that override, and never run
  `scripts/seed-demo.sh` — D-99-10: it truncates to 14 codes and would destroy the hand-seeded
  `LCM`/`RCM` rows (verified still present: 4 rows across 16 distinct codes).
- **Phase-99 todo CLOSED** (`2026-09-16-position-vocabulary-canonical-order-reorder.md` → 
  `todos/completed/`). One todo remains pending by design:
  `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (`resolves_phase: null`,
  deliberately unmapped, monitor-only).
- **Two things to fix at milestone close:** ROADMAP line 40 still reads `Phases 96–98` for v5.1 and
  should read `96–99`; and `phase.complete` wrote `completed_phases: 8` against `total_phases: 4`,
  hand-corrected back to `4` here — the same corruption logged below, now on its fourth occurrence.

(The frontmatter `status:` field is written unconditionally by `phase.complete` at every close and
is not a routing signal — CLAUDE.md documents this, and it has misfired three times here.)

**Planning passed every gate with zero iterations of the revision loop.** `gsd-plan-checker`
returned `## VERIFICATION PASSED` — no blockers, warnings, or advisories. Decision coverage
**10/10** (D-99-01..D-99-10), post-planning gap analysis **11/11**, POS-08 declared and delivered in
all four plans. Both deterministic probes read clean: `verify-command-paths` 21 commands / 0
non-`none` severities, and `verify-failure-directions` 21/21 commands carrying a `<fails_when>`
statement (0 missing). The spec-less probe fallback applied (no plain `99-SPEC.md`): all three
`unresolved` edge-probe rows are surfaced as flagged assumptions in 99-01 rather than dropped, and
the UI-SPEC's 4 resolved considerations are lifted into 99-04 — 3 explicit truths plus the
truncation item as a correctly shaped flat-scalar `{statement, verification: backstop}` marker, so
it abstains to `human_needed` if left unwired. Waves: 99-01 → (99-02 ‖ 99-03) → 99-04.
**Execution prerequisites:** 99-03 needs Docker (`mvn -B verify` — it adds a `PlayerControllerIT`
assertion); 99-04 needs local Postgres plus the manager login, and `scripts/seed-demo.sh` must NOT
be run at any point (D-99-10).

**The UI-SPEC is checker-verified 7/7 with zero FLAGs, no revision iterations used.** The checker
resolved all nine Order Contract `file:line` citations against live source rather than trusting them.
Its `## UI Considerations` section was regenerated from the shipped ui-consideration probe, replacing
a hand-written "none applicable" claim the probe contradicted: **40 applicable rows across five
surfaces — 3 resolved explicit, 1 backstop, 36 dismissed with per-category reasons, 0 unresolved.**
Two element kinds were corrected against the heuristic classifier (stats chips are
`interactive-control`, matrix headers are `static-content`). The three explicit truths and the one
backstop lift into the plan's `must_haves` per `plan-phase.md`'s `## UI Considerations` rule, so the
planner must carry them — the backstop abstains to `human_needed` if left unwired.

**STATE.md progress was corrupted AGAIN by `state.record-session` during this ui-phase session and
hand-corrected.** It wrote `completed_phases: 7` (copying `completed_plans`, incoherent against
`total_phases: 4`) and `percent: 100`, which would have misreported v5.1 as shipped. Restored to
`completed_phases: 3` / `percent: 75` — phases 96, 97, 98 complete, 99 open. It also left
`last_activity_desc` stale (that field is absent from its own `updated` list), separately corrected.
ROADMAP checkboxes remain authoritative; `percent` is phase-based by this project's convention.

Phase 98 closed 2026-09-19: 3/3 plans, 3/3 requirements, verifier 18/18 must-haves, ROADMAP
checkbox `[x]` confirmed by grep, and CARD-20's origin todo moved to `todos/completed/`. Full
frontend gate green (456 tests across 43 files, `lint && test && build`) and backend `mvn -B test`
green (76 tests, incl. phases 96/97 suites). (Note for future sessions: STATE.md's `progress` block
was corrupted THREE times during that single run — by `state.begin-phase`, by the sequential
executor's own STATE write, and by `phase.complete`, which left `completed_phases: 7` against
`total_phases: 4` while reporting `preservation_warnings: progress`. All three were hand-corrected;
`percent` is phase-based by this project's convention and ROADMAP checkboxes remain authoritative.)

- **CARD-20 — Complete.** Session-gated `GET /api/players/{playerId}/view/tournaments` mirrors the
  token route through the same `findByPlayerId` call, so both auth modes resolve one identical
  player-scoped list. Full backend `mvn -B verify` green including all seven Testcontainers ITs.
  `98-03` additionally closed WR-01 (squad-save now invalidates the manager tournaments cache key
  per affected player) and WR-02 (pinned-shape + cache-isolation drift guard).
- **ROST-10 — Complete.** Verified at 900px: header right edge 861px vs rightmost action button
  861px (delta 0px), with the aligning element a `div.text-right` *inside* the `th`, not the bare
  header cell. The roster table is `hidden md:block`, so nothing renders at 360/390px — ROADMAP
  success criterion 3 was amended from "On a phone" to "At >=768px", reason recorded inline.
- **STAT-17 — Complete (gap closed by 98-03).** The container-relative rewrite from 98-02 achieved
  its relative goal but regressed the absolute one: at 390px the pitch card collapsed to its
  structural 142px minimum and the smallest label floored at 5.11px, below the pre-phase 7px bar.
  `98-03` raised the phone pitch dot base 12→17cqw (span 15→10, max held at 27cqw unchanged,
  value-print threshold re-derived 19.6→22.1cqw) and deleted the dead unreachable label floor
  WR-03 identified. Real-browser re-verification (reproduced at the 142px structural minimum via
  Chrome's 500px window clamp, not a literal 390px viewport) measured the smallest label — `RCM`,
  the 4-minute one-substitute-appearance case — at **7.23px**, within 0.01px of the 7.238px the
  plan predicted; all 52 checked dots showed 0 covered label centres; 1280px desktop rendering
  confirmed byte-unchanged (D-98-08). `LCM`/`RCM` all render, labelled, none dropped: 7.58 / 7.23 /
  7.55 / 7.39px. Full detail: `98-03-SUMMARY.md`.

Last activity: 2026-09-19 — Phase 99 complete

## v5.1 Roadmap Structure

4 phases (96–99), continuing numbering from v5.0's Phase 95. `config.json` sets
`granularity: "coarse"` (2–4 phases). No research pass ran for this milestone. Phase 99 was added
mid-milestone out of Phase 96's UAT, not at initial scoping — see REQUIREMENTS.md scope notes.

| Phase | Requirements | Note |
|-------|--------------|------|
| 96 — Position Vocabulary & Import Translation | POS-07, IMPT-13 | `LCM`/`RCM` added as advanced midfielders beside CAM, across both vocabulary sources (`Position.java`, `types/player.ts`), both drift guards, `POSITION_GROUP`, `PITCH` coordinates, and `COLUMN_RANK`; SubTime `LF`/`RF` import rows translate to `LCM`/`RCM`, `LM`/`RM` unchanged. Likely Flyway **V16**, following the V14 `LW`/`RW` precedent. **Open decision, not yet resolved:** whether to backfill existing production `LF`/`RF` rows in `player_match_position_minutes` or translate only new imports going forward — settle in `/gsd-discuss-phase 96` (see REQUIREMENTS.md scope notes). |
| 97 — CSV Import — OUT-only Substitution | IMPT-14 | Independent of Phase 96 — no shared vocabulary, coordinate, or file overlap. A `Sub:` line with only an outgoing player (e.g. `Archie OUT`) imports as a player-off event instead of failing with `missing ' IN '`; minutes already come from the CSV stats rows, so this is event-model + timeline rendering only, not minute accounting. |
| 98 — Player Card & Mobile Polish | CARD-20, STAT-17, ROST-10 | Sequenced after Phase 96 — STAT-17 verifies the pitch diagram Phase 96 adds `LCM`/`RCM` dots to. CARD-20 closes `.planning/todos/pending/2026-09-14-tradingcard-tournament-filter-auth-divergence.md` (option 2, converge both auth modes on played-in tournaments). STAT-17 and ROST-10 are layout fixes requiring real-browser verification at 360px/390px — jsdom cannot observe layout. |
| 99 — Position Vocabulary Reorder | POS-08 | Added mid-milestone from Phase 96's UAT, not at initial scoping. One pitch-faithful order — `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST` — applied to BOTH `POSITIONS`/`Position.java` and `COLUMN_RANK`, which are separate maps today. Order verified against live `PITCH` coordinates (y descending, then x ascending, back line as one band), so it is derivable from geometry rather than preference. Also changes three surfaces Phase 96 asserts it did not touch: `PlayerTradingCard`'s `indexOf` sort, `PlayerStatsTable`'s chips, and player-view badge order via enum ordinal — all need real-browser checks. Amends or supersedes D-96-07. |

Phase 97 has no ordering dependency on Phase 96 or 98; Phase 98 depends on Phase 96 for STAT-17
only; Phase 99 depends on Phase 96 for the 16-code vocabulary it reorders. Full detail (goals,
success criteria): `.planning/ROADMAP.md` → Phase Details.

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

Last session: 2026-09-20T00:43:32.271Z
Stopped at: Phase 99 complete — all phases complete
Resume file: None

## Operator Next Steps

- **Phases 96 and 97 are both complete** (ROADMAP checkboxes verified `[x]` by grep, per CLAUDE.md
  § "Phase completion is NOT automatic"). The stale bullet that used to sit here — claiming Phase 96
  was not yet marked complete and telling the operator to run `/gsd-verify-work` for it — was wrong
  by two phases and has been removed.
- **Phase 98 is COMPLETE and closed (2026-09-19).** 3/3 plans, 3/3 requirements (CARD-20, STAT-17,
  ROST-10) `Complete`, verifier 18/18 must-haves, ROADMAP checkbox `[x]` confirmed by grep, and
  CARD-20's origin todo moved to `todos/completed/`. Both `<human-check>` real-browser proofs are
  discharged: ROST-10 at 900px (0px delta), and STAT-17 re-measured after the `98-03` gap round —
  smallest label `RCM` at **7.23px** at the 142px structural minimum (plan predicted 7.238px), 0 of
  52 dots with an occluded label centre, 1280px desktop byte-unchanged (D-98-08). Gates: frontend
  456 tests / 43 files, backend `mvn -B test` 76 tests, code review 0 critical / 1 warning / 1 info.
- **Next: `/gsd-execute-phase 99`.** Both `/gsd-ui-phase 99` and `/gsd-plan-phase 99` are
  **DONE — do not re-run either.** Phase 99 is DISCUSSED, UI-SPECCED *and* PLANNED: `99-CONTEXT.md`
  + `99-DISCUSSION-LOG.md` (`90194ae4`, ten decisions D-99-01..D-99-10), `99-UI-SPEC.md`
  (`c696a196`, checker-verified 7/7), `99-PATTERNS.md`, and four `99-0N-PLAN.md` files are all
  committed (`ee526510`). Planning passed every gate first time — `gsd-plan-checker` returned
  VERIFICATION PASSED with zero blockers/warnings/advisories, decision coverage 10/10, gap analysis
  11/11, both verify-command probes clean (21 commands, 0 non-`none` severities, 21/21 with a stated
  failing direction). The only phase artifact still missing is `99-*-SUMMARY.md`. Ignore the
  frontmatter `status: planning` — `phase.complete` writes it unconditionally at every close and it
  is not a routing signal.
- **Two execution prerequisites, both easy to miss.** 99-03 requires **Docker** because it adds a
  `PlayerControllerIT` assertion and must run `mvn -B verify`, not `mvn -B test`. 99-04 requires
  local Postgres plus the manager login, and **`scripts/seed-demo.sh` must NOT be run at any point
  during this phase** — CLAUDE.md recommends it elsewhere for screenshot work, but D-99-10 records
  that it `TRUNCATE`s and its SQL covers only 14 codes, which would destroy the hand-seeded
  `LCM`/`RCM` rows every real-browser check in 99-04 depends on. Point the backend at `futbold_demo`
  with a one-shot `SPRING_DATASOURCE_URL` prefix, never an `export`.
- **Phase 99 discussion widened the phase beyond POS-08's wording — the planner must expect backend
  work.** POS-08 names five surfaces; the discussion found a sixth. `/roster`'s Preferred Positions
  badges render in **HashSet order** (`PlayerService.toResponse()` → `Collectors.toSet()`) while
  `PlayerViewService` sorts by enum ordinal, so the same player's badges disagree across the two
  surfaces today and a pure reorder would not fix it. D-99-04 changes
  `PlayerDto.PlayerResponse.positions` from `Set<String>` to a sorted `List<String>`. Two other
  decisions to carry in: `COLUMN_RANK` is **derived** from `POSITIONS` rather than re-ranked
  (D-99-06), and the D-13 matrix-order test is blind to this permutation — all four of its fixtures
  rank identically under both orders — so it must be re-fixtured (D-99-07). Verification runs
  against `futbold_demo` **without re-running `seed-demo.sh`**, which would destroy the `LCM`/`RCM`
  rows the check depends on (D-99-10).
- **Phase 98 residuals (advisory, NOT gaps — `98-03` was the one permitted gap-closure round, per
  CLAUDE.md calibration rule 2):** squad-removal cache staleness — a player *removed* from a squad
  is absent from the saved array, so their By Tournament list is not invalidated and may list a
  stale tournament until the 60s `staleTime` expires; the token-side `viewTournaments(token)` key
  carries the same inherited gap and is keyed by a token the mutation does not have. Recorded in
  `98-03-SUMMARY.md` and `WINDOWS.md` id 3 (open), deliberately not chased on proportionality
  grounds. Code-review IN-01 (test comments documenting the retired 12/15/19.6 sizing constants
  instead of the live 17/10/22.1) WAS fixed, on operator approval, in commit `7660f5df`.
- **Phase 97 residuals (advisory, NOT gaps — no second closure round, per CLAUDE.md calibration
  rule 2, WR-01 having been the one permitted round):** IN-01 (`SubEvent.playerIn` nullable, no doc
  comment) and IN-02 (Subs-loop duplicated `j++`) deliberately left open; `hasResidualSubMarker`
  rejects an all-caps *multi-word* outgoing name (`MARTIN Smith`) as a documented fail-loud
  tradeoff, while a single all-caps surname is unaffected; no test covers the empty-candidate path
  (`Sub:  OUT`), which is doubly guarded in code with no reachable failing input found; and
  `97-01-SUMMARY.md` cites `CsvParserTest` 23/23 while HEAD is 26/26 — accurate at its own commit,
  which predates `a9298e35`. No SUMMARY was edited to hide that drift.
- **`mvn -B verify` (the seven Testcontainers ITs) was deliberately NOT re-run** after the WR-01
  fix: no IT was added or modified, and the change is confined to a pure parser with no Spring
  context. CI's `test-backend` job runs the full `verify` on push and gates both deploys, so the IT
  leg is still enforced there.
- Resolved 2026-09-16: the fixture-scope decision 96-CONTEXT.md's D-96-09 SCOPE NOTE left open was
  put to the developer at 96-02-PLAN.md's Task 2 checkpoint — **Option A** ("Refresh, and add a
  requirement line") was selected. `test-game.csv` was refreshed and `TEST-21` was added to
  REQUIREMENTS.md, mapped to Phase 96, and marked Complete. See 96-02-SUMMARY.md.
  Both real SubTime exports (`local/Home-Ironbound-09132026_2.csv` 9v9,
  `local/GreenAsphalt.csv` 7v7) remain uncommitted, gitignored anonymization sources.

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
| Phase 96 P01 | 9min | 2 tasks | 9 files |
| Phase 96 P02 | ~28min | 3 tasks | 4 files |
| Phase 97 P01 | ~65min (Task 2 active ~25min) | 2 tasks | 6 files |
| Phase 97 P02 | ~12min | 2 tasks | 2 files |
| Phase 98 P01 | 20min | 3 tasks | 7 files |
| Phase 98 P02 | 8min | 2 tasks | 4 files |
| Phase 98 P03 | 40min | 2 tasks | 5 files |
| Phase 99 P01 | ~15min | 2 tasks | 5 files |
| Phase 99 P02 | ~15min | 2 tasks | 2 files |
| Phase 99 P03 | ~15min | 2 tasks | 3 files |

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
- [Phase 96]: Phase 96 Plan 01: D-96-01 through D-96-08 implemented exactly as locked - 16-code vocabulary (LCM/RCM flank CAM), POSITION_CODE_TRANSLATION two-entry map at the matchNames DTO-build loop, CsvParser.java and the write site untouched
- [Phase 96]: Phase 96 Plan 01: gsd-tools check tdd-red-evidence is Node-TAP-specific and cannot classify Maven Surefire output; Task 2's RED phase was verified manually against the full mvn test log instead (3/5 tests failed on real assertion mismatches, documented in the SUMMARY's TDD Gate Compliance section)
- [Phase 96]: Phase 96 Plan 02 Task 2 checkpoint: developer selected Option A ("Refresh, and add a requirement line") for the test-game.csv fixture refresh 96-CONTEXT.md's D-96-09 SCOPE NOTE left open - TEST-21 added to REQUIREMENTS.md mapped to Phase 96 and marked Complete alongside IMPT-13.
- [Phase 97]: [Phase 97]: 97-01 Task 2: pinned both sides of the D-97-07 grammar boundary in CsvParserTest.java (repointed missingInSeparatorThrowsIllegalArgument, added outOnlySubstitutionParsesWithNullPlayerIn and inOnlySubstitutionStillThrowsIllegalArgument); full backend/frontend gates green including all seven Testcontainers ITs; developer-resolved tracer checkpoint deferred UC-3/UC-4/D-97-04 real-browser proof to end-of-phase UAT (logged in WINDOWS.md)
- [Phase 97]: Phase 97 Plan 02: D-97-05/D-97-06 implemented exactly as locked — deleted the hasPlayerOn branch in MatchEventTable.validate() so a SUBSTITUTION row requires only a player-off (matching MatchService.java:216-221), and added placeholder="None" to the On: select mirroring the Assist select's existing pattern
- [Phase 98]: Phase 98 Plan 01: Task 1 (tracer) pulled forward Task 2's test-file inversion into its own commit (78830081), since Task 1's own full-frontend-suite verify gate could not pass with the 3 tests the manager-arm change broke; Task 2's acceptance criteria were independently re-verified against the resulting state with no separate commit needed.
- [Phase 98]: Phase 98 Plan 01: D-98-01/D-98-02 implemented exactly as locked — new GET /api/players/{playerId}/view/tournaments delegates to tournamentService.findByPlayerId with zero new service/repository code, proven identical to the token route via a direct id-list-equality IT.
- [Phase 98]: Phase 98 Plan 02: D-98-06/D-98-08 implemented exactly as locked — viewport matchMedia gate (never container width) for phone-only cqw pitch dot sizing, separate numeric variables per branch to avoid string/number coercion; D-98-10/D-98-11/D-98-12 implemented exactly as locked — only columns.tsx's header property changed to a right-aligning render function, PlayerRowActions/SortableHeader/MatchTable/TournamentTable all provably untouched
- [Phase 98]: Phase 98 real-browser verification + code review (orchestrator session, 2026-09-19): ROST-10 CLOSED — verified at 900px (header and rightmost action button both end at 861px, delta 0px; aligning element is a `div.text-right` inside the `th`, not the bare cell), and ROADMAP criterion 3 amended from "On a phone" to ">=768px" because the roster table is `hidden md:block` and renders nothing at 360/390px, so the criterion as written was unsatisfiable. STAT-17 NOT closed — container-relative sizing works (dots hold 11.8–26.8% of pitch-card width at both 360px and 390px vs the ~14% collapse it fixed, and 1280px is provably unchanged so D-98-08 holds), but at 390px the two-column grid yields a 144px card whose smallest label floors at 5.11px, down from 7px pre-phase: an absolute-legibility regression at a width the requirement names. Root cause is WR-03 — `Math.max(3.4, dotSizeCqw * 0.3)` is dead code since `dotSizeCqw` is bounded to [12,27]. WR-01 independently confirmed (not taken on the reviewer's word): `viewTournamentsManager` appears in exactly 2 places repo-wide and in 0 of 45 `invalidateQueries` call sites, `useUpdateSquad` invalidates only `matches.squad(matchId)`, global `staleTime` is 60s, and the key it replaced (`tournaments.all`) had 5 invalidations — so squad changes leave the By Tournament list stale. Operator decisions: open a gap plan for STAT-17; fold WR-01/WR-02/WR-03 into that same plan; keep CARD-20 Complete because its requirement text (correct list contents, both auth modes, pinned by a test) is met and WR-01 is staleness, not a wrong list. The `LCM`/`RCM` clause of criterion 2 remains unverified — neither the dev DB (7 codes, 0 rows) nor `seed-demo.sh` carries those codes, so rows were seeded into a throwaway `futbold_demo` with a separate stack on :8081/:5174, pending an operator login. The real `futbold` database was never written to (re-confirmed: 0 LCM/RCM rows).
- [Phase 98]: Phase 98: 98-03 STAT-17 gap closure — phone pitch dot base raised 12->17cqw (span 15->10, max held at 27cqw), value-print threshold re-derived 19.6->22.1cqw; smallest label 5.11px->7.23px measured in a real browser at the 142px structural pitch-card minimum (reproduced via Chrome's 500px window-width clamp, not a literal 390px render). Dead unreachable label floor (WR-03) deleted. — The minimum label is now dot base times label ratio with no separate floor constant, pinned by a unit test that fails if the base is tuned back down. jsdom cannot observe layout; the real-browser check is the only proof.
- [Phase 98]: Phase 98: 98-03 WR-01/WR-02 — useUpdateSquad now invalidates queryKeys.players.viewTournamentsManager(playerId) for every player in a saved squad (never a broad player-view prefix), closing the CARD-20 cache-staleness finding; queryKeys.test.ts gained a pinned-shape + cache-isolation guard for viewTournamentsManager. — Squad-removal and the token-side viewTournaments(token) key keep the same theoretical staleness gap; recorded as named residuals in WINDOWS.md (id 3) rather than fixed, per this project's proportionality rule.
- [Phase 99]: 99-01: Applied D-99-01 canonical pitch order to POSITIONS and Position enum identically; both drift guards' EXPECTED lists kept byte-for-byte identical.
- [Phase 99]: 99-01: Recorded D-96-07 supersession in 96-CONTEXT.md as an append-only pointer (D-99-09), leaving original decision text intact per project documentation-drift norm.
- [Phase 99]: D-99-06 applied: columnRank() derives from POSITIONS.indexOf() instead of a hand-maintained COLUMN_RANK map, so the matrix and picker cannot disagree by construction — ROADMAP criterion 2; accepted cost is losing the Record<Position,number> compile-time exhaustiveness prompt PITCH still has
- [Phase 99]: D-99-07 applied: Test E re-fixtured on the three codes that actually flip (CDM/LM, RM/LCM, ST/RW), proven RED against the pre-phase order via a transient revert-and-restore — the prior four fixtures ranked identically under both orders and proved nothing about the reorder
- [Phase 99]: Task 2's TDD RED evidence captured manually (transient mutation + revert) rather than via gsd_run check tdd-red-evidence, since that verb's TAP/Node-test parser cannot classify Maven Surefire/Failsafe output — Tooling-format gap, not a shortcut; mirrors 99-02's precedent for a JS-side fail-first proof in the same phase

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

None. (The Phase 94 UX-15 live-browser-proof blocker was resolved before the v5.0 close — UX-15 is `Complete` in `.planning/milestones/v5.0-REQUIREMENTS.md` and the milestone audit passed; line removed 2026-09-15.)
