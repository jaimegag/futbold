---
phase: 66-deploy-repositioning
verified: 2026-07-12T00:00:00Z
status: passed
score: 5/5 must-haves verified
overrides_applied: 0
---

# Phase 66: Deploy Repositioning Verification Report

**Phase Goal:** Google Cloud Run reads as the primary deploy target and Railway as a maintained secondary that deploys manually only.
**Verified:** 2026-07-12
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | D-04: The Railway workflow lives at `.github/workflows/ci-railway.yml` (renamed via `git mv` to preserve history) with `name: Railway CI/CD` | ✓ VERIFIED | File exists with `name: Railway CI/CD` on line 1 (byte-exact match to plan). `.github/workflows/ci.yml` confirmed absent. `git log --follow --oneline -- .github/workflows/ci-railway.yml` shows unbroken history back through `c32561d` (original `feat(23-01)` creation commit) — history preserved via `git mv`, not delete+recreate. |
| 2 | D-05: Merging to main no longer deploys Railway — `on:` contains `workflow_dispatch` alone, no `push` trigger (static YAML inspection only) | ✓ VERIFIED | `.github/workflows/ci-railway.yml` lines 3-4: `on:\n  workflow_dispatch:` — no `push:` key present anywhere in file (`grep -qE '^[[:space:]]*push:'` returns no match). `test-backend`, `test-frontend`, `deploy` jobs, `needs: [test-backend, test-frontend]` gate, `environment: production`, and `secrets.RAILWAY_TOKEN` usage all byte-identical to the pre-rename `ci.yml` (confirmed via git history diff — only lines 1 and 3-6 changed). No live push or `workflow_dispatch` was triggered during verification (static inspection only, per D-05). |
| 3 | D-03: No doc, README, or deploy reference points at the old `ci.yml` path or the bare `CI/CD` workflow name | ✓ VERIFIED | Repo-wide grep for `ci\.yml` across `*.md`/`*.yml`/`*.yaml`, excluding `.planning/` (historical archive, not a live doc surface) and `.git/`, returns zero matches. Bare `CI/CD` mentions outside `Railway CI/CD` / `Cloud Run CI/CD` context checked in README.md, backend/README.md, CLAUDE.md, docs/*.md — remaining matches are legitimate generic-CI/CD phrases ("CI/CD is via a manual GitHub Actions workflow"), not stale name references. |
| 4 | D-03: No doc claims Railway auto-deploys on push (all stale prose fixed, including CLAUDE.md) | ✓ VERIFIED | Repo-wide grep for auto-deploy / push-to-main-deploy phrasing outside `.planning/` returns only negation statements: README.md "neither auto-deploys on push to `main`", docs/RAILWAY-SETUP.md "does NOT auto-deploy on push" (step 4.5) and troubleshooting-table entries describing the branch-disconnect fix (correct, intentional). CLAUDE.md line 17 reworded to "gates the Railway deploy (manual `Railway CI/CD` workflow)" — test-gate rule intact, "auto-deploy" claim dropped. backend/README.md line 40 and docs/CLOUDFLARE-R2-SETUP.md line 104 both read manual `workflow_dispatch` / `Railway CI/CD` wording. |
| 5 | D-01, D-02: README top badge row shows Cloud Run badge immediately before Railway badge; Deploy to GCP Cloud Run section appears above Deploy to Railway, framed primary vs. maintained secondary | ✓ VERIFIED | README.md line 9: `Deployed_on-Google_Cloud_Run` badge immediately precedes line 10's `Deployed_on-Railway` badge (both retained). Line 126 `## Deploy to GCP Cloud Run` precedes line 136 `## Deploy to Railway`. New `## Deploy` intro (line 122-124) explicitly frames "Google Cloud Run is the primary production deployment" vs. "Railway is a fully maintained secondary." Diff review of commit `112a3cb` confirms all four pre-existing factual bullets for both platforms preserved verbatim (Railway project/Postgres/domain/GHA-connect bullets; Cloud Run bootstrap/secrets/domain/deploy bullets) — only positioning, ordering, and trigger wording changed, no detail lost. Stale Architecture-section sentence ("in production on Railway" only) also corrected to name both platforms. |

**Score:** 5/5 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `.github/workflows/ci-railway.yml` | Manual-only Railway deploy workflow (renamed from `ci.yml`), contains `name: Railway CI/CD` | ✓ VERIFIED | Exists, substantive (67 lines, full 3-job pipeline unchanged), wired (referenced correctly from README.md, docs/RAILWAY-SETUP.md, backend/README.md, docs/CLOUDFLARE-R2-SETUP.md, CLAUDE.md) |
| `README.md` | Cloud-Run-primary badge row and Deploy section ordering, contains `Deployed_on-Google` | ✓ VERIFIED | Badge present at line 9, Deploy sections reordered, content substantive (not a stub reorder — full prose rewrite per D-02) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| README.md badge row (line 9) | shields.io Cloud Run badge | badge markdown placed immediately before Railway badge | ✓ WIRED | Pattern `Deployed_on-Google.*\n.*Deployed_on-Railway` matches lines 9-10 exactly |
| docs/RAILWAY-SETUP.md, backend/README.md | .github/workflows/ci-railway.yml | path references updated from `ci.yml` to `ci-railway.yml` | ✓ WIRED | docs/RAILWAY-SETUP.md references `ci-railway.yml` at lines 4, 10, 88; `Railway CI/CD` workflow name used consistently throughout (steps 8-9); backend/README.md line 40 references `Railway CI/CD` workflow, manual `workflow_dispatch` |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| CD-01 | 66-01-PLAN.md | Rename `ci.yml` → `ci-railway.yml`, `name: CI/CD` → `Railway CI/CD`, update all stale references | ✓ SATISFIED | Truths 1, 3 above |
| CD-02 | 66-01-PLAN.md | Remove `on.push` trigger — Railway deploys manually only (`workflow_dispatch` alone) | ✓ SATISFIED | Truth 2 above |
| CD-03 | 66-01-PLAN.md | README repositioned: Cloud Run primary, Railway secondary, no factual detail lost | ✓ SATISFIED | Truth 5 above; diff review confirms zero factual bullets dropped |

No orphaned requirements — REQUIREMENTS.md maps exactly CD-01/CD-02/CD-03 to Phase 66, and all three appear in the plan's `requirements:` frontmatter.

### Anti-Patterns Found

None. Scanned all six modified files (`.github/workflows/ci-railway.yml`, `README.md`, `docs/RAILWAY-SETUP.md`, `backend/README.md`, `CLAUDE.md`, `docs/CLOUDFLARE-R2-SETUP.md`) for `TBD|FIXME|XXX|TODO|HACK|PLACEHOLDER` — zero matches.

### Behavioral Spot-Checks

Step 7b: SKIPPED — this phase touches no runnable application code (GitHub Actions YAML + markdown docs only); no runnable entry points to spot-check without triggering a live deploy, which is explicitly out of scope per D-05.

### Probe Execution

Step 7c: No probes declared in PLAN/SUMMARY and no conventional `scripts/*/tests/probe-*.sh` files exist in the repo. N/A for this phase.

### Human Verification Required

None. All must-haves are statically verifiable via file inspection and grep, per the phase's own D-05 decision (no live GitHub Actions dispatch performed or required for verification — a live dispatch would itself perform a real production deploy and is explicitly out of scope).

### Gaps Summary

No gaps found. All five derived truths (mapping 1:1 to the plan's `must_haves.truths` and the three ROADMAP success criteria) are verified against the actual file contents, not SUMMARY.md claims. Verified independently via:
- Direct file reads of `.github/workflows/ci-railway.yml`, `.github/workflows/ci-cloudrun.yml` (structural symmetry confirmed), `README.md`, `docs/RAILWAY-SETUP.md`
- Re-running all three plan-level `<automated>` verify commands against the working tree (all three PASS)
- `git log --follow` confirming history preservation through the rename
- Repo-wide greps for stale `ci.yml` references and auto-deploy claims, scoped correctly to exclude `.planning/` historical archives
- A diff review of commit `112a3cb` confirming zero factual deploy bullets were dropped during the README reword

---

*Verified: 2026-07-12*
*Verifier: Claude (gsd-verifier)*
