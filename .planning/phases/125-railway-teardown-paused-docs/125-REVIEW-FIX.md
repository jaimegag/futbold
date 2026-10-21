---
phase: 125-railway-teardown-paused-docs
fixed_at: 2026-10-21T03:22:19Z
review_path: .planning/phases/125-railway-teardown-paused-docs/125-REVIEW.md
iteration: 1
findings_in_scope: 12
fixed: 12
skipped: 0
status: all_fixed
---

# Phase 125: Code Review Fix Report

**Fixed at:** 2026-10-21T03:22:19Z
**Source review:** .planning/phases/125-railway-teardown-paused-docs/125-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 12 (6 warnings, 6 info; fix scope `all`)
- Fixed: 12
- Skipped: 0

Every fix is a documentation or comment wording change. No script, test, guard or CI step was
added (CLAUDE.md calibration rules). No Railway artifact was deleted or moved, and the step-by-step
Railway procedures in the other docs are intact. `.github/workflows/ci-cloudrun.yml` is untouched.
None of the fixes contradicts a locked decision in 125-CONTEXT.md.

## Fixed Issues

### WR-01: "Restart without a rebuild" contradicts the runbook's own "Rebuild" restart step

**Files modified:** `.github/workflows/ci-railway.yml`, `CLAUDE.md`, `docs/RAILWAY-TEARDOWN.md`, `README.md`
**Commit:** 1ee6fef3
**Applied fix:** The workflow header, the CLAUDE.md `**Deploy:**` bullet and the runbook's status
reference now say a restart needs no repo change beyond reverting the paused wording, and that the
Railway project itself is rebuilt per `docs/RAILWAY-TEARDOWN.md` step 5. The README now reads
"Everything in the repo that a restart needs stays in place". In `ci-railway.yml` only the comment
lines above `name: Railway CI/CD` changed. The separate "How to restart" line was folded into the
reworded sentence.

### WR-02: RAILWAY-SETUP.md banner says "follow them in order", which sends a restart through §1 and §9

**Files modified:** `docs/RAILWAY-SETUP.md`
**Commit:** e8b9ef30
**Applied fix:** The banner now says to follow §2–§8 in order on a restart, skip §1 because the
repository already exists, and treat §9 as an optional negative check. It also notes that this is
the same list as `docs/RAILWAY-TEARDOWN.md` step 5. The headings and steps are unchanged.

### WR-03: Step 3's check and its Troubleshooting row contradict how the cancellation behaved

**Files modified:** `docs/RAILWAY-TEARDOWN.md`
**Commit:** a4c405cf
**Applied fix:** The check in step 3.2 now passes when billing shows the subscription as cancelled,
with no renewal scheduled and no usage accruing. It says a cancelled plan stays active and paid
until the current period ends. After that date, the operator rechecks that no paid plan is listed
and billing reads $0. In the Troubleshooting row, the symptom is now tied to step 3 (it said step 1
before). A plan that still shows as cancelled is explained as expected until the period ends. The
row says to redo step 3 only if a renewal is scheduled or a plan still shows after that date.

### WR-04: The restart section has no step to re-subscribe to a Railway plan, and :5 leaves step 3 off the one-way list

**Files modified:** `docs/RAILWAY-TEARDOWN.md`
**Commit:** e91a12e0
**Applied fix:** Line 5 now reads "Steps 1 to 4 can only be undone per step 5." Step 5 opens with a
new item 1: re-subscribe to a paid plan in the Railway dashboard billing page before creating the
project, with the reason (`docs/RAILWAY-SETUP.md` has no billing step, and the free tier may not fit
the services and domains). The later items are renumbered 2–5, and the intro reads "Re-subscribe,
rebuild, then revert the paused wording." No document cites the step 5 items by number, so the
renumbering breaks no reference.

### WR-05: The R2 runbook's Troubleshooting and §8 give Railway-only fixes, though Cloud Run is the only live target

**Files modified:** `docs/CLOUDFLARE-R2-SETUP.md`
**Commit:** 18b3f3ee
**Applied fix:** §8 now lists Cloud Run alongside local and Docker, and "Railway after a restart"
replaces plain "Railway". A `**Cloud Run (prod):**` paragraph sits before the paused Railway one: the
five values are Secret Manager secrets (`docs/CLOUD-RUN-SETUP.md`, A-4), the deploy reads them at
`:latest`, and a redeploy through Actions → Cloud Run CI/CD picks up a new version. The three
Railway-only Troubleshooting Fix cells now cover both platforms. The blank-value row gives the
`gcloud secrets versions access latest --secret=<NAME>` check. Headings are unchanged.

### WR-06: The restart step says to add the Railway CORS origin "back", but the teardown never removed it, and the §11 JSON still lists it first

**Files modified:** `docs/RAILWAY-TEARDOWN.md`, `docs/CLOUDFLARE-R2-SETUP.md`
**Commit:** 65af2082
**Applied fix:** I took the review's second option, because the teardown has already run and
adding a teardown step now would describe an action the operator never took. Restart item 3 now
says to check that the Railway domain is in the bucket's CORS AllowedOrigins, notes that the
teardown does not remove it, and says to add it if it is missing. In §11, a line under the JSON
block says to omit `https://<railway-app-domain>` unless Railway is restarted, and the "Why" prose
reads "the Cloud Run domain, or Railway's after a restart". The JSON block itself is unchanged. The
live bucket still lists the Railway origin; the review rated that exposure small.

### IN-01: Step 0's backend probe returns 400, not 401, if `VITE_API_URL` ends in a slash

**Files modified:** `docs/RAILWAY-TEARDOWN.md`
**Commit:** 33cd0234
**Applied fix:** The probe is now
`u="$(gh variable get VITE_API_URL)"; curl -s -o /dev/null -w '%{http_code}\n' "${u%/}/api/auth/me"`.
A short note explains why `${u%/}` is there. The expansion was checked in both bash and zsh, with
and without a trailing slash.

### IN-02: The DNS classification assumes every Cloud Run record is a `.googlehosted.com` CNAME

**Files modified:** `docs/RAILWAY-TEARDOWN.md`
**Commit:** e5983d89
**Applied fix:** Step 4.1 now counts an A or AAAA record on the apex domain mapped in
`docs/CLOUD-RUN-SETUP.md` A-6 as Cloud Run's and says to keep it. It also notes that
`dig +short CNAME` does not show those records. The Troubleshooting Cause cell lists both record
shapes.

### IN-03: frontend/README's Cloud Run `VITE_API_URL` row is false, and the new paused note sends readers to it

**Files modified:** `frontend/README.md`
**Commit:** 21a5f6d3
**Applied fix:** The "Where to set" cell now names the GitHub Actions repository Variable
`vars.VITE_API_URL` (set in `docs/CLOUD-RUN-SETUP.md` A-8), which `ci-cloudrun.yml` passes as a
Docker build-arg, and keeps the shell-export alternative for `scripts/deploy-cloudrun.sh`. The
source was checked against `ci-cloudrun.yml:135` (`VITE_API_URL: ${{ vars.VITE_API_URL }}`).

### IN-04: README text still treats Railway as live

**Files modified:** `README.md`
**Commit:** 11225629
**Applied fix:** All three suggested rewordings were applied: the Railway builder settings "lived" in
the dashboard, the DB-MIGRATION link adds "(the Railway directions apply only after a restart)", and
the R2 link reads "on Cloud Run (and on Railway, if restarted)".

### IN-05: The restart revert list leaves out `.planning/PROJECT.md`

**Files modified:** `docs/RAILWAY-TEARDOWN.md`
**Commit:** 52e8254f
**Applied fix:** This one was adapted rather than applied as suggested, for two reasons:
(1) the brief forbids citing a `.planning/` path in this runbook; (2) the review's premise is
partly wrong. Commit `599ae647` edits the `**Railway off**` bullet under "Current Milestone" in
PROJECT.md to say the teardown has no script. That is a historical decision, not paused wording.
Adding it to the revert list would tell a future restart to put back the false
"confirm-guarded script" claim. Instead, a sentence after the `git log --grep='125-01'` hint now
says that one of those commits also edits `PROJECT.md` in the planning directory, that the edit
records the no-script decision rather than paused wording, and that it should be left alone. This
resolves the disagreement between the list and the commits without a `.planning/` path, and adds
no `doc-links` candidate (a bare `PROJECT.md` does not match its path-prefix regex).
**Status:** fixed: requires human verification (it departs from the suggested fix).

### IN-06: "Costs nothing" is ahead of billing until 2026-10-28

**Files modified:** `.github/workflows/ci-railway.yml`, `README.md`
**Commit:** 5ed1e9b1
**Applied fix:** The first line of the workflow header now says Railway is switched off, its plan
is cancelled, and billing reaches $0 once the cancelled plan lapses at the end of the period. The
`# PAUSED since Phase 125` prefix is kept. README Deploy reads "is paused, and costs $0 once its
cancelled plan lapses". The README Railway section now lists "and cancelling its plan" among the
teardown actions. A repo-wide grep found no other "costs nothing" or "no cost" claim about Railway
outside `.planning/`. The phrase "takes Railway to $0" (in the RAILWAY-SETUP banner and the
backend/README note) describes where the runbook ends up and was left as is.

## Verification

All checks below ran in the **main checkout** (`workflow.use_worktrees: false`, so no fixer
worktree was created), except doc-links, which ran in a throwaway clean worktree of HEAD
(`5ed1e9b1`) that was removed afterwards.

- `ci-railway.yml`: everything from `name: Railway CI/CD` down is byte-identical to both the
  pre-fix HEAD (`1b14a9e8`) and the phase base `0b5a7ac6`. `yq '.name'` reads `Railway CI/CD`.
- `bash scripts/__tests__/failsafe-binding.test.sh`: 31 passed, 0 failed (after WR-01 and again
  after IN-06).
- `bash scripts/__tests__/ci-wiring.test.sh`: 41 passed, 0 failed (after WR-01 and again after
  IN-06).
- `bash scripts/__tests__/doc-links.test.sh` in the clean worktree: 6 passed, 0 failed,
  `=== DOC-LINKS PASSED ===`.
- `docs/RAILWAY-TEARDOWN.md`: the `## ` heading set and order are unchanged. It contains zero
  `.planning/` strings and zero `#anchor`-suffixed paths.
- `CLAUDE.md`: the sentence saying both workflows carry an identical
  `test-backend` / `test-frontend` / `test-scripts` job set and both gate `deploy` is still present.
  The only change is the WR-01 clause in the `**Deploy:**` bullet.
- `docs/CLOUDFLARE-R2-SETUP.md` and `docs/RAILWAY-SETUP.md`: heading lines are unchanged.
- No real hostname, domain or project name was added. The only domain-like strings in the added
  lines are the generic suffixes `.googlehosted.com` and `.up.railway.app`.
- `frontend/README.md` changed (IN-03), so the frontend gate ran: `npm run lint` exit 0,
  `npm run build` exit 0, `npm run test -- --no-file-parallelism` exit 0 (50 files, 652 tests).

---

_Fixed: 2026-10-21T03:22:19Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
