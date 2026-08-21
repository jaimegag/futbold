# Roadmap: Futbold

**Updated:** 2026-08-04

---

## Milestones

- ✅ **v0.1 Roster Management** — Phase 1 (shipped 2026-03-02)
- ✅ **v1.0 Full Product** — Phases 2–4 (shipped 2026-03-08)
- ✅ **v1.1 Player Views** — Phase 5 (shipped 2026-03-13)
- ✅ **v1.2 Polish & Enhancements** — Phases 6–8 (shipped 2026-03-19)
- ✅ **v1.3 Fixes & Improvements** — Phases 9–11 (shipped 2026-03-22)
- ✅ **v1.4 Fixes & Tweaks** — Phases 12–13 (shipped 2026-03-25)
- ✅ **v1.5 UX Polish & Fixes** — Phases 14–17 + 999.1 (shipped 2026-03-27)
- ✅ **v1.6 Auth & Stats** — Phases 18–20 (shipped 2026-04-02)
- ✅ **v2.0 Production Deployment** — Phases 21–23 (shipped 2026-04-11)
- ✅ **v2.1 Fixes & Polish** — Phases 24–26 (shipped 2026-04-15)
- ✅ **v2.2 UX & Prod Fixes** — Phases 27–29 (shipped 2026-04-21)
- ✅ **v2.3 Mobile UX & Cards Grid** — Phases 30–32 (shipped 2026-04-27)
- ✅ **v2.4 Cards UI Polish** — Phases 33–34 (shipped 2026-05-04)
- ✅ **v2.5 Cloud Run & Bug Fixes** — Phases 35–38 (shipped 2026-06-01)
- ✅ **v2.6 Documentation & Card Redesign** — Phases 39–41 (shipped 2026-06-08)
- ✅ **v2.7 Ops Tooling** — Phases 42–43 (shipped 2026-06-12)
- ✅ **v2.8 Filters & Cloud Ops Cleanup** — Phases 44–46 (shipped 2026-06-17)
- ✅ **v2.9 Ops Docs & Local DB Migration** — Phases 47–49 (shipped 2026-06-19)
- ✅ **v3.0 Viewer Access & Cup Penalties** — Phases 50–52 (shipped 2026-06-23)
- ✅ **v3.1 Deployment Doc Fixes** — Phases 53–54 (shipped 2026-06-25)
- ✅ **v3.2 Frontend Fixes — Auth Redirect & Penalty Display** — Phase 55 (shipped 2026-06-27)
- ✅ **v3.3 Player View Fixes & Polish** — Phases 56–58 (shipped 2026-07-01)
- ✅ **v3.4 Tech Debt & Sharing Explorations** — Phases 59–62 (shipped 2026-07-05)
- ✅ **v3.5 Cloud Cost Finalize & Tournament Polish** — Phases 63–65 (shipped 2026-07-12)
- ✅ **v3.6 Cloud-Primary Transition & Architecture Docs** — Phases 66–69 (shipped 2026-07-16)
- ✅ **v4.0 Product Redesign — Roster, Positions & Match View** — Phases 70–74 (shipped 2026-07-26)
- ✅ **v4.1 Design Consistency, Match Events UX & Guard Extraction** — Phases 75–77 (shipped 2026-08-03)
- 🚧 **v4.2 Debt Paydown, Ops Hardening & UX Fixes** — Phases 78–83 (in progress)

---

## Phases

_Prior milestones (v0.1–v4.1) archived — see `.planning/milestones/`._

<details>
<summary>✅ v4.1 Design Consistency, Match Events UX & Guard Extraction (Phases 75–77) — SHIPPED 2026-08-03</summary>

- [x] **Phase 75: Table Design Rollout** — Roll the approved roster table treatment out to matches, tournaments, and tournament-detail tables, sketch-gated — 5 plans ✓ 2026-07-31 (verified 5/5, UAT 8/8, threats_open 0, UI audit 18/24, nyquist_compliant)
- [x] **Phase 76: Match Events Timeline** — Replace the raw edit grid with a read-first chronological timeline for all viewers, sketch-gated, with an editor toggle — 4 plans ✓ 2026-08-02 (verified 5/5, UAT 12/12, threats_open 0, UI audit 21/24 with all 3 findings fixed)
- [x] **Phase 77: DB Import Guard Extraction** — Close the `db-import-cloudsql.sh` coverage gap, then extract the duplicated type-to-confirm guard with unmodified-suite proof — 4 plans ✓ 2026-08-02 (verified 4/4, UAT 6/6, threats_open 0 with AR-01 accepted)

Full detail: `.planning/milestones/v4.1-ROADMAP.md` · Audit: `.planning/milestones/v4.1-MILESTONE-AUDIT.md` (passed, 14/14)

</details>

### 🚧 v4.2 Debt Paydown, Ops Hardening & UX Fixes (Phases 78–83, in progress)

**Milestone Goal:** Clear the entire pending-todo backlog, harden the destructive-import guard and the repo's cloud identity, and fix three carried UX defects — no new product surface.

**Note on structure:** `config.json` sets `granularity: "coarse"`, but this milestone's roadmap was scoped explicitly at the phase-grouping level (operator direction, 2026-08-04) — each phase below groups requirements that share a file, a track, or an explicit "own phase" call (TOOL-01/02), not a generic compression pass.

- [x] **Phase 78: Import Guard Hardening** - Fix all four degenerate-URL shapes in `confirm-target.sh` and close AR-01 with a structural anti-re-inlining check (completed 2026-08-06)
- [x] **Phase 79: Cloud Identity De-hardcoding** - Parameterize the Cloud SQL instance/database and scrub every hardcoded GCP project/instance/hostname repo-wide (completed 2026-08-08)
- [x] **Phase 80: CI Test Coverage & Documentation** - Wire every `*.test.sh` suite on disk into both CI workflows (five previously orphaned, plus a new enforcement suite), retrofit shared helpers, and document `scripts/__tests__/` (completed 2026-08-15)
- [x] **Phase 81: Backend Hygiene** - Replace `@MockBean` with `@MockitoBean` and close the Lombok `@Builder.Default` gaps (completed 2026-08-17)
- [x] **Phase 82: Frontend UX Fixes** - Gate `LeagueStandingsTable` on `useCanWrite()`, fix mobile card-stack row-height distortion, and fix match-detail back-navigation (completed 2026-08-18)
- [x] **Phase 83: GSD Core Tooling Defects** - Triage three gsd-core 1.9.1 defects against upstream before patching only what triage leaves unfixed and blocking (completed 2026-08-22)

## Phase Details

### Phase 78: Import Guard Hardening

**Goal**: The destructive-import guard shows the operator only real data — never a leaked credential, never a database name that differs from the one libpq will actually connect to — and can no longer be silently defeated by re-inlining or subshell-wrapping the confirmation call.
**Depends on**: Nothing (parallel with the rest of v4.2 — note the file-collision coordination with Phase 79 below)
**Requirements**: OPS-13, OPS-14
**Success Criteria** (what must be TRUE):

  1. None of the four degenerate URL shapes (trailing-slash userinfo leak, no-path-segment userinfo leak, `?query`-slash derived-name hijack, unencoded-`/` password) leaks a credential or shows a database name different from the one that will actually be connected to.
  2. `confirm-target.test.sh`'s pinned `KNOWN LIMITATION` / `KNOWN BEHAVIOR` cases are updated to the new expected values as a reviewable, non-silent diff.
  3. AR-01 is closed — a command substitution with a token interposed between `$(` and the guard call is caught, not just a bare re-inline.
  4. The enforcement route (bash 4+ `BASHPID` detection, `shfmt`/AST parsing, or an alternative) is chosen during the phase with recorded evidence, not pre-decided by this roadmap.

**Plans**: 3/3 plans executed

Plans:

- [x] 78-01-PLAN.md — Runtime sentinel closes AR-01: set in `confirm_target_db`, checked at the danger site in both importers, with dynamic + positive structural proofs (OPS-14)
- [x] 78-02-PLAN.md — One shared fail-closed URL decomposition fixes all four degenerate shapes; four pinned cases flipped as a cited before/after (OPS-13)
- [x] 78-03-PLAN.md — Operator-facing contract rewritten in `docs/DB-MIGRATION.md` plus the D-14 byte-identical integration gate (OPS-13, OPS-14)

### Phase 79: Cloud Identity De-hardcoding

**Goal**: No real GCP project id, project number, service account address, Cloud SQL instance name, Artifact Registry path, or production hostname remains hardcoded anywhere in the repo, and both deploy paths still succeed after every value moves to configuration.
**Depends on**: Phase 78 — both phases touch `scripts/db-import-cloudsql.sh`; sequence or coordinate to avoid a merge collision on that file.
**Requirements**: OPS-15, OPS-16
**Success Criteria** (what must be TRUE):

  1. `scripts/db-import-cloudsql.sh` reads its Cloud SQL instance connection name and database name from `${VAR:?...}`-required configuration (matching the pattern it already uses for `CLOUDSQL_DATABASE_URL`), and its closing "Import complete:" line reports the same value the guard derived.
  2. A repo-wide search for the real project id, project number, and production hostname across scripts, both CI workflows, and docs returns zero committed hits.
  3. `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml` each complete a successful deploy, sourcing the identity values from env vars / GitHub repo variables instead of literals.
  4. Setup steps for every new required env var / repo variable are documented.

**Plans**: 5/5 plans executed

Plans:

- [x] 79-01-PLAN.md — Tracer: `deploy-cloudrun.sh` resolves identity from config end-to-end, proven byte-identical to HEAD without building or pushing (OPS-16)
- [x] 79-02-PLAN.md — AR-78-05 closed: accurate abort for an unencoded `@` in the database name, boundary rule and golden matrix untouched (OPS-15)
- [x] 79-03-PLAN.md — Cloud SQL helpers take the instance connection name from required config; provisioning script requires project, repo and domain (OPS-15, OPS-16)
- [x] 79-04-PLAN.md — Cloud Run workflow sources identity from repo secrets/vars, closes the double hardcode, fails fast on incomplete config (OPS-16)
- [x] 79-05-PLAN.md — Runbooks document the config contract (CLI + browser), repo-wide zero-hit proof plus regression gate, live CI deploy (OPS-15, OPS-16)

### Phase 80: CI Test Coverage & Documentation

**Goal**: Every bash test suite that exists on disk actually runs in CI and gates deploy, and a contributor can tell from one doc which suites are safe to run locally and which touch containers.
**Depends on**: Nothing (parallel with the rest of v4.2)
**Requirements**: TEST-05, TEST-06, DOC-13
**Success Criteria** (what must be TRUE):

  1. All five previously orphaned suites — `seed-demo.test.sh` (48 assertions), `csv-cleanup.test.sh` (13), `db-import-local.test.sh` (4), `deploy-cloudrun-resolution.test.sh` (39), and `identity-scrub.test.sh` (45) — run in the `test-scripts` job of both `ci-cloudrun.yml` and `ci-railway.yml`, gating `deploy`.
  2. `csv-cleanup.test.sh` and `db-import-local.test.sh` source the shared `_helpers.sh` instead of carrying their own copy-pasted assert helpers.
  3. Phase 77's workflow-parity assertion is strengthened from "both workflows omit the same suites" to "every `*.test.sh` on disk, enumerated at run time rather than from a hand-kept list, is invoked by both workflows" — now living in `scripts/__tests__/ci-wiring.test.sh`, and passes (only meaningful once criterion 1 lands, so sequence TEST-05 before TEST-06 within this phase).
  4. `scripts/__tests__/README.md` states, per suite, for every `*.test.sh` in the directory, what it covers, how to run it locally, its prerequisites (Docker, `psql`/`pg_dump` on PATH), and its local-skip vs `CI=true` hard-fail behavior, guarded against staleness by assertion.

**Plans**: 3/3 plans executed
**Wave 1**

- [x] 80-01-PLAN.md — Every `*.test.sh` on disk runs in both workflows, proven end-to-end by a new DB-free `ci-wiring.test.sh` (TEST-05, TEST-06)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 80-02-PLAN.md — Helper retrofit proven byte-identical, canonical `scripts/__tests__/README.md` guarded by assertion, requirement/roadmap text amended to the true inventory (TEST-06, DOC-13)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 80-03-PLAN.md — Cloud Run deploy aborts before any build when `VITE_API_URL` disagrees with the backend service's resolved origin; gate extracted to a script and its fail-closed path proven locally against a stubbed `gcloud` (D-13, operator-folded)

### Phase 81: Backend Hygiene

**Goal**: `test-backend` no longer depends on a deprecated Spring test annotation that a future Spring Boot 4 bump would break, and Lombok's builder can no longer silently diverge from the entity's real field defaults.
**Depends on**: Nothing (parallel with the rest of v4.2)
**Requirements**: BACK-02, BACK-03
**Success Criteria** (what must be TRUE):

  1. `ViewerAuthorizationTest` uses `@MockitoBean`; a repo-wide search for `@MockBean` / `@SpyBean` in the backend returns zero hits.
  2. `Player.builder()...build()` produces `active = true` and a non-null empty `positions` set, locked by a test that fails if the `@Builder.Default` annotations are removed.
  3. `PlayerMatchStat.positionMinutes` has been audited for the same silently-discarded-initializer defect and fixed if it was present.

**Plans**: 2/2 plans executed

Plans:
**Wave 1**

- [x] 81-01-PLAN.md — Migrate `ViewerAuthorizationTest` to the spring-test bean-override annotation via D-01's bounded fallback ladder, then lock the zero-hit state with an exclusion-free, teeth-proven source-tree scanner (BACK-02)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 81-02-PLAN.md — Add `@Builder.Default` to `Player.positions` and `Player.active`, lock the three non-vacuous D-03 builder properties, and close the `PlayerMatchStat` audit as already-correct with zero entity diff (BACK-03)

### Phase 82: Frontend UX Fixes

**Goal**: Three carried UX defects are closed with no new product surface — viewer-role write affordances, mobile card-stack row-height distortion, and match-detail back-navigation.
**Depends on**: Nothing (parallel with the rest of v4.2)
**Requirements**: VIEW-06, UX-09, UX-10
**Success Criteria** (what must be TRUE):

  1. A `ROLE_VIEWER` session sees no Edit, Del, or `+ Add team` control on `LeagueStandingsTable` — consistent with every other write surface, which has been `useCanWrite()`-gated since Phase 50.
  2. A long player, team, or opponent name no longer distorts row height in the mobile card-stacks on `/matches` and `/tournaments` — handled deliberately (truncation, clamping, or reserved height) instead of pushing one card taller than its neighbours.
  3. Navigating tournament detail → match detail → back returns to the originating tournament page from every entry path (tournament matches table, cup bracket "View" link, import dialog); entry from `/matches` still returns to `/matches`.
  4. `cd frontend && npm run lint && npm run test && npm run build` passes (unit suite run with `--no-file-parallelism` per CLAUDE.md — flaky under default parallelism on this box).

**Plans**: 2/2 plans executed

Plans:
**Wave 1**

- [x] 82-01-PLAN.md — Plumb `canWrite` from `TournamentDetailPage` into `LeagueStandingsTable`, gate both write-control groups (per-row Edit/Del/Save/Cancel and the add-team form/button), and extend the existing 195-line test file with a three-control-group authz matrix (VIEW-06)

**Wave 2** *(blocked on Wave 1 completion — the mandatory frontend gate runs a repo-global `tsc -b`, so concurrent plans would type-check each other's half-applied edits)*

- [x] 82-02-PLAN.md — Carry navigation origin through `location.state` from all four entry paths into an exported `resolveBackTarget` consumed by both `MatchDetailPage` back links, and bound the mobile match-card metadata line with the house truncate idiom while proving the tournament card already bounded (UX-09, UX-10)

**UI hint**: yes

### Phase 83: GSD Core Tooling Defects

**Goal**: Each of three gsd-core 1.9.1 defects is resolved by the cheapest correct action — upgrade, file upstream, or a verified local patch — never a local patch redundant with an upstream fix already in flight.
**Depends on**: Nothing (independent — targets `~/.claude/gsd-core/`, outside this repo; no CI here can gate it, so verification is manual reproduction)
**Requirements**: TOOL-02, TOOL-01
**Success Criteria** (what must be TRUE):

  1. Each of the three defects (`audit-open` count cap past 5, `milestone_name` read-path mis-binding, `init.phase-op` archived-phase resolution) is triaged against the upstream tracker before any local patch is written, with the outcome — upgrade / subscribe-and-patch-if-blocking / file it — recorded per defect.
  2. Every defect that triage leaves unfixed and blocking is patched locally and verified by direct reproduction (before-fix repro, then after-fix repro) — `audit-open` reports true counts past 5, milestone reporting shows the real `milestone_name`, and `init.phase-op` resolves phases archived to `.planning/milestones/<version>-phases/`.
  3. Any defect triage shows is fixed or fixable upstream is closed by upgrading or filing — never by a redundant local patch — and the todo records which route was taken.

**Plans**: 3/3 plans executed

Plans:
**Wave 1**

- [x] 83-01-PLAN.md — Triage all three defects against the upstream tracker and record the route per defect (TOOL-02)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 83-02-PLAN.md — Patch the `audit-open` count derivation in `~/.claude/gsd-core/bin/lib/audit.cjs` and verify by direct reproduction (TOOL-01)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 83-03-PLAN.md — File upstream behind an operator checkpoint, record the route taken in the todo, and document patch durability (TOOL-01, TOOL-02)

**Scope note (2026-08-18):** the "three defects needing patches" framing above is stale. After the
1.9.1 → 1.10.0 upgrade (commit a78fcc9), only defect 1 (`audit-open` count cap) still reproduces.
Defect 2 (`milestone_name`) is correct with an active milestone and cannot be reproduced before the
v4.2-close window; defect 3 (`init.phase-op` archived-phase resolution) does not reproduce on either
version. Both are closed by recorded triage, not by a patch — which criterion 3 explicitly permits.
Evidence: `phases/83-gsd-core-tooling-defects/83-PRE-UPGRADE-REPRO.md`.

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 78 — Import Guard Hardening | 3/3 | Complete    | 2026-08-06 |
| 79 — Cloud Identity De-hardcoding | 5/5 | Complete    | 2026-08-08 |
| 80 — CI Test Coverage & Documentation | 3/3 | Complete    | 2026-08-15 |
| 81 — Backend Hygiene | 2/2 | Complete    | 2026-08-17 |
| 82 — Frontend UX Fixes | 2/2 | Complete    | 2026-08-18 |
| 83 — GSD Core Tooling Defects | 3/3 | Complete    | 2026-08-22 |

Phases 1–77 (v0.1–v4.1): all complete — see `.planning/milestones/` for per-milestone detail.

## Backlog

_(empty)_

---
*Roadmap created: 2026-02-27*
*v0.1 archived: 2026-03-02*
*v1.0 archived: 2026-03-08*
*v1.1 archived: 2026-03-13*
*v1.2 archived: 2026-03-19*
*v1.3 archived: 2026-03-22*
*v1.4 archived: 2026-03-25*
*v1.5 archived: 2026-03-27 (includes Phase 999.1 backlog)*
*v1.6 archived: 2026-04-02*
*v2.0 archived: 2026-04-11*
*v2.1 archived: 2026-04-15*
*v2.2 archived: 2026-04-21*
*v2.3 archived: 2026-04-27*
*v2.4 archived: 2026-05-04*
*v2.5 archived: 2026-06-01*
*v2.6 archived: 2026-06-08*
*v2.7 archived: 2026-06-12*
*v2.8 archived: 2026-06-17*
*v2.9 archived: 2026-06-19*
*v3.0 archived: 2026-06-23*
*v3.1 archived: 2026-06-25*
*v3.2 archived: 2026-06-27*
*v3.3 archived: 2026-07-01*
*v3.4 started: 2026-07-01*
*v3.4 archived: 2026-07-05*
*v3.5 started: 2026-07-07*
*v3.5 archived: 2026-07-12*
*v3.6 started: 2026-07-12*
*v3.6 archived: 2026-07-16*
*v4.0 started: 2026-07-18*
*v4.0 archived: 2026-07-26*
*v4.1 started: 2026-07-27*
*v4.1 archived: 2026-08-03*
*v4.2 started: 2026-08-04*
</content>
