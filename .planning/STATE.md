---
gsd_state_version: 1.0
milestone: v4.1
milestone_name: Design Consistency, Match Events UX & Guard Extraction
status: milestone_complete
stopped_at: Milestone complete (Phase 77 was final phase)
last_updated: 2026-08-02T23:37:42.125Z
last_activity: 2026-08-02
progress:
  total_phases: 3
  completed_phases: 3
  total_plans: 13
  completed_plans: 13
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-27 after v4.1 roadmap creation)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Milestone complete

---

## Current Position

Phase: 77
Plan: Not started
Status: Milestone complete
Last activity: 2026-08-02

Progress: [██████████] 100%

## Research Provenance

**v4.1 ran without its own research pass.** `.planning/research/` still holds v4.0's research
verbatim (`SUMMARY.md` header reads "Futbold v4.0 — Product Redesign", researched 2026-07-18);
the v4.1 roadmap was written directly on 2026-07-27. There is therefore **no
`v4.1-RESEARCH-SUMMARY.md`**, and its absence is deliberate — creating one would have filed a
v4.0 document under a v4.1 label. `v4.0-RESEARCH-SUMMARY.md` was refreshed 2026-08-02 to pick up
the `/players` → `/roster` correction (`99c24ba`) that had landed in the live copy after the
original archive was taken.

Next milestone: run research before writing the roadmap, or record here that it was skipped.

## Deferred Items

**Resolved this milestone (in progress, not deferred):** the confirm-target guard extraction
(`.planning/todos/pending/2026-07-26-extract-confirm-target-guard-shared-helper.md`) is now
**Phase 77** — TEST-04 closes the `db-import-cloudsql.sh` coverage gap first, then OPS-10
extracts `scripts/lib/confirm-target.sh`, proven behavior-identical by OPS-11 (67/0 unmodified),
documented by OPS-12. Move the todo to `.planning/todos/completed/` once Phase 77 ships.

**Still out of scope for v4.1 (tracked in PROJECT.md → Requirements → Future/Out of Scope):**

- Stats/import table restyling (`AggregateStatsTable`, `TopPerformersTable`,
  `PositionBreakdownTable`, `ImportHistoryTable`, `ImportPreviewTable`) — TBL-F1/TBL-F2.

- Match events entry-flow redesign (per-event dialog) — explicitly ruled out; the bulk-replace
  edit grid keeps working as-is.

- `seed-demo.sh`'s `guard_url()` query-string rejection in the importer guard — a behavior
  *change*, deliberately excluded from the byte-identical Phase 77 refactor (OPS-F1).

- Parameterized/enforced CI `--min-instances` mechanism (backend hardcoded `min-instances=1`).
- Global `/matches` view rework (removal considered and declined in v3.5).

---

## Accumulated Context

(Full decision log and requirement history in PROJECT.md and MILESTONES.md. Cleared at milestone close.)

### Roadmap Shape (v4.1)

- **Phase 75 — Table Design Rollout** (TBL-01–05): sketch-gated (mirrors the v4.0 Phase 71/72
  pattern — sketch as gated plan 75-01 inside the phase, not a separate phase). Applies the
  roster's maroon-header table treatment to `/matches`, `/tournaments`, and the tournament detail
  tables (`LeagueStandingsTable` + in-tournament matches list), plus mobile card-stacks. The
  sketch must resolve whether `MatchTable`'s W/L/D row tinting survives or gives way to neutral
  rows — the approved roster sketch rejected tinting, but `/matches` has a scanning need the
  roster never had. Independent of Phase 76/77.

- **Phase 76 — Match Events Timeline** (MATCH-07–11): sketch-gated (same pattern — plan 76-01).
  Read-first chronological timeline (minute rail, per-type icons, inline assist) with an
  "Edit events" toggle that swaps in the existing edit grid, unchanged. Closes a real data gap —
  today's read-only viewer table drops assists/subs-off/own-goal detail. Independent of
  Phase 75/77.

- **Phase 77 — DB Import Guard Extraction** (TEST-04, OPS-10–12): ordered per the source todo —
  TEST-04 (DB-free pre-proxy guard test for `db-import-cloudsql.sh`, mirroring
  `seed-demo.test.sh`) lands before OPS-10 (extraction to `scripts/lib/confirm-target.sh`).
  OPS-11 requires the existing 67-assertion `db-migration.integration.test.sh` to pass
  **unmodified**. OPS-12 updates `docs/DB-MIGRATION.md`. Independent of Phase 75/76 — no shared
  files with either UI track.

All three phases can be planned/executed in parallel (`config.json` `parallelization: true`,
`branching_strategy: none` — sequential-on-main like v4.0, no worktrees).

### Phase 75 Plan 02 (complete)

- `frontend/src/components/layout/PageShell.tsx` and `frontend/src/components/ui/brand-table.tsx`
  are the single shared definitions of the manager-page shell and maroon-header table treatment
  (D-01/D-03), exporting `PAGE_TITLE_CLASS` / `BRAND_TABLE_HEADER_CLASS` for later plans
  (`LeagueStandingsTable` in 75-04, `TournamentDetailPage`'s own heading in 75-05) to reuse the
  exact values without adopting the components (D-11).

- `/roster` (RosterPage + PlayerTable) is refactored onto both with byte-identical rendered
  output — `PlayerTable.test.tsx` passed unmodified (D-02).

- `/stats`, `/cards`, `/import` render on the shared shell (background + maroon title) only; all
  five deferred tables and `CardsPage.test.tsx` are untouched (D-04, verified via `git diff`).

- Frontend gate green: lint (0 errors), test (26 files / 191 tests), build (tsc + vite clean).

### Phase 75 Plan 03 (complete)

- `/matches` (`MatchTable.tsx`) restyled onto `BrandTable` with the approved D-12 Retuned Pass A
  row tints (`rgba(34,197,94,0.05)` / `rgba(239,68,68,0.05)` / `rgba(245,158,11,0.05)` for W/L/D);
  the W/L/D badge column keeps its existing solid colors unchanged.

- `MatchTable` gained `hideTournamentColumn`/`hideActions` column-visibility props (D-07),
  following the `canWrite` conditional-array-spread precedent — no auto-detection of a shared
  `tournamentName`. `hideActions` is applied as `canWrite && !hideActions` everywhere (table
  column, desktop actions cell, card action cluster) so it can only ever remove capability.

- `resultClass`/`resultBadgeClass` are now `export`ed from `MatchTable.tsx` as the single
  definition — 75-05 deletes the byte-identical duplicate still present in
  `TournamentDetailPage.tsx` and points at this one.

- `MatchTable` mobile card-stack added (D-13/D-14/D-18): opponent + score + W/L/D badge lead,
  date/H-A/conditional-Tournament tuck underneath, Status never renders, Delete reachable via
  the new `MatchRowActions` (`size="xs"`).

- `MatchesPage` renders through `PageShell` at `max-w-6xl` on all three branches (D-03/D-05).

- Frontend gate green: lint (0 errors), test (26 files / 196 tests, 17 in `MatchTable.test.tsx`),
  build (tsc + vite clean).

### Phase 75 Plan 04 (complete)

- `/tournaments` (`TournamentTable.tsx`) restyled onto `BrandTable`, no semantic row tint (D-12
  applies only to `MatchTable`/`LeagueStandingsTable`, not tournaments).

- `TournamentRowActions.tsx` created — Edit/Delete icon buttons (`sm`/`xs` size variants),
  mirroring `PlayerRowActions`' divider + destructive-red-last pattern (D-18), replacing the old
  text Edit/Delete buttons.

- `TournamentTable` mobile card-stack added in the sketch-approved **D-15 Candidate A** shape:
  name + Edit/Delete icons on the top row, format badge/season/start date underneath as muted
  metadata. The card name is the identical navigating `<button>` used by the desktop Name column.

- `TournamentPage` renders through `PageShell` at `max-w-5xl` on all three branches (D-03/D-05);
  the duplicate page-level empty-state paragraph was removed since `TournamentTable` already
  renders it in both its table and card-stack empty states.

- Frontend gate green: lint (0 errors), test (26 files / 200 tests, 7 in
  `TournamentTable.test.tsx`), build (tsc + vite clean).

- Scope fence confirmed: `TournamentDetailPage.tsx` and `LeagueStandingsTable.tsx` untouched
  (`git diff --quiet`), ready for 75-05.

### Phase 75 Plan 05 (complete)

- `TournamentDetailPage.tsx`'s hand-rolled matches `<table>` and its duplicate `resultClass`/
  `resultBadgeClass` are deleted; the page now mounts `<MatchTable hideTournamentColumn
  hideActions>` (D-06/D-07/D-08) — exactly one matches-table definition and one set of result
  colors exist in the app now.

- `LeagueStandingsTable.tsx` restyled in place (D-10/D-11): maroon `BRAND_TABLE_HEADER_CLASS`
  header + radius-clipped shell applied directly to the existing raw `<table>`; stays
  horizontally-scrolling on mobile (D-16, no card-stack). The `isOurTeam` row is
  `bg-muted/50 font-bold` — the sketch's approved **Tinted + Bold** combination (D-12); no
  left-marker, no badge chip. Inline-edit state machine and mutations untouched.

- `TournamentDetailPage` renders on `PageShell` at `max-w-5xl` across all three branches
  (D-03/D-05); the success branch keeps its own `<h1>` (title sits beside the format badge) but
  reuses the exported `PAGE_TITLE_CLASS`.

- The v3.5 UX-08 section-order regression net (`TournamentDetailPage.test.tsx`) passed with
  **zero deleted lines** across all three tasks (verified via `git diff -U0`); 6 new tests added.

- Frontend gate green: lint (0 errors), test (26 files / 206 tests, up from 200), build (tsc +
  vite clean). TBL-04 closed — this was Phase 75's last requirement.

- **All 5 plans of Phase 75 are now executed.** The ROADMAP.md phase checkbox is deliberately
  left `[ ]` (not `[x]`) pending UAT + security verification, per the established project
  convention (see `feedback_executor_premature_phase_complete.md` in memory) — do not flip it to
  complete until `/gsd-verify-work` and a secure-phase pass (`threats_open:0`) both succeed.

### Phase 76 Plan 02 (complete)

- `MatchEventTimeline.tsx` created — the single read rendering of a match's events for
  every viewer (manager + token viewer alike), exporting `MatchEventTimeline`,
  `sortEventsForTimeline`, `isOpponentGoal`. Implements D-01 (single column, no split),
  D-02 (earliest-first), D-03 (custom football SVG for GOAL + lucide for cards/
  substitution), D-04 (rounded-md shell, no maroon header), D-05 (one code path incl.
  zero events), D-09 (one-entry substitution, wrap not truncate), D-10 (assist as a
  muted sub-line), D-11 (24px/0.55 offset+dim for playerless own/opponent goals),
  D-12 (null-minute group under a divider).

- Reads via the exact `queryKeys.matches.events(matchId)` / `matchesApi.getEvents` pair
  `MatchEventTable` already uses — no new API function, query key, or endpoint.

- Not mounted anywhere yet — `MatchEventTable.tsx` and `MatchDetailPage.tsx` are
  byte-identical to before this plan; 76-03 does the `MatchDetailPage` wiring and the
  D-14 `MatchEventTable` read-only-branch deletion.

- Frontend gate green: lint (0 errors), test (30 files / 250 tests, up from 29/230),
  build (tsc + vite clean). 20 new tests in `MatchEventTimeline.test.tsx` cover D-02
  ordering, D-12 grouping, D-09/D-10 event detail, D-11 playerless labels, and D-05
  empty state.

### Phase 76 Plan 03 (complete)

- `MatchEventsSection.tsx` created — owns the timeline/grid mode toggle: D-05 timeline
  default (incl. zero events), D-06 mutually exclusive rendering (single ternary, never
  both), D-07 dirty-grid discard-or-stay `window.confirm` guard, D-08 canWrite-gated text
  button swapping "Edit events" / "Back to timeline". `canWrite` taken as a prop, not
  `useCanWrite()` internally.

- `MatchEventTable.tsx`'s read-only viewer branch deleted at the verified range
  (lines 214-255, confirmed before cutting) per D-14 — `MatchEventTimeline` is now the
  ONLY read rendering of match events in the app. `MatchEventTable` retains `canWrite` as
  defence in depth (returns `null` when false) and gained an optional `onDirtyChange`
  prop reporting `isDirty` to the new wrapper. Save/validate/bulk-replace/PlayerSelect
  paths byte-identical.

- `MatchDetailPage.tsx` mounts `MatchEventsSection` in place of `MatchEventTable`; its
  test harness stub repointed to `./MatchEventsSection`, with one new test proving the
  section renders for a read-only token viewer (MATCH-08 groundwork). Player Stats
  section untouched.

- Frontend gate green: lint (0 errors), test (31 files / 259 tests, up from 30/250),
  build (tsc + vite clean). MATCH-08 and MATCH-09 requirements closed.

### Phase 76 Plan 04 (complete)

- `MatchEventTable.tsx`'s editable fields (Type, Player, Minute, conditional field, Remove)
  extracted to five single-definition components (`EventTypeSelect`, `EventPlayerField`,
  `EventMinuteInput`, `EventConditionalField`, `RemoveEventButton`, plus a `fullWidth` prop
  on `PlayerSelect`) rendered by both the desktop table and a new below-`md` card stack — the
  two layouts share one control implementation apiece, so they cannot drift apart (D-14).

- Desktop `<table>` wrapped `hidden md:block overflow-x-auto`; no `min-width` added anywhere.
  The pre-existing squeeze defect (`overflow-x-auto` with no `min-width`) is resolved by the
  new below-`md` card stack (`data-testid="event-cards"`) entirely replacing the table below
  `md`, per D-13/MATCH-10.

- Below-`md` card stack: one `bg-white rounded-md border p-3` card per event with labeled
  full-width Type/Player/Minute/conditional/Remove controls and the per-row validation
  message. Same "No events recorded yet." empty-state copy as the desktop branch.

- Action row (Add event / Save events / mutation error) made `sticky bottom-0 z-10` below
  `md` with a solid background and top border, resetting to today's static row via `md:`
  variants — no duplicated buttons (D-15). First bottom-anchored sticky bar in the codebase;
  Phase 33's z-index ladder (nav 20, control bars 10, Radix overlays 50) read first per the
  plan's mandatory pre-read.

- `MatchEventTable.test.tsx` created (component had no test file before this plan) — 11 tests
  covering the `canWrite=false` guard, card-stack structure and count, per-type conditional
  field branching (GOAL/SUBSTITUTION/YELLOW_CARD), desktop/card event-count agreement, the
  action row's disabled-before-edit state, the unchanged substitution validation message, and
  `onDirtyChange` firing `true` after an edit.

- Frontend gate green: lint (0 errors), test (32 files / 270 tests, up from 31/259), build
  (tsc + vite clean). MATCH-10 closed — Phase 76's last requirement.

- **All 4 plans of Phase 76 are now executed.** The ROADMAP.md phase checkbox is deliberately
  left `[ ]` (not `[x]`) pending UAT + security verification, per the established project
  convention (see `feedback_executor_premature_phase_complete.md` in memory) — the
  `roadmap.update-plan-progress` SDK call flipped it to `[x]` automatically and this was
  manually reverted. Do not flip it to complete until `/gsd-verify-work` and a secure-phase
  pass (`threats_open:0`) both succeed.

### Phase 77 Plan 01 (complete)

- `scripts/__tests__/confirm-target.test.sh` created (374 lines, 51 assertions, 0 failures) —
  closes TEST-04, the `db-import-cloudsql.sh` DB-free coverage gap. Golden matrix for both
  seds (`sanitize_db_url` 9 cases, `derive_target_db` 10 cases, incl. 3 KNOWN LIMITATION
  degenerate-URL shapes that leak userinfo or hijack the derived name — frozen verbatim, not
  fixed) plus a 7-case typed-name comparison, all asserted against local mirrors of today's
  inline seds while `scripts/lib/confirm-target.sh` still does not exist (D-08 wave boundary).
  `db-import-cloudsql.sh`'s four pre-proxy rejection branches (unset/empty
  `CLOUDSQL_DATABASE_URL`, missing positional arg, nonexistent SQL file) covered DB-free
  against the real, unmodified script with no stubbed `cloud-sql-proxy`/`psql` on `PATH`.

- **Deviation (Rule 1):** the plan's EOF-stdin typed-name case assumed `set -euo pipefail`
  would abort the mirror function early on a failed `read`. Verified empirically that bash does
  NOT honor `errexit` for commands inside a command substitution whose result is checked by a
  following `&&`/`||` (the exact shape `RUN_OUT="$(...)" && RUN_RC=0 || RUN_RC=$?` uses) — the
  failing `read` is silently absorbed, `typed_db` stays empty, and the ordinary mismatch/abort
  path fires, identical output to the empty-line case. The assertion was written to match this
  genuine, verified behavior rather than the plan's incorrect assumption.

- The 67-assertion `db-migration.integration.test.sh` baseline was genuinely re-run (Docker was
  available on this machine, contrary to the phase brief's stated assumption) — 67 passed, 0
  failed, no SKIPPED banner. Confirms the regression net is green before Phase 77's later
  plans touch either importer.

- `scripts/lib/` confirmed absent (`[[ ! -e scripts/lib/confirm-target.sh ]]`); all three
  read-only subjects (both importers + `db-migration.integration.test.sh`) confirmed
  byte-identical to pre-plan state via `git diff --quiet`.

### Phase 77 Plan 02 (complete)

- `scripts/lib/confirm-target.sh` created (64 lines) — closes OPS-10, the single definition
  of the prod-import type-to-confirm guard. Exports `sanitize_db_url`, `derive_target_db`
  (pure, no I/O) and `confirm_target_db` (interactive: derives, prompts, compares, `exit 1`
  from inside the lib on mismatch, no bypass env var). Not executable; no
  `set -euo pipefail` of its own (sourced, not executed — mirrors `_helpers.sh`'s convention).

- `scripts/db-import-railway.sh` and `scripts/db-import-cloudsql.sh` both source the library
  via `BASH_SOURCE`-relative resolution (D-12) and now call `sanitize_db_url` /
  `derive_target_db` / `confirm_target_db` in place of their former inline copies; neither
  retains a copy of either derivation sed or the typed-name comparison block.
  `confirm_target_db` is called as a bare statement in both (never inside `$( )`), closing
  the T-77-04 fail-open hazard the phase's threat model flagged as highest-severity.

- OPS-11 proven: `db-import-railway.sh`'s observable behavior is byte-identical — every
  printed string, prompt, and exit code unchanged — verified by
  `bash scripts/__tests__/db-migration.integration.test.sh` reporting **67 assertions, 0
  failures** (a real Docker run, no SKIPPED banner). `scripts/__tests__/confirm-target.test.sh`
  still passes 51/0, unmodified — re-pointing its mirror-based assertions at the new library
  is 77-03's job, per the D-08 wave boundary.

- `db-import-cloudsql.sh` lands the single sanctioned D-02 change: `Target DB:` now prints a
  derived, userinfo-stripped value (`sanitize_db_url "${CLOUDSQL_DATABASE_URL}"`) instead of
  the previous hardcoded `${SQL_DATABASE} @ 127.0.0.1`. The `cloud-sql-proxy` lifecycle
  (`PROXY_PID`/`trap`/`sleep 3`/`kill -0`) is untouched and still precedes the confirmation
  section (D-05 — verified via `git diff -U0` showing no hunk on those lines).

- **Deviation (Rule 1):** the plan's own task text asked for doc-comments quoting the
  importer-only strings verbatim (e.g. `!!! DESTRUCTIVE WARNING !!!`, the old hardcoded
  `Target DB:` line) while its acceptance criteria assert those same literals appear zero
  times via `grep`. Resolved by paraphrasing the doc-comments — same meaning, no literal
  match — rather than either skipping the required documentation or failing the plan's own
  gate.

### Phase 77 Plan 03 (complete)

- `scripts/__tests__/confirm-target.test.sh` re-pointed at the real `scripts/lib/confirm-target.sh`
  — the three `mirror_*` function definitions are deleted; the suite now sources the library
  directly (behind an `assert_file_exists` check). D-08 closed: the sorted list of all 30
  `assert_eq` expected literals is byte-identical between `git show HEAD:` (pre-re-point) and the
  working copy, extracted via a quote-pair parser (not a line-oriented grep, which would miss the
  single-line `RUN_RC` assertions in the typed-name section).

- The wave-1 `[PROV]` tolerant provenance block replaced with a `[D-09]` structural
  anti-re-inlining block: per importer, 2 positive assertions (sources the lib, calls
  `confirm_target_db "` as a bare statement) and 5 negative assertions (no inline copy of either
  sed literal, the read prompt, or the abort message; and no `$(confirm_target_db` fail-open call
  shape — T-77-04). Library-side: both sed literals and both guard messages present exactly once,
  plus a D-11 no-bypass-lever check (`NO_EXIT`/`SKIP_CONFIRM`/`_BYPASS` all absent). A new D-12
  fail-loudly block runs a lone copy of each importer from an empty `mktemp -d` — both exit 1,
  citing `confirm-target.sh`, neither reaching the `DESTRUCTIVE WARNING` banner.

- **Teeth verified empirically:** temporarily re-inlined the derive sed into
  `scripts/db-import-railway.sh` — suite dropped from 77/0 to 76 passed/1 failed on exactly the
  expected assertion; reverted immediately, `git diff --quiet scripts/db-import-railway.sh`
  confirmed clean.

- D-09's "fails the build" claim made real: both `.github/workflows/ci-cloudrun.yml` and
  `ci-railway.yml` now run `confirm-target.test.sh` in the `test-scripts` job, immediately before
  the existing `db-migration.integration.test.sh` step. The two `test-scripts` job blocks remain
  byte-identical (`diff` on extracted job YAML shows no output); both `deploy` jobs already
  `needs: [test-backend, test-frontend, test-scripts]`, so both deploys are now gated on the new
  suite automatically. `git diff -U0` on both workflow files shows exactly 2 added lines each, 0
  deletions.

- `scripts/__tests__/db-migration.integration.test.sh` confirmed unmodified (`git diff --quiet`)
  and still reports **67 assertions, 0 failures** against a real Docker run (no SKIPPED banner).

- 3 of 4 plans of Phase 77 are now executed. Plan 04 (docs/manual Cloud SQL verification, per
  the roadmap shape) remains before the phase can be closed out and verified.

### Phase 77 Plan 04 (complete)

- **D-13/D-14 closed:** the operator ran the real `db-import-cloudsql.sh` three times against a
  throwaway `futbold_import_test` database on the live `example-project-000000:us-central1:futbold-db` instance,
  through a real `cloud-sql-proxy` with ADC. Pass 1 (decline) → `Aborted.`, never reached the
  type-to-confirm prompt. Pass 2 (wrong name) → `Aborted: typed database name did not match
  target (futbold_import_test).`. Pass 3 (correct name) → `TRUNCATE` + reload completed, 2,157
  rows loaded across 12 tables. The throwaway database was dropped afterward.

- **Guard branch found nothing else exercises:** the very first (unscored) attempt hit
  `Error: no tables found in target database` because the freshly created throwaway had no
  schema — no automated suite reaches this branch since both always seed a schema first.

- **Real defect found by the manual run, fixed same session (Rule 1):** pass 3's completion line
  named the production database (`futbold`) instead of the actual target
  (`futbold_import_test`) — `db-import-cloudsql.sh:73` read the hardcoded `SQL_DATABASE`
  instead of the derived `TARGET_DB` already in scope. Fixed in `3bd686f`; `SQL_DATABASE`
  removed entirely. Re-verified: `confirm-target.test.sh` 77/0, `db-migration.integration.test.sh`
  67/0, both unmodified against a real Docker run.

- **D-15/D-16 closed:** `docs/DB-MIGRATION.md`'s §Test Coverage now carries the dated manual
  verification transcript (with the pre-fix output preserved verbatim, and the `3bd686f` fix
  documented directly beneath it) plus the D-16 "structurally identical" upgrade — reworded to
  avoid the literal word "coincidentally", which the plan's own acceptance grep forbids.

- **OPS-12 closed** — all four Phase 77 requirements (TEST-04, OPS-10, OPS-11, OPS-12) are now
  `[x]` in REQUIREMENTS.md. Source todo moved to `.planning/todos/completed/`; three follow-up
  todos filed (degenerate URL-derivation shapes, hardcoded Cloud SQL instance/database, orphaned
  bash test files not wired into CI).

- **All 4 plans of Phase 77 are now executed.** Per CLAUDE.md, the ROADMAP.md phase checkbox is
  deliberately left `[ ]` pending `/gsd-verify-work` (UAT) and a secure-phase pass
  (`threats_open: 0`) — `roadmap.update-plan-progress` flipped it to `[x]` automatically during
  this session's state update and was manually reverted, same as the Phase 76 precedent.

### Carried Forward

- **Backend runs always-warm** on Cloud Run (`min-instances=1`, Scenario D, v3.5);
  frontend stays scale-to-zero. Both platforms deploy **manually only**
  (`workflow_dispatch`), and both now gate `deploy` on `test-backend` / `test-frontend` /
  `test-scripts` (identical job graphs, closed in v4.0 post-audit cleanup).

- Migration scripts: `scripts/db-export-railway.sh` / `scripts/db-export-cloudsql.sh`
  (exporters); `scripts/db-import-cloudsql.sh` / `scripts/db-import-railway.sh` /
  `scripts/db-import-local.sh` (importers). Both prod importers now source the single shared
  guard `scripts/lib/confirm-target.sh` (Phase 77 Plan 02) instead of duplicating it.

- 13 Flyway migrations applied (V1–V13); next is V14. **No schema work in v4.1.**

- Frontend test gate (CLAUDE.md, mandatory): any plan touching `frontend/` must run
  `cd frontend && npm run lint && npm run test && npm run build` as part of verification —
  applies to Phase 75 and Phase 76.

---

## Session Continuity

Last session: 2026-08-02T22:20:43.748Z
Stopped at: Completed 77-04-PLAN.md
Resume file: None

## Operator Next Steps

- Phase 75 is already verified (UAT 8/8, `threats_open: 0`, UI audit 18/24) and marked
  complete in ROADMAP.md.

- Phase 76 is already verified (UAT 12/12, `threats_open: 0`, UI audit 21/24 with all 3
  findings fixed) and marked complete in ROADMAP.md. (Superseded a stale note here that still
  said Phase 76 needed `/gsd-verify-work` — that ran and passed since this note was last
  written.)

- **Pre-existing REQUIREMENTS.md bookkeeping gap, not introduced by any Phase 77 plan:** MATCH-07
  is still `[ ]`/"Pending" in REQUIREMENTS.md even though 76-02-SUMMARY.md's frontmatter claims
  `requirements-completed: [MATCH-07, MATCH-08, MATCH-10]` — it looks like 76-02 never ran
  `requirements mark-complete` for it. Flag it for `/gsd-verify-work` (or a manual
  `requirements mark-complete MATCH-07` once someone confirms it's genuinely done) to correct.

- **All 4 plans of Phase 77 are now executed** (TEST-04, OPS-10, OPS-11, OPS-12 all `[x]` in
  REQUIREMENTS.md). Plan 04 closed OPS-12: `docs/DB-MIGRATION.md`'s D-15 transcript now records
  the real three-pass Cloud SQL run against `futbold_import_test` (2,157 rows across 12 tables
  loaded on pass 3), and a genuine defect the run surfaced — `db-import-cloudsql.sh`'s
  `Import complete:` line naming the production database instead of the actual target — was
  found and fixed in `3bd686f`. Per CLAUDE.md, the ROADMAP.md Phase 77 checkbox is deliberately
  left `[ ]` pending `/gsd-verify-work` (UAT) and a secure-phase pass (`threats_open: 0`); the
  `roadmap.update-plan-progress` SDK call flipped it to `[x]` automatically during this session's
  state update and was manually reverted, matching the same pattern already documented for
  Phase 76. Run `/gsd-verify-work` for Phase 77 next, then a secure-phase pass, before marking it
  complete in ROADMAP.md.
