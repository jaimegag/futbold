---
seed_id: SEED-001
slug: gcp-identity-history-scrub
title: Scrub real GCP identity values from git history if futbold ever leaves private
status: resolved
created: 2026-08-22
origin: v4.2 milestone audit — OPS-16 warning
audit_acknowledged:
  milestone: v4.2
  at: 2026-08-22
  status: dormant
resolved:
  milestone: v6.2
  at: 2026-11-09
  by: Phase 135 (History Rewrite & Reference Repoint), requirement SEC-05
  note: >-
    Closed by delivery, not by the trigger firing. Phase 135 rewrote the 10 project-specific GCP
    identity values out of every blob and every commit and tag message of local history; the
    rewritten body now holds the Phase 135 D-02 stand-ins, not the originals. The 3 generic resource
    names labelled SQL_INSTANCE, WIF_POOL and WIF_PROVIDER stay by operator decision (Phase 135
    D-01): the live deploy workflow and the bootstrap script use them, and they identify nothing once
    the project id and number are gone. The force-push that ends the exposure on GitHub is Phase 136.
---

# SEED-001 — GCP identity scrub, history-level

## Trigger

Fires when **either** happens:

- `jaimegag/futbold` is made **public**, or
- an **outside collaborator is granted read access** to the repository.

Until then this stays dormant. There is nothing to do.

## Decision — read this first when the trigger fires

**Decided 2026-10-24 in v6.1 Phase 129 (SEC-04): NO-GO on any history scrub.** Going public is
fine as-is for the 13 identity values, *subject to the preconditions*. The full inventory, the
options compared and the seven preconditions are in
`.planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md`
(§ Go/no-go → Preconditions). Run preconditions 1–5 against the then-current HEAD and record them
before flipping visibility (precondition 7). The sections below are the 2026-08-22 framing that
decision replaced; keep them for the reasoning, not as the plan.

## Precondition record — 2026-11-03, HEAD `cda22c36` (tag `v6.1`)

Run read-only from the interactive session; labels and counts only, values stayed in `local/`.

1. **PASS — no new identity value.** All 13 labels give the same HEAD file and history commit
   counts as the 2026-10-24 inventory (union 116 HEAD files: 101 under `.planning/milestones/`, 7
   outside `.planning/`), and P1–P8 discovery gives the same HEAD, history and real-candidate counts.
2. **PASS — no credential.** trivy 0.76.1 `--scanners secret` over HEAD and over all 7,016 blobs
   reachable from every ref: 0 findings. A targeted pass over password/key/token/URL-userinfo
   shapes found only placeholders, `${ENV}` and Secret Manager references, local/test defaults
   (`futbold:futbold`, `admin`/`viewer` in `ViewerAuthorizationTest`), and the published Spring
   Security docs example bcrypt hash that `application.yml` briefly carried in Phase 18. No `.env`,
   key, keystore or credentials file was ever committed.
3. **PASS.** The WIF provider is ACTIVE with `attributeCondition: attribute.repository ==
   'jaimegag/futbold'` and the GitHub Actions issuer; one pool, one provider. The deployer's
   `roles/iam.workloadIdentityUser` names only the `attribute.repository/jaimegag/futbold` principal
   set. Deployer, runtime and compute-default accounts each have 0 user-managed keys.
4. **PASS.** The one Cloud SQL instance has `authorizedNetworks: null` (public IPv4 exists but no
   network may reach it; access is IAM-authenticated connector/proxy only).
5. **PASS (2026-11-04).** 0 issues, 0 pull requests, 0 releases (operator, confirmed by `gh`).
   Actions: of 111 runs (2026-04-06 to 2026-11-01), 61 logs return HTTP 410 (expired by GitHub
   retention; unreadable by anyone) and 50 were read in full: 0 real players' full names or
   surnames, 0 trivy secret findings, secrets masked as `***`; known GCP identifiers appear in 48
   (deploy output, covered by the NO-GO above) and discovery P1–P8 found no new identifier (the
   two extra strings are `***`-masked fragments). The real team name appears in 64 lines of the
   deploy job, echoed from the `VITE_TEAM_NAME` repository variable (the config check and the
   frontend build-arg); the live login page shows the same name publicly, and no player name
   appears with it.

Operator accepted preconditions 1–4 on 2026-11-03.

**Not covered by this decision: minors' personal data.** The go/no-go above is about GCP
identifiers only. Real players' names (minors) are a separate exposure, measured the same day
against the real roster in the local database (names kept out of every output):

- **In HEAD:** 9 of 12 real full names, in 18 tracked files — 17 archived planning docs under
  `.planning/milestones/` (phases 04, 06, 29, 97, 100, 112, 124 and the v5.7 research doc) and one
  live test, `frontend/src/features/roster/PlayerTable.test.tsx` (20 lines). The real team name sits
  in 8 HEAD files, including `CLAUDE.md` and `LeagueStandingsTable.test.tsx`.
- **In history only:** all 12 full names (19 commits change one); the pre-Phase-96 SubTime CSV
  fixtures (`test-game.csv`, `csv-cleanup-dirty.csv`, fabricated in HEAD since Phase 96, TEST-21);
  the pre-Phase-73 README screenshots (`roster.png`, `match-view.png`, left in history by Phase 73
  D-13, "replace-forward only"); and a few commit messages (2 with a full name, 1 with the team
  name).
- **Clean:** the five screenshots under `.planning/milestones/v5.0-phases/92-*` and `93-*` are on
  the synthetic Riverbend FC data.

Unlike the GCP identifiers this is personal data about children, and a history rewrite is the only
edit that reaches the screenshots, fixtures and commit messages. **Decided 2026-11-03: full
scrub** (HEAD and all history), as next-milestone work, tracked by the pending todo
`.planning/todos/pending/2026-11-03-scrub-minors-names-from-head-and-history.md`. No visibility
flip until that todo is closed. Preconditions 1–5 are done and recorded as of 2026-11-04, so that
todo is the only blocker left; re-run 1–5 against the post-scrub HEAD before the flip, since the
rewrite changes every SHA.

## Precondition record — 2026-12-20, HEAD `b4e75499` (precondition 7)

Run read-only for Phase 150 (v7.0, PUB-02); labels and counts only, values stayed in `local/`. Starts from
the v6.2 scrub record (Phases 134-136). Measured after every Phase 150 tree change (the PUB-03 fixes and the
D-11 workflow change) and after the D-10 run deletion.

1. **PASS — no new identity value.** The 10 rewritten labels read 0 HEAD files and 0 history commits each.
   The 3 kept labels (kept by design, Phase 135 D-01) read: SQL_INSTANCE 88 HEAD files and 110 history
   commits, WIF_POOL 16 and 26, WIF_PROVIDER 16 and 24. Discovery P1-P8 (HEAD pass and history pass), as
   HEAD / history candidates: P1 5 / 9, P2 5 / 5, P3 2 / 2, P4 3 / 3, P5 2 / 3, P6 6 / 9, P7 0 / 0, P8 8 / 9.
   Classified by the Phase 129 rule: 0 real candidates outside the kept labels (the 2 real P5 strings name
   the kept pool and provider), 32 synthetic or placeholder strings (P1 9, P2 5, P3 2, P4 3, P5 1, P6 9,
   P8 3 — counting each pattern's union, not its two passes), 6 excluded (P8, third-party `projects/` URL
   paths). The all-objects measurement (v6.2 tooling, `--scope objects`) reads 0 in 42 of 42 SCOPE cells
   (D-08); its control, the kept-label run, reads 508 GCP `obj_blobs`, so the needles fire.
2. **PASS — no credential.** trivy `--scanners secret` over HEAD and over all 9,138 blobs reachable from
   every ref: 0 findings each; a planted fake key in a scratch directory gave 1 finding, so the scan is not
   vacuous. A targeted pass over password/secret/token/key assignments found 932 lines at HEAD: 101 `${ENV}`
   references, 31 Secret Manager references, 157 local or test defaults, 578 in published docs and archived
   planning docs (the Spring Security docs example bcrypt hash that Phase 18's plan carried is one of
   them), 65 code identifiers named token or password, 0 real. No player access link (`token=` followed
   by a UUID) appears in HEAD or history.
3. **PASS.** The WIF provider is ACTIVE, its issuer is GitHub Actions and its attribute condition pins this
   repository. One provider exists on the pool that carries it. The two other pools are Google-managed
   system pools (`agents.global.…system.id.goog` and `default.global.…system.id.goog`), which Google
   creates itself, not this project; they have 0 providers each, and no IAM binding on the project or on
   any of the three service accounts names a pool member other than the deployer's single binding, so
   they cannot federate an identity. They stay in place by operator decision (2026-12-20). The deployer's
   `roles/iam.workloadIdentityUser` has 1 member, and it names only this repository (0 other members).
   Deployer, runtime and compute-default accounts each have 0 user-managed keys.
4. **PASS.** The Cloud SQL instance has 0 authorized networks.
5. **PASS.** GitHub-side surfaces: 0 issues, 0 pull requests, 0 releases. Workflow runs before the D-10
   deletion: 122 (CI/CD 43, Cloud Run CI/CD 61, Railway CI/CD 18); the operator approved deleting the 121
   older than the proof run, 121 deleted and 0 failed; 1 run remains (the proof run, conclusion success,
   5 jobs) and 0 runs are newer. The four branding values moved from repository variables to repository
   secrets (D-11); 0 `VITE_` variables remain and 4 non-sensitive `GCP_` variables stay (their values
   already sit in tracked files). The proof run's log is masked: each of the 4 `VITE_` values 0 lines
   (whole and partial), v6.2 labels NAME 0, TEAM 0, GCP 0, the kept-label control 3 hits, trivy 0
   findings. The other two pre-flip checks this phase ran, verbatim:
   `SWEEP: probed=3600 ok200=0 gone=3600 errors=0 controls=ok` (PUB-01) and
   `SCAN-ESCALATE: minor_names=0 credentials=0` (PUB-03).

Precondition 7 is met for this HEAD: preconditions 1 to 5 are done and recorded. Phase 153 flips visibility
with the operator's approval.

## What is actually exposed

Real GCP identity values appear in ~40 tracked files — chiefly historical
`.planning/milestones/**` artifacts from milestones v2.5–v4.1 (phases 36, 37, 38, 42, 45, 46, 61,
67, 68, 77) plus v4.2's own planning docs, which legitimately narrate the before/after of the
Phase 79 de-hardcoding work.

The values are the GCP **project id** (`example-project-000000`), **project number** (`000000000000`), service
account addresses, the Cloud SQL instance name, and the Artifact Registry path.

**These are identifiers, not credentials.** No keys, tokens, or secrets are involved — the values
appear in console URLs and IAM bindings by design. Their value to an attacker is reconnaissance
only, which is why this is dormant rather than urgent.

The nine deployment-facing files Phase 79 scoped **are** clean: `docs/CLOUD-RUN-SETUP.md` and
`scripts/__tests__/identity-scrub.test.sh` carry only parameterized templates
(`futbold-runtime@${PROJECT_ID}`) and synthetic scrub fixtures. That scrub held; this seed is about
everything outside its scope.

## Why a file scrub is NOT the fix

This is the point worth preserving, because the obvious remediation is the wrong one.

Measured 2026-08-22:

- `git log -S'example-project-000000' --all` → **97 commits**
- `git log -S'000000000000' --all` → **23 commits**

Editing the ~40 working-tree files leaves every value recoverable with a single `git log -p`. Doing
only that would look like remediation without being remediation — effort spent, exposure unchanged.

A history rewrite (`git filter-repo` across all refs, force-push, re-tag every release tag) is the
only edit that reaches git objects, but Phase 129 rejected it: it rewrites every SHA and breaks
clones, and it still cannot reach forks, cached views, pull-request refs or Actions logs. It is
reserved for purging a *credential*, together with rotation (precondition 6).

## Also consider at trigger time

- Whether to rotate the service accounts rather than hide their addresses — cheaper than a history
  rewrite and arguably more effective, since an address is only useful against an account that
  still exists.

- Whether the project itself should be recreated under a fresh id, which moots the history entirely.

## Related

- `.planning/milestones/v4.2-MILESTONE-AUDIT.md` — the OPS-16 warning that produced this seed
- Phase 79 (`v4.2`) — the de-hardcoding work that cleaned the deployment-facing files
- `scripts/__tests__/identity-scrub.test.sh` — the gate that keeps the scoped files clean
- Phase 129 (v6.1) assessment, `129-SEED-001-ASSESSMENT.md`: value inventory, scrub options and the go/no-go
