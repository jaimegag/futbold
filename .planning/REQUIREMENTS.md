# Requirements: Futbold v4.2 — Debt Paydown, Ops Hardening & UX Fixes

**Defined:** 2026-08-04
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

**Milestone character:** debt paydown and hardening. No new user-facing capability ships. Requirements
are therefore phrased as defect closure, safety, and operability rather than new manager workflows —
the "user" for several of them is the operator running a destructive script or reading CI, not the
team manager.

**Provenance:** all seven items in `.planning/todos/pending/` are in scope (operator decision
2026-08-04), plus three UX/documentation items raised directly at scoping. Two requirements
deliberately widen beyond their source todo — see the notes on OPS-14 and OPS-16.

## v4.2 Requirements

### Import Guard Hardening

- [x] **OPS-13**: All four degenerate-URL shapes in `scripts/lib/confirm-target.sh` are fixed — the
      trailing-slash and no-path-segment userinfo leaks, the `?query`-slash derived-name hijack, and
      the unencoded-`/` password that defeats `sanitize_db_url` — so the operator is never shown a
      credential and is never asked to confirm a database name that differs from the one libpq will
      connect to. The pinned `KNOWN LIMITATION` / `KNOWN BEHAVIOR` cases in `confirm-target.test.sh`
      are updated to the new expected values as a deliberate, reviewable change, not silently deleted.
      *(Absorbs the previously-deferred **OPS-F1** — adopting `seed-demo.sh`'s `guard_url()`
      query-string rejection is the fix for shape 3, so it is no longer a separate deferred item.)*

- [x] **OPS-14**: **AR-01 is closed.** The protection against re-inlining or subshell-wrapping the
      `confirm_target_db` guard no longer depends on regex shape-matching alone, so a command
      substitution with a token interposed between `$(` and the call can no longer reach the
      post-guard `TRUNCATE` undetected. *(Widens beyond its source todo by explicit direction. The
      route is an open decision for the phase — runtime subshell detection via `BASHPID` needs
      bash 4+, this box runs 3.2.57; `shfmt`/AST parsing adds a binary dependency to `test-scripts`
      in both workflows. Both were rejected on cost in Phase 77 and are to be re-evaluated with
      evidence, not pre-committed.)*

### Cloud Identity

- [x] **OPS-15**: `scripts/db-import-cloudsql.sh` takes its Cloud SQL instance connection name and
      database name from configuration rather than hardcoded constants, following the
      `${VAR:?...}`-required pattern the script already uses for `CLOUDSQL_DATABASE_URL`; the
      vestigial `SQL_DATABASE` read in the closing `Import complete:` line no longer reports a value
      different from the one the guard derived.

- [x] **OPS-16**: No real GCP project id (`example-project-000000`), project number (`000000000000`), service
      account address, Cloud SQL instance name, Artifact Registry path, or production hostname
      remains hardcoded in any committed script, workflow, or doc — all are supplied via environment
      variables or GitHub repo variables, with documented setup steps. Both deploy paths still work:
      `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml` deploy successfully after
      the change. *(Widens beyond todo #5 by explicit direction, from one script to 4 scripts, 2
      workflows, and 2 docs. This is a parameterization, not a deletion — the values must still
      reach the deploy.)*

### Test Coverage & Documentation

- [x] **TEST-05**: All five previously orphaned suites — `seed-demo.test.sh` (48 assertions),
      `csv-cleanup.test.sh` (13), `db-import-local.test.sh` (4), `deploy-cloudrun-resolution.test.sh`
      (39), and `identity-scrub.test.sh` (45) — run in the `test-scripts` job of **both**
      `ci-cloudrun.yml` and `ci-railway.yml`, gating `deploy`, with no exclusion allowlist — so the
      destructive prod-import, demo-seed, deploy-resolution, and identity-scrub paths they cover can
      no longer regress unnoticed. *(Scope widened from three suites to five: Phase 79 added the last
      two, `deploy-cloudrun-resolution.test.sh` and `identity-scrub.test.sh`, after this requirement
      was originally written.)*

- [x] **TEST-06**: `csv-cleanup.test.sh` and `db-import-local.test.sh` source the shared
      `scripts/__tests__/_helpers.sh` instead of carrying copy-pasted assert helpers, with each
      suite's output proven byte-identical to a pre-retrofit capture. Phase 77's workflow-parity
      assertion is strengthened from "both workflows omit the same suites" to "every `*.test.sh` on
      disk, enumerated at run time rather than from a hand-kept list, is invoked by both workflows" —
      now living in `scripts/__tests__/ci-wiring.test.sh`, where it runs on every local invocation
      rather than behind a Docker preflight.

- [x] **DOC-13**: `scripts/__tests__/README.md` carries documentation stating, for each suite in
      `scripts/__tests__/`, what it covers, how to run it locally, its prerequisites (Docker,
      `psql`/`pg_dump` on PATH), and its local-skip vs `CI=true` hard-fail behavior — so a
      contributor can tell which suites are safe to run and which touch containers. Coverage is
      enforced by assertion (`ci-wiring.test.sh`'s `[D-11]` check) rather than by review, so a suite
      added later with no README entry fails CI.

### Backend Hygiene

- [ ] **BACK-02**: `ViewerAuthorizationTest` uses `@MockitoBean`; no deprecated `@MockBean` or
      `@SpyBean` remains anywhere in the backend, so a Spring Boot 4 bump cannot break compilation
      of `test-backend` — which gates `deploy` in both workflows.

- [ ] **BACK-03**: `Player.builder()...build()` produces `active = true` and a non-null empty
      `positions` set, matching what the field initializers read as, guarded by a test that fails if
      the `@Builder.Default` annotations are removed; `PlayerMatchStat.positionMinutes` is audited
      for the same silently-discarded-initializer defect and fixed if present.

### Frontend UX

- [ ] **VIEW-06**: A `ROLE_VIEWER` session sees no Edit, Del, or + Add team controls on
      `LeagueStandingsTable` — consistent with every other write surface, all of which have been
      gated by `useCanWrite()` since Phase 50. (UX consistency, not a security fix: writes are
      already blocked server-side by `SecurityConfig.java:69-72`.)

- [ ] **UX-09**: Long player, team, and opponent names no longer distort row heights in the mobile
      card-stacks on `/matches` and `/tournaments` — a long name is handled deliberately (truncation,
      clamping, or reserved height) rather than pushing one card far taller than its neighbours.

- [ ] **UX-10**: Navigating tournament detail → match detail → back returns to the originating
      tournament page rather than the global `/matches` list; entry from `/matches` still returns to
      `/matches`. Applies to every entry path into `MatchDetailPage` (tournament matches table, cup
      bracket "View" link, import dialog), all of which currently dead-end at the hardcoded
      `<Link to="/matches">` at `MatchDetailPage.tsx:186` and `:198`.

### Tooling

- [ ] **TOOL-02**: Each of the three gsd-core 1.9.1 defects is triaged against the upstream tracker
      *before* any local patch is written, and the outcome recorded per defect: already fixed
      upstream (→ upgrade, don't patch), reported and unfixed (→ subscribe, patch locally only if
      blocking), or unreported (→ file it upstream). Rationale: a local patch to
      `~/.claude/gsd-core/` is wiped by the next `/gsd-update` clean install, so patching something
      with a fix in flight buys nothing and costs the work twice.

      Scoping triage already done 2026-08-04 — to be confirmed, not repeated, in the phase:

      - **`audit-open` count cap** — no upstream issue found (zero hits for `_remainder_count`).
        Treat as unreported; file it.

      - **`milestone_name` → `"milestone"`** — the *write*-path variant was fixed in **#1370**
        (closed 2026-06-17) and does hold: STATE.md survived the v4.2 `milestone-switch` with its
        real name intact. What reproduces on 1.9.1 is the **read** path — `init.new-milestone`
        reported `current_milestone_name: "milestone"` against that correct frontmatter. Open issue
        **#3017** (filed 2026-08-03) names `getMilestoneInfo` mis-binding as the unfixed root cause
        and notes the #948/#2135 preserve-guards don't cover it. Confirm whether our read-path
        symptom is that issue or a separate one.

      - **`init.phase-op` archived-phase resolution** — no issue for this verb, but **#2766** with
        open PR **#2832** fixes archived-phase scanning for `audit-uat`, and **#2855/#3008** (closed)
        fixed the workstream phase-locator. Check whether #2832 covers the shared locator before
        writing anything.

- [ ] **TOOL-01**: Every gsd-core defect that triage (TOOL-02) leaves unfixed and blocking is
      resolved in the local install and verified by direct reproduction before and after —
      `audit-open` reporting true counts past 5 rather than the capped 5, milestone reporting
      showing the real `milestone_name`, and `init.phase-op` resolving phases archived to
      `.planning/milestones/<version>-phases/`. A defect that triage shows is fixed or fixable
      upstream is closed by upgrading or by filing, not by patching, and the todo records which.
      *(Target lives in `~/.claude/gsd-core/`, outside this repo — no CI here can gate it, so
      verification is manual reproduction. Own phase for that reason. Note the latest stable is
      `1.9.1`, which is what we run, and the `@next` RC channel is stale at `1.7.0-rc.6` — no fix is
      available to simply upgrade into today.)*

## Future Requirements

Deferred, tracked, not in this roadmap.

### Table Design

- **TBL-F1**: Roster table treatment applied to the stats tables (`AggregateStatsTable` — a raw
  `<table>`, not shadcn, so more work — plus `TopPerformersTable`, `PositionBreakdownTable`)

- **TBL-F2**: Roster table treatment applied to the import tables (`ImportHistoryTable`,
  `ImportPreviewTable`)

### Ops

- **RUN-F1**: A general *enforced/parameterized* CI min-instances mechanism (backend is currently
  hardcoded `min-instances=1`)

### UX

- **UX-F1**: Global `/matches` view rework (removal considered and declined in v3.5)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Match events entry-flow redesign (per-event dialog) | Explicitly ruled out at v4.1 close; the bulk-replace edit grid keeps working as-is |
| Any Flyway migration / schema change | 13 migrations applied (V1–V13); nothing in v4.2 needs V14 |
| Spring Boot 4 upgrade itself | BACK-02 removes the blocker; the version bump is a separate, larger decision |
| New product surface of any kind | Debt/hardening milestone by design — every requirement closes a known defect |
| Rotating the actual GCP project or credentials | OPS-16 removes identifiers from source control; it does not change what the live deployment points at |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| OPS-13 | Phase 78 | Complete |
| OPS-14 | Phase 78 | Complete |
| OPS-15 | Phase 79 | Complete |
| OPS-16 | Phase 79 | Complete |
| TEST-05 | Phase 80 | Complete |
| TEST-06 | Phase 80 | Partial (parity assertion landed in 80-01; `_helpers.sh` retrofit is 80-02) |
| DOC-13 | Phase 80 | Pending |
| BACK-02 | Phase 81 | Pending |
| BACK-03 | Phase 81 | Pending |
| VIEW-06 | Phase 82 | Pending |
| UX-09 | Phase 82 | Pending |
| UX-10 | Phase 82 | Pending |
| TOOL-02 | Phase 83 | Pending |
| TOOL-01 | Phase 83 | Pending |

**Coverage:**

- v4.2 requirements: 14 total
- Mapped to phases: 14 (roadmap created 2026-08-04 — 6 phases, 78–83)
- Unmapped: 0 ✓

---
*Requirements defined: 2026-08-04*
*Last updated: 2026-08-04 — roadmap created, traceability populated*
</content>
