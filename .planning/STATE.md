---
gsd_state_version: 1.0
milestone: v4.0
milestone_name: Product Redesign — Roster, Positions & Match View
status: completed
stopped_at: Phase 74 CLOSED — all gates green. Milestone v4.0 is 100% complete (5/5 phases, 18/18 plans); ready for `/gsd-complete-milestone`.
last_updated: "2026-07-26T20:15:20.698Z"
last_activity: 2026-07-26
progress:
  total_phases: 5
  completed_phases: 5
  total_plans: 18
  completed_plans: 18
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-26 after Phase 74)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v4.0 feature-complete — run `/gsd-complete-milestone` to archive

---

## Current Position

Phase: 74
Plan: Not started
Status: Milestone complete
Last activity: 2026-07-26

## Deferred Items

The v3.6 carried-forward item (DB-migration ephemeral-Postgres integration test) is **CLOSED** — delivered as Phase 74 / TEST-02 + TEST-03, and its originating todo moved to `.planning/todos/completed/`.

**Filed during Phase 74 UAT — CLOSED 2026-07-26 during the v4.0 debt cleanup:**

- ~~**Gate the Cloud Run deploy on backend + frontend tests.**~~ **DONE** (`bec1898`). `test-backend` and `test-frontend` copied verbatim from `ci-railway.yml` into `ci-cloudrun.yml`; `deploy.needs` is now `[test-backend, test-frontend, test-scripts]` in both. The two workflows have identical job graphs; the `test-scripts` body stays byte-identical (diff-verified). `workflow_dispatch`-only trigger, `environment: production`, `id-token: write`, and `--port=80` all untouched. Verified by the 12 `[D-08]` assertions plus a green 67/0 suite run. Todo moved to `completed/`.

**Still open (needs a future milestone):**

- **Extract `scripts/lib/confirm-target.sh`.** The type-to-confirm guard is duplicated across `db-import-railway.sh` and `db-import-cloudsql.sh`. Deliberately declined in Phase 74 (D-13) — testing the guard *as it ships* was that phase's whole point.
  **Not a routine refactor:** the Phase 74 suite covers `db-import-railway.sh` but **not** `db-import-cloudsql.sh` (D-02 — the proxy leg can't run in CI), so an extraction edits one tested script and one untested one, and the untested one talks to production Cloud SQL. Close that asymmetry first (a DB-free pre-proxy guard test, mirroring `seed-demo.test.sh`) or explicitly accept it. Fully specified in `.planning/todos/pending/2026-07-26-extract-confirm-target-guard-shared-helper.md`.

Future requirements tracked but out of scope so far (carried in PROJECT.md → Requirements
→ Active/Out of Scope, and REQUIREMENTS is recreated fresh next milestone):

- Parameterized / enforced CI `--min-instances` mechanism (backend is hardcoded `min-instances=1`).
- Global `/matches` view rework (removal considered and declined in v3.5).

---

## Accumulated Context

(Full decision log and requirement history in PROJECT.md and MILESTONES.md. Cleared at milestone close.)

### Roadmap Shape (v4.0)

- **Phase 70 — Position Model** (POS-01–06): V13 migration adds `tournaments.squad_size` (backfill 7); LWB/RWB added to vocabulary; vocabulary centralized with a drift guard; preferred-vs-actual position derivation + display on roster + player detail.
- **Phase 71 — Roster Redesign** (ROST-07–09): sketch-first `/players` redesign; stays table-first, distinct from `/cards`; preserves sort/dimming/avatar-color conventions; surfaces Phase 70's position info.
- **Phase 72 — Match-View Redesign** (MATCH-04–06): new `MatchScoreboard` component (centered score, side-by-side names); status relocated not removed; Squad/Events/Stats untouched; mobile-responsive.
- **Phase 73 — README Screenshot Refresh** (DOC-10–12): all screenshots recaptured post-redesign with fully synthetic data (fixes a real PII leak); anonymous card in newest design. Hard-depends on Phases 71 & 72.
- **Phase 74 — DB-Migration Ephemeral-Postgres Test** (TEST-02, TEST-03): independent track, no dependency on 70–73; bash tests against ephemeral `postgres:16` on a distinct port, wired into CI.

### Carried Forward

- **Backend runs always-warm** on Cloud Run (`min-instances=1`, Scenario D, v3.5);
  frontend stays scale-to-zero. Both platforms now deploy **manually only**
  (`workflow_dispatch`) — Cloud Run always was, and v3.6 Phase 66 made Railway manual too.

- Migration scripts (post-Phase-67): `scripts/db-export-railway.sh` /
  `scripts/db-export-cloudsql.sh` (exporters); `scripts/db-import-cloudsql.sh` /
  `scripts/db-import-railway.sh` / `scripts/db-import-local.sh` (importers). Both prod
  importers share a type-to-confirm guard; the local importer is plain y/N.

- 13 Flyway migrations applied (V1–V13) — V13 (`tournaments.squad_size`, backfilled to 7) landed in Phase 70 Plan 01; **next is V14**.

---

## Session Continuity

Last session: 2026-07-26T20:15:00Z
Stopped at: Phase 74 CLOSED — all gates green. Milestone v4.0 is 100% complete (5/5 phases, 18/18 plans); ready for `/gsd-complete-milestone`.
Resume file: None

## Operator Next Steps

- Plan 70-01 (backend Position vocabulary + tournament squad_size) is complete and verified (`mvn -B test` green, 61/61 tests including Testcontainers ITs).
- Plan 70-02 (frontend position vocabulary centralization + drift guard) is complete and verified (`npm run lint && npm run test && npm run build` green, 149/149 tests). POS-06 is now fully closed across all four vocabulary sources (backend `Position.java` + frontend `types/player.ts`/`PlayerForm`/`PositionBadge.POSITION_GROUP`).
- Plan 70-04 (actual on-pitch role derivation + roster "Actual Role" column, POS-03/POS-04) is complete and verified (`npm run lint && npm run test && npm run build` green, 156/156 tests). Reused the existing `statsApi.getPositionBreakdown()` endpoint — no new backend route.
- Plan 70-03 (tournament form Squad Size selector, POS-01, wave 2, depends on 70-01) is complete and verified (`npm run lint && npm run test && npm run build` green, 156/156 tests). POS-01 is now fully closed end-to-end (backend validation from 70-01 + frontend Select from 70-03).
- Plan 70-05 (preferred positions on the player detail Stats tab, POS-05, wave 2, depends on 70-02) is complete and verified (`mvn -B test` green, 53/53 unit tests + 13/13 targeted Testcontainers ITs; `npm run lint && npm run test && npm run build` green, 156/156 tests). POS-05 is now fully closed. `PositionBars.tsx`, `PositionBreakdownTable.tsx`, and `PlayerTradingCard` confirmed untouched (D-10).
- Phase 70 (Position Model) is now fully implemented across all 5 plans (POS-01–06). Ready for `/gsd-verify-work` before the phase checkbox in ROADMAP.md is flipped to complete.
- Plan 71-01 (sketch gate) is complete — `APPROVED-SKETCH.md` recorded as the binding design contract for 71-02/71-03.
- Plan 71-02 (RosterPage header shell + PlayerTable container restyle) is complete and verified (`npm run lint && npm run test && npm run build` green, 156/156 tests). Maroon inverted onto the table header only (not an active-row tint, per APPROVED-SKETCH.md's refinement of D-01); mobile `md:hidden` scaffolding added as a placeholder for 71-03.
- Plan 71-03 (roster cell-level redesign: id-seeded platinum-ringed avatars, icon-button row actions with destructive Delete, restyled position columns, completed mobile Compact A card-stack) is complete and verified (`npm run lint && npm run test && npm run build` green, 156/156 tests). ROST-07/08/09 now fully closed. Phase 71 (roster-redesign) is fully implemented across all 3 plans.
- **Phase 71 CLOSED 2026-07-25** (gates all green since 2026-07-22) — verified 5/5; UAT complete (6/8 core passed + 2 issues fixed: uniform action-icon hover + "Actions" header, restored table rounded corners via `overflow-hidden`); secured (`threats_open:0`); nyquist-compliant. Only the ROADMAP top-level checkbox + PROJECT.md Validated entry were outstanding — now applied. STATE position left at Phase 73 (no regression).
- Plan 72-01 (scoreboard sketch-first gate) is complete — `APPROVED-SKETCH.md` recorded as the binding design contract for 72-02.
- Plan 72-02 (MatchScoreboard component + MatchDetailPage integration) is complete and verified (`npm run lint && npm run test && npm run build` green, 178/178 tests). MATCH-04/05/06 now fully closed: centered scoreboard with orientation flip replaces the old Result section, a read-only status pill is visible to all viewers, the manager status Select is reduced to Scheduled/Completed with graceful legacy-CANCELLED rendering, and SquadPicker/PlayerStatsTable/Squad/Events/Stats no-regress reads confirmed. Phase 72 (match-view-redesign) is fully implemented across both plans.
- **Phase 72 CLOSED 2026-07-25** — verified 10/10 must-haves; UAT complete (8/8 core passed + 4 change-requests fixed & re-verified: full team names/no-truncate, compact badge spacing, inward name alignment, removed redundant `vs {opponent}` heading); secured (8 threats, `threats_open:0`); nyquist-compliant (added `MatchDetailPage.test.tsx` — status-pill relocation, reduced Select/legacy CANCELLED, `matchStatus` passthrough; MATCH-06 mobile-responsive is manual-only). ROADMAP checkbox flipped, STATE advanced to Phase 73.
- Plan 74-02 (Test Coverage documentation, wave 1, independent of 74-01/03/04) is complete: `docs/DB-MIGRATION.md` gained a `## Test Coverage` section (D-02's honest gap — Railway export/import + local import directly machine-verified; Cloud SQL pair covered only indirectly via the identical TRUNCATE/type-to-confirm/psql-f body; `cloud-sql-proxy` lifecycle manually verified only), and `CLAUDE.md`'s Testing & Verification section gained the `bash scripts/__tests__/db-migration.integration.test.sh` command with its Docker/psql/pg_dump prerequisites, SKIPPED-locally/hard-fail-in-CI semantics, and `test-scripts` CI job name. Docs-only — zero script files touched. (Note: TEST-02 itself is intentionally left Pending in REQUIREMENTS.md until the full integration test exists and exercises the scripts end-to-end in 74-04 — see the `fix(74): revert premature TEST-02 completion` commit.)
- Plan 74-03 (ephemeral-postgres harness, wave 2, depends on 74-01) is complete and verified end-to-end: `scripts/__tests__/db-migration.integration.test.sh` stands up a throwaway `postgres:16` container on fixed port 55432 with a private docker network and EXIT/INT/TERM trap, Flyway-migrates two independently-named databases (`futbold_migr_source`/`futbold_migr_target`) via the `flyway/flyway` image over container-name DNS, stamps both with an ephemeral marker, loads the Plan 74-01 fixture, and reports `Results: 13 passed, 0 failed`. Fixed a bug in the `assert_ephemeral_target` guard's network-address check (Docker NATs port-forwarded connections, so the containerized Postgres server sees the connecting socket on its own bridge-network subnet, never 127.0.0.1) by additionally accepting that per-run-random subnet — verified via a disposable scratch copy that the guard still hard-aborts against the unmarked `postgres` maintenance database. Both pre-existing bash tests remain green; all `scripts/db-*.sh` files and `backend/pom.xml` remain byte-for-byte unmodified. TEST-02 remains Pending — plan 74-04 wires the real destructive export/import scenario onto this harness and closes it.
- **Plan 74-04 (the actual Phase 74 deliverable) is complete and verified end-to-end:** `scripts/__tests__/db-migration.integration.test.sh` now drives the real, unmodified `db-export-railway.sh`, `db-import-railway.sh`, and `db-import-local.sh` through the full export→import scenario, proving all four D-03 assertion classes — data fidelity (7 row counts + 10 exact field values + sequence carry-over), idempotency (identical `state_signature` after re-running the same import twice), guard-abort-before-TRUNCATE (wrong typed name and declined `[y/N]` both exit non-zero **and** leave surviving row data unchanged — `players.name` id=1 still `Ada Fixture`, `players` still 3 rows), and cross-database portability (dump loads cleanly into the differently-named target). Every confirmation prompt is fed via piped stdin, including a `/dev/null`-stdin proof that the suite can never hang on a non-TTY runner (SC-2). Final result: `Results: 53 passed, 0 failed`, exit 0. Both pre-existing bash tests remain green; `git diff --stat` is empty for all five `scripts/db-*.sh` files; no container/network/dump-file residue. **TEST-02 is now closed** in REQUIREMENTS.md (marked complete). TEST-03 remains Pending — the non-interactive-driving half is proven here, but CI wiring into `ci-railway.yml`/`ci-cloudrun.yml` is plan 74-05's scope.
- Plan 74-05 (CI wiring + closing gate) is complete: a dedicated `test-scripts` job added to **both** workflows — `ci-railway.yml` (`deploy.needs` extended to `[test-backend, test-frontend, test-scripts]`) and `ci-cloudrun.yml` (`needs: [test-scripts]` — that file's **first-ever** test gate). Job bodies kept byte-identical and credential-free (`permissions: contents: read`, no `environment:`, no `secrets.*`). D-13/SC-1 proven by an empty `git log v3.6..HEAD` over all five `scripts/db-*.sh`. **TEST-03 closed.**
- **Phase 74 CLOSED 2026-07-26** — every gate green: executed 5/5 plans; goal-verified 3/3 must-haves; **UAT 9/9** (`74-UAT.md`); **secured** (`74-SECURITY.md`, 11 threats — 9 mitigations verified against the implementation, 2 accepted risks documented, `threats_open: 0`); **nyquist-compliant** (`74-VALIDATION.md`, 10 clauses — 8 already covered, 2 gaps found and closed, suite 53 → **67 assertions**). ROADMAP checkbox flipped, PROJECT.md Validated updated.
- **Validation gaps closed in `6db21e8`** (worth remembering): (1) `assert_ephemeral_target()`'s **ABORT branch** had no permanent test — all 9 call sites hit legitimate ephemeral DBs, so only the PASS branch ran, meaning a future refactor could silently disarm the phase's load-bearing safety control with all 53 assertions still green. Now covered by a negative test against the unmarked `postgres` maintenance DB *inside the same throwaway container*, plus an assertion it rejects for the right reason (marker mismatch, not a connection failure). (2) CI wiring was eyeball-verified only — now 12 `[D-08]` grep assertions across both workflows. The guard itself was **not** modified.
- **Backfill note:** this transition also added the missing PROJECT.md Validated entries for **Phases 70 and 73**, which their own transitions had skipped (71 and 72 were present). All 17 v4.0 requirements are now represented in PROJECT.md.

</content>
