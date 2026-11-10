---
phase: 66-deploy-repositioning
plan: 01
subsystem: infra
tags: [github-actions, ci-cd, railway, cloud-run, docs]

# Dependency graph
requires: []
provides:
  - "Renamed manual-only Railway workflow (.github/workflows/ci-railway.yml, name: Railway CI/CD, workflow_dispatch only)"
  - "Cloud-Run-primary README (badge order + Deploy section order + reframed prose)"
  - "Fully destaled cross-reference docs (docs/RAILWAY-SETUP.md, backend/README.md, CLAUDE.md, docs/CLOUDFLARE-R2-SETUP.md)"
affects: [67-reverse-data-migration, 68-architecture-diagram-set]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Railway and Cloud Run workflows are now symmetric: both name: '<Platform> CI/CD', both on: workflow_dispatch alone, no push trigger on either"

key-files:
  created: []
  modified:
    - .github/workflows/ci.yml (renamed via git mv to ci-railway.yml)
    - .github/workflows/ci-railway.yml
    - README.md
    - docs/RAILWAY-SETUP.md
    - backend/README.md
    - CLAUDE.md
    - docs/CLOUDFLARE-R2-SETUP.md

key-decisions:
  - "D-01: Cloud Run badge added immediately before the existing Railway badge (both retained, Cloud Run first)"
  - "D-02: Deeper README rewrite — reordered Deploy sections, reframed Cloud Run as primary/Railway as maintained secondary, added an orienting 'which platform / why' paragraph under a shared '## Deploy' intro"
  - "D-04: git mv used for the rename to preserve file history"
  - "D-05: Verification was static-only (grep/awk assertions) — no live push or workflow_dispatch was triggered, since a real dispatch would perform an actual Railway production deploy"

patterns-established:
  - "Both CI/CD workflows are dispatch-only siblings (ci-railway.yml / ci-cloudrun.yml) — a merge to main never deploys either platform"

requirements-completed: [CD-01, CD-02, CD-03]

# Metrics
duration: ~25min
completed: 2026-07-12
---

# Phase 66 Plan 01: Deploy Repositioning Summary

**Renamed and manual-ized the Railway GitHub Actions workflow (ci.yml → ci-railway.yml, workflow_dispatch only) and repositioned the README so Google Cloud Run reads as the primary deploy target with Railway as a maintained secondary, destaling every doc reference to the old filename and the old auto-deploy-on-push behavior.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-07-12T19:20:00Z (approx.)
- **Completed:** 2026-07-12T19:46:00Z
- **Tasks:** 3
- **Files modified:** 6 (1 renamed + 5 content edits)

## Accomplishments
- `.github/workflows/ci.yml` renamed to `.github/workflows/ci-railway.yml` via `git mv` (history preserved); `name: CI/CD` → `Railway CI/CD`; `on.push` trigger removed so the workflow is `workflow_dispatch`-only, mirroring `ci-cloudrun.yml`'s shape exactly. The three jobs (`test-backend`, `test-frontend`, `deploy`), the `needs` gate, `environment: production`, and `secrets.RAILWAY_TOKEN` usage are byte-for-byte unchanged.
- README repositioned: a Cloud Run shields.io badge now sits immediately before the retained Railway badge; the "Deploy to GCP Cloud Run" section now precedes "Deploy to Railway"; both section intros were rewritten (not just relabeled) to frame Cloud Run as primary (always-warm backend) and Railway as a maintained secondary/alternative, with a short orienting paragraph under a shared "## Deploy" heading; the stale Architecture-section sentence claiming production runs "on Railway" only was also corrected to name both platforms.
- Every stale `ci.yml` path reference and every "Railway auto-deploys on push" claim across `docs/RAILWAY-SETUP.md`, `backend/README.md`, `CLAUDE.md`, and `docs/CLOUDFLARE-R2-SETUP.md` was reworded to describe the manual `workflow_dispatch` / `Railway CI/CD` reality, while preserving the substance of each rule/step (e.g. CLAUDE.md's test-gate rule, RAILWAY-SETUP.md's test-gating negative-check procedure).

## Task Commits

Each task was committed atomically:

1. **Task 1: Rename the Railway workflow and make it manual-only** - `7155472` (feat, rename) + `ec04176` (fix, content edit — see Deviations)
2. **Task 2: Reposition the README** - `112a3cb` (feat)
3. **Task 3: Destale all cross-reference prose** - `5eb399b` (docs)

_No plan-metadata commit yet — will follow this SUMMARY._

## Files Created/Modified
- `.github/workflows/ci.yml` → `.github/workflows/ci-railway.yml` - renamed (git mv), `name: Railway CI/CD`, `on: workflow_dispatch` only
- `README.md` - Cloud Run badge added before Railway badge; Deploy sections reordered/reframed; Architecture sentence corrected
- `docs/RAILWAY-SETUP.md` - all `ci.yml` refs → `ci-railway.yml`; bare `CI/CD` → `Railway CI/CD`; steps 8-9 reworded to manual `workflow_dispatch` triggers
- `backend/README.md` - Railway CI/CD line reworded to manual workflow wording
- `CLAUDE.md` - dropped "gates the Railway auto-deploy" claim, kept the test-gate rule
- `docs/CLOUDFLARE-R2-SETUP.md` - R2 redeploy instructions reworded from "push a commit... deploys automatically" to manual `workflow_dispatch`

## Decisions Made
- Cloud Run badge color/logo slug: `4285F4` (Google blue) + `logo=googlecloud`, matching the existing flat shields.io style (Claude's discretion per D-01).
- "Which platform / why" note implemented as a short paragraph under a new shared `## Deploy` heading immediately above both platform sections, rather than duplicated intro sentences in each section (Claude's discretion per D-02).
- Fixed the README Architecture section's stale "in production on Railway" sentence (not explicitly listed in the plan's interfaces block, but directly contradicts the phase's repositioning goal and D-03's "no doc claims Railway [is the sole] production" intent) — Rule 1 (bug/staleness fix), same file already in scope for Task 2.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Task 1's content edit was not captured in the first commit**
- **Found during:** Task 1 (post-commit self-check)
- **Issue:** After `git mv` + Edit + `git add` + `git commit`, the resulting commit (`7155472`) showed `0 insertions, 0 deletions` — only the rename was captured, not the `name:`/`on:` content edit. The working tree had the correct content (confirmed via `cat` and the Task 1 verify command, which passed against the working tree), but `HEAD` still held the old `name: CI/CD` + `push:` trigger content.
- **Fix:** Staged and committed the remaining working-tree diff in a follow-up commit (`ec04176`), confirmed via `git show HEAD:.github/workflows/ci-railway.yml` and a re-run of the Task 1 verify command against `HEAD`.
- **Files modified:** `.github/workflows/ci-railway.yml`
- **Verification:** Task 1's `<automated>` verify command re-run and passed against `HEAD` after the fix commit.
- **Committed in:** `ec04176`

**2. [Rule 1 - Bug/staleness] README Architecture section claimed production runs on Railway only**
- **Found during:** Task 2
- **Issue:** Line 26 ("...in production on Railway behind custom domains") was left unchanged by the plan's literal instructions (which only named the badge row and the two Deploy sections) but directly contradicts the phase objective — after this phase Cloud Run is primary and Railway is secondary, so a reader hitting the Architecture section first would get a false impression.
- **Fix:** Reworded to "in production on Google Cloud Run (primary) and Railway (maintained secondary), both behind custom domains."
- **Files modified:** `README.md`
- **Verification:** Task 2 verify command re-run and passed after the fix; manual `grep -n Railway README.md` review confirmed no other stale single-platform claims remained.
- **Committed in:** `112a3cb` (part of Task 2 commit)

---

**Total deviations:** 2 auto-fixed (1 bug — missed staged content, 1 bug/staleness — contradicted phase goal)
**Impact on plan:** Both fixes were necessary for correctness (deviation 1: the plan's core deliverable would otherwise be un-committed; deviation 2: leaving it would directly contradict D-03's intent). No scope creep — both stayed within files already in the plan's `files_modified` list.

## Issues Encountered
None beyond the two auto-fixed deviations above.

## User Setup Required
None - no external service configuration required. No live GitHub Actions dispatch or push was performed (per D-05, verification was static YAML/prose inspection only).

## Next Phase Readiness
- Phase 67 (Reverse Data Migration) and Phase 68 (Architecture Diagram Set) both have a soft dependency noted in ROADMAP.md on this phase's README repositioning landing first — it has now landed, so Phase 68's diagram embeds can proceed without fighting this rewrite.
- No blockers. All three CD-01/CD-02/CD-03 requirements are complete and statically verified.
- Optional (deferred to a human with `gh` access, or to Phase 66 verification/UAT step): confirm via `gh workflow list` that `Railway CI/CD` is still registered as a workflow in GitHub's UI (non-authoritative per D-05; `gh` was unauthenticated in this environment).

---
*Phase: 66-deploy-repositioning*
*Completed: 2026-07-12*

## Self-Check: PASSED

All created/modified files confirmed present (`.github/workflows/ci-railway.yml`, `README.md`, `docs/RAILWAY-SETUP.md`, `backend/README.md`, `CLAUDE.md`, `docs/CLOUDFLARE-R2-SETUP.md`, this SUMMARY); `.github/workflows/ci.yml` confirmed absent. All 5 commit hashes referenced above (`7155472`, `ec04176`, `112a3cb`, `5eb399b`, `e1becf9`) confirmed present in `git log`.
