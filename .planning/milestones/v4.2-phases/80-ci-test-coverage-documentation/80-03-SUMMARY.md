---
phase: 80-ci-test-coverage-documentation
plan: 03
subsystem: testing
tags: [ci, github-actions, bash, gcp, iam, gsd-test-suite]

# Dependency graph
requires:
  - phase: 80-01
    provides: "ci-wiring.test.sh's on-disk enumeration and D-07/D-11 assertions — this plan's Task 2 gate depends on that enumeration being dynamic, not a frozen list"
  - phase: 80-02
    provides: "scripts/__tests__/README.md canonical per-suite doc — this plan's Task 3 appends a ninth subsection to it"
provides:
  - "scripts/ci-verify-backend-origin.sh — fail-closed VITE_API_URL/backend-origin consistency gate (D-13), with IAM-denial-aware diagnostics"
  - "scripts/__tests__/ci-verify-backend-origin.test.sh — 29-assertion stubbed-gcloud suite, wired into the test-scripts job of both workflows"
  - "[D-13] anti-drift contract block in ci-wiring.test.sh pinning the gate to its ci-cloudrun.yml caller"
  - "roles/run.viewer granted to the deployer SA in scripts/bootstrap-gcp.sh, required for the gate's domain-mappings lookup to succeed"
  - "live-proven Cloud Run CI/CD dispatch (run 31678208007) confirming the real gcloud --format field names and the beta component"
affects: []

# Actuals (#2632)
actuals:
  tokens: 8660
  tasks: 4
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Extracted-script-plus-stub-harness pattern for CI preflight gates whose fail-closed path must be provable locally (mirrors deploy-cloudrun-resolution.test.sh's capture-only gcloud/docker stub)"
    - "Fail-closed lookup classification: capture gcloud stderr to a mktemp file, always abort on any lookup failure, but pattern-match the captured text to add a human-readable IAM remedy — classification changes only what the operator reads, never whether the gate aborts"
    - "Dedicated one-command gate task (writes nothing) proves an enumeration/wiring guard is non-vacuous — by observing it fail on an unwired suite — before the very change that would otherwise silently satisfy it"

key-files:
  created:
    - scripts/ci-verify-backend-origin.sh
    - scripts/__tests__/ci-verify-backend-origin.test.sh
  modified:
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - scripts/__tests__/ci-wiring.test.sh
    - scripts/__tests__/README.md
    - docs/CLOUD-RUN-SETUP.md
    - scripts/bootstrap-gcp.sh

key-decisions:
  - "D-13 implemented as the originating todo's option 2 (cross-path consistency assertion): BACKEND_URL and VITE_API_URL both stay; the gate asserts across them rather than renaming either"
  - "Gate extracted into scripts/ci-verify-backend-origin.sh (not inlined in workflow YAML) specifically so its fail-closed path is provable locally against a stubbed gcloud, per operator decision 2026-08-10"
  - "Second fail-closed gate placed after Set up Cloud SDK / before Configure Docker for Artifact Registry — preserves the existing pre-authentication config gate byte-unchanged while still running before any docker build"
  - "First live dispatch (run 31648752519) failed at the gate with PERMISSION_DENIED on run.domainmappings.list — roles/run.developer does not carry it, roles/run.viewer does. Fixed in orchestrator-authored commit 1b1e339: bootstrap-gcp.sh now grants roles/run.viewer to the deployer SA, and the gate classifies a permission denial distinctly from a generic lookup failure (still exits non-zero either way — classification changes only the diagnostic, never the abort)"
  - "Operator declined the optional live fail-first proof (checkpoint step 6) — judged the 29-case stubbed suite plus the accidental real-world fail-closed demonstration on run 31648752519 as sufficient evidence"

patterns-established:
  - "Pattern: an IAM permission gap discovered by a live CI dispatch gets fixed at its provisioning source (bootstrap-gcp.sh) so a fresh environment doesn't repeat the failure, not just patched at the point of failure"
  - "Pattern: a lookup-failure classifier proves it discriminates (a assert_not_contains case on the generic-failure path) so a diagnostic string can never degrade into an always-on banner"

requirements-completed: [TEST-05]

coverage:
  - id: D1
    description: "scripts/ci-verify-backend-origin.sh aborts the Cloud Run deploy before any image build when VITE_API_URL matches no origin gcloud resolves for the backend service — proven against 9 stubbed failure/success shapes plus IAM-denial classification, with no error-suppressing fallback anywhere in the resolution path"
    requirement: "TEST-05"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/ci-verify-backend-origin.test.sh (29 passed, 0 failed); fail-first proof run by hand (match mode exits 0, mismatch mode exits non-zero against the real unmodified subject)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The gate cannot silently drift from the ci-cloudrun.yml deploy-job step that calls it — invocation path, subject-file existence, all four required env: keys, step-name uniqueness, pre-auth-gate survival, --port=80/--min-instances=1, absence of continue-on-error, and step ordering are all pinned by a teeth-proven [D-13] block in ci-wiring.test.sh, and the new suite is itself wired into both workflows and documented"
    requirement: "TEST-05"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/ci-wiring.test.sh (39 passed, 0 failed); 5 apply-then-revert teeth proofs (port-80 deletion, step reordering, env-key removal, subject rename, railway-step-only deletion) each fired red and reverted clean"
        status: pass
    human_judgment: false
  - id: D3
    description: "A live, pushed workflow_dispatch run of Cloud Run CI/CD proves the real gcloud --format field names are correct, the beta component installs on the runner, and the sibling-service candidate filter (case 8) correctly excludes the frontend's domain mapping against real GCP data, not just a stub"
    verification:
      - kind: manual_procedural
        ref: "Cloud Run CI/CD run 31678208007 (sha 1b1e339) — all four jobs green (test-scripts, test-backend, test-frontend, deploy); gate step log quoted verbatim below"
        status: pass
    human_judgment: true
    rationale: "Live GCP dispatch, IAM grant, and run-log confirmation were executed and relayed by the operator/orchestrator — this executor did not itself invoke gh/gcloud against the live environment, so the live-proof claim rests on operator-reported evidence, not a tool call this agent ran."

duration: ~14min active execution (Tasks 1-3, 2026-08-10) + operator checkpoint window through 2026-08-13 (IAM grant, live dispatch, approval)
completed: 2026-08-13
status: complete
---

# Phase 80 Plan 03: Fail-Closed Backend-Origin Gate (D-13) Summary

**Extracted `scripts/ci-verify-backend-origin.sh` closes the silent-success case where a stale `VITE_API_URL` deployed green and broke only in the browser — proven locally against a stubbed `gcloud` (29 assertions) and live on Cloud Run CI/CD run 31678208007, which also surfaced and fixed a real IAM permission gap (`roles/run.viewer`) the stub couldn't have caught.**

## Performance

- **Duration:** ~14 min active execution across Tasks 1-3 (2026-08-10); Task 4 (operator checkpoint) spanned to 2026-08-13 — first live dispatch failed on a real IAM gap, fixed, redispatched, approved
- **Tasks:** 4 (Task 2 wrote no file — it is a dedicated gate)
- **Files modified:** 8 total across the plan (2 created, 6 modified — includes the orchestrator-authored IAM-fix commit)

## Accomplishments

- **The gate exists and fails closed.** `scripts/ci-verify-backend-origin.sh` resolves the backend Cloud Run service's real origin via `gcloud beta run domain-mappings list` (falling back to `gcloud run services describe`'s `run.app` URL) and aborts — before any `docker build` — when `vars.VITE_API_URL` matches neither. No `|| true`, `|| echo`, or `2>/dev/null` anywhere in the resolution path (asserted by counted greps, still 0 after the IAM-fix commit added explicit `if !` checks around both lookups).
- **The gate's red path is proven locally, not just claimed.** `scripts/__tests__/ci-verify-backend-origin.test.sh` — **29 assertions** — covers match via custom domain, match via `run.app` fallback, mismatch, either lookup failing generically, an IAM `PERMISSION_DENIED` failing distinctly from a generic failure (with the fix's remedy text), an empty candidate set, a sibling (frontend) service's domain never satisfying the backend check, trailing-slash normalization, and each of the four required inputs missing in turn. Fail-first proof run by hand: the real unmodified subject exits 0 in match mode and non-zero in mismatch mode.
- **The gate cannot silently drift from its caller.** A new `[D-13]` block in `ci-wiring.test.sh` pins the deploy job's exact invocation path, the subject script's on-disk existence, all four required `env:` keys, step-name uniqueness, the pre-authentication gate's continued (byte-unchanged) presence, `--port=80`/`--min-instances=1` survival, absence of `continue-on-error`, and step ordering (`Set up Cloud SDK` < gate < first `docker build`) — five apply-then-revert teeth proofs confirmed each pin actually fires red and reverts clean.
- **The enumeration guard was proven non-vacuous, live, mid-plan.** Task 2's dedicated observation gate caught `ci-wiring.test.sh` going red exactly as `<enumeration_teeth_proof>` predicted — and in doing so surfaced a genuine bug (see Deviations) that would otherwise have masked part of that evidence.
- **A real IAM gap was found and closed, not just a stub gap.** The first live dispatch (run `31648752519`, sha `1f68690`) failed at the new gate with `PERMISSION_DENIED` on `run.domainmappings.list` — `roles/run.developer` (all the deployer SA held) does not carry it, `roles/run.viewer` does. The gate behaved correctly: it stopped the deploy before any image build rather than certifying an unverifiable origin. Orchestrator-authored, operator-approved commit `1b1e339` grants `roles/run.viewer` to the deployer SA in `scripts/bootstrap-gcp.sh` (so a fresh environment provisions correctly) and teaches the gate to classify a permission denial distinctly from a generic failure — naming the missing permission and the fixing role — while never changing whether it aborts.
- **The second live dispatch (run `31678208007`, sha `1b1e339`) succeeded — all four jobs green** (`test-scripts`, `test-backend`, `test-frontend`, `deploy`). Run URL: `https://github.com/jaimegag/futbold/actions/runs/31678208007`.
- **§ A-8 of `docs/CLOUD-RUN-SETUP.md` corrected**: no longer claims a stale `VITE_API_URL` "does not fail the deploy" — it now states CI verifies the origin after authentication and before any build, and aborts on mismatch or an unresolvable origin; notes the backend custom-domain mapping (§ A-6) is now an effective CI prerequisite.

## Live Gate Output (run 31678208007) — Task 4's whole product

```
Domain mappings lookup (metadata.name, spec.routeName):
api.riverbendfc.futbold.***.co   futbold-backend
riverbendfc.futbold.***.co       futbold-frontend

Backend service run.app URL: https://futbold-backend-example000-uc.a.run.app

Candidate origins for futbold-backend:
  - https://api.riverbendfc.futbold.***.co
  - https://futbold-backend-example000-uc.a.run.app

VITE_API_URL (https://api.riverbendfc.futbold.***.co) matches the resolved backend origin: https://api.riverbendfc.futbold.***.co
```

**What this proves, that no stub could:**
- `--format='value(metadata.name,spec.routeName)'` names real GCP fields — rows came back in the expected two-column shape.
- The `beta` component (`install_components: 'beta'` added to `Set up Cloud SDK`) actually installed on the runner — `gcloud beta run domain-mappings list` ran successfully.
- **The sibling-service filter fired against live data, not just a stub.** The frontend's domain mapping (`riverbendfc.futbold.***.co → futbold-frontend`) appears in the raw lookup output but is correctly absent from the candidate list — case 8 of the stubbed suite, confirmed for real.

**Not exercised:** the optional live fail-first proof (checkpoint step 6 — temporarily setting `VITE_API_URL` to a wrong value and re-dispatching). The operator explicitly declined it, judging the 29-case stubbed fail path plus the accidental real-world fail-closed demonstration on run `31648752519` (the IAM `PERMISSION_DENIED` case) sufficient evidence that the gate fails closed in production, not just in a stub.

## Observed Assertion Counts (all nine suites, run fresh — not transcribed)

| Suite | Assertions |
|---|---|
| `ci-verify-backend-origin.test.sh` | 29 |
| `ci-wiring.test.sh` | 39 |
| `confirm-target.test.sh` | 124 |
| `csv-cleanup.test.sh` | 13 |
| `db-import-local.test.sh` | 4 |
| `db-migration.integration.test.sh` | 57 |
| `deploy-cloudrun-resolution.test.sh` | 39 |
| `identity-scrub.test.sh` | 45 |
| `seed-demo.test.sh` | 48 |
| **Total** | **398, 0 failed** |

## Task Commits

1. **Task 1: End-to-end gate, proven red-before-green against stubbed gcloud** — `f0a880f` (feat) — `scripts/ci-verify-backend-origin.sh` created; `scripts/__tests__/ci-verify-backend-origin.test.sh` created (24 assertions at this point); `ci-cloudrun.yml` gains the gate step and `install_components: 'beta'`.
2. **Task 2: Gate — enumeration assertions proven red with the new suite unwired** — no commit (writes nothing; observation only). See Deviations for what this gate actually surfaced.
3. **Task 3: Wire and document the new suite, pin it to its caller** — `1f68690` (feat) — both workflows wired; `scripts/__tests__/README.md` gets its ninth subsection; `[D-13]` contract block added to `ci-wiring.test.sh` (also carries the two Rule-1 fixes below); `docs/CLOUD-RUN-SETUP.md` § A-8 corrected.
4. **Task 4 follow-up fix (orchestrator-authored, operator-approved): grant run.viewer and diagnose IAM denial** — `1b1e339` (fix) — `scripts/bootstrap-gcp.sh` grants `roles/run.viewer`; `scripts/ci-verify-backend-origin.sh` gains explicit `if !` checks and IAM-denial classification; suite grows 24 → 29 assertions; `scripts/__tests__/README.md` updated.

## Files Created/Modified

- `scripts/ci-verify-backend-origin.sh` - new fail-closed gate script; IAM-denial-aware after `1b1e339`
- `scripts/__tests__/ci-verify-backend-origin.test.sh` - new 29-assertion stubbed-gcloud suite
- `.github/workflows/ci-cloudrun.yml` - gate step + `install_components: 'beta'` on `Set up Cloud SDK`; new suite wired into `test-scripts`
- `.github/workflows/ci-railway.yml` - new suite wired into `test-scripts` (gate itself is Cloud-Run-only)
- `scripts/__tests__/ci-wiring.test.sh` - `[D-13]` anti-drift contract block; two Rule-1 bug fixes (see Deviations)
- `scripts/__tests__/README.md` - ninth per-suite subsection, "why needs nothing" bullet, "Running them" entry
- `docs/CLOUD-RUN-SETUP.md` - § A-8 note corrected to state the gate aborts on mismatch
- `scripts/bootstrap-gcp.sh` - grants `roles/run.viewer` to the deployer SA (commit `1b1e339`)

## Decisions Made

- D-13 implemented as the todo's option 2 (cross-path consistency assertion) — both `BACKEND_URL` and `VITE_API_URL` stay, no rename, no published-contract change.
- Gate extracted into its own script rather than inlined in workflow YAML, specifically so the fail-closed path is provable locally against a stub — operator decision 2026-08-10, cost accepted: a new script plus a ninth suite this plan wires and documents itself.
- Second fail-closed gate positioned after `Set up Cloud SDK`, before `Configure Docker for Artifact Registry` — preserves the existing pre-authentication config gate byte-unchanged while still running ahead of every `docker build`.
- `roles/run.viewer` (not a broader role) granted to the deployer SA — the minimal read-only role that carries `run.domainmappings.list`, discovered live rather than guessed upfront.
- Operator declined the optional live fail-first proof (checkpoint step 6) as redundant given the stubbed suite plus the accidental real-world fail-closed demonstration already observed on run `31648752519`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `ci-wiring.test.sh`'s `step_name_for` crashed instead of degrading gracefully on an unwired suite**
- **Found during:** Task 2's gate run (first attempt)
- **Issue:** With the new suite on disk but unwired, `step_name_for`'s pipeline (`grep -B1 -F ... | grep -- '- name:' | sed ...`) had every stage but the trailing `sed` find no match. Under this file's `set -euo pipefail`, bash's pipefail semantics propagate the *rightmost non-zero* stage's exit status even though the literal last command (`sed`, processing zero lines) exits 0 — so the plain assignment `railway_name="$(step_name_for ...)"` aborted the entire script via `set -e` before ever reaching the D-11 README-coverage block. Task 2's own `<verify>` still passed (non-zero exit, both D-07(1) FAILs present, D-07(2) exec-bit PASS present), but the D-11 FAIL specified in the plan's `<enumeration_teeth_proof>` table was not observable until this was fixed.
- **Fix:** Added `|| true` to `step_name_for`'s pipeline so a missing match degrades to an empty return, matching the plan's own stated intent that "both empty" is unpinned/non-failing for D-07(4), rather than crashing the suite.
- **Verification:** Re-ran `ci-wiring.test.sh` with the suite still unwired (before Task 3's wiring landed) — observed the exact predicted red/green set: D-07(1) FAIL ×2 (railway, cloudrun), D-11 FAIL, D-07(2) executable-bit PASS, GAP-2 workflow-parity PASS.
- **Committed in:** `1f68690` (Task 3 commit — file already in that task's scope)

**2. [Rule 1 - Bug] The new `[D-13]` env-key assertions were vacuous due to a substring collision**
- **Found during:** Teeth proof 3 (Task 3), first attempt
- **Issue:** `assert_grep "...supplies VITE_API_URL" "VITE_API_URL:" "${CI_CLOUDRUN}"` (and the same shape for `PROJECT_ID`, `REGION`, `BACKEND_SERVICE`) used an unanchored fixed-string match. The pre-authentication gate step's `CHECK_VITE_API_URL: ${{ vars.VITE_API_URL }}` line contains `VITE_API_URL:` as a trailing substring, so removing only the real deploy-job `env:` block line left the assertion passing — a vacuous check of exactly the kind this phase exists to eliminate.
- **Fix:** Rewrote all four assertions as `assert_grep_regex` with a line-start anchor scoped to the deploy job's 6-space `env:` block indentation (`^      KEY:`), which cannot match the differently-indented, differently-named `CHECK_*` lines in the pre-auth step.
- **Verification:** Re-ran teeth proof 3 — removing only the deploy job's `VITE_API_URL:` env line now correctly fires the `[D-13]` FAIL; restoring returns to green. All five teeth proofs apply-and-revert cleanly with the fix in place.
- **Committed in:** `1f68690` (discovered before the block was ever committed)

**3. [Rule 3 - Blocking, discovered live, fixed by orchestrator] Deployer SA lacked `run.domainmappings.list`**
- **Found during:** Task 4, first live dispatch (run `31648752519`, sha `1f68690`)
- **Issue:** The gate's `gcloud beta run domain-mappings list` call failed with `PERMISSION_DENIED` — `roles/run.developer` (the only role the deployer SA held) does not carry `run.domainmappings.list`. The gate behaved exactly as designed: it aborted the deploy before any image build rather than certifying an unverifiable origin.
- **Fix:** `scripts/bootstrap-gcp.sh` now grants `roles/run.viewer` to the deployer SA; `scripts/ci-verify-backend-origin.sh` gained explicit `if !` checks around both lookups with stderr captured to a file, and an `abort_lookup` helper that names the missing permission and fixing role when the captured error matches a permission-denial pattern — every branch still exits non-zero regardless of classification.
- **Files modified:** `scripts/bootstrap-gcp.sh`, `scripts/ci-verify-backend-origin.sh`, `scripts/__tests__/ci-verify-backend-origin.test.sh` (24 → 29 assertions), `scripts/__tests__/README.md`.
- **Verification:** Second live dispatch (run `31678208007`, sha `1b1e339`) succeeded — all four jobs green; gate step printed the resolved candidate list (quoted above).
- **Committed in:** `1b1e339` — orchestrator-authored, operator-approved (not this execution agent's commit; documented here because the SUMMARY must describe what actually shipped).

---

**Total deviations:** 3 (2 auto-fixed Rule 1 bugs found and fixed by this execution agent within Task 3's scope before it was committed; 1 Rule 3 blocking issue found live during the Task 4 checkpoint and fixed by the orchestrator in a follow-up commit).
**Impact on plan:** All three were necessary for correctness — the two Rule 1 fixes made the enumeration/contract guards actually test what they claimed to test; the Rule 3 fix was required for the plan's own success criteria (a real live-proven gate) to be achievable at all. No scope creep beyond the plan's own D-13 surface.

## Threat Flags

| Flag | File | Description |
|------|------|--------------|
| threat_flag: elevation_of_privilege | scripts/bootstrap-gcp.sh | Grants `roles/run.viewer` to the deployer SA — new IAM permission surface not anticipated by the plan's original T-80-21 disposition (which assumed "no new permission, secret or `permissions:` key is added"). This is a read-only role (`run.domainmappings.list`, `run.services.{list,get}`, etc.), required for the D-13 gate to function at all, and was discovered as a necessary minimal-scope grant during live dispatch (run `31648752519`) rather than anticipated upfront. Recorded here since it revises T-80-21's original "accept, no new permission" rationale — the disposition (accept) likely still holds given the role is read-only and narrowly scoped, but a future security pass should confirm rather than assume. |

## Issues Encountered

- The first live dispatch (run `31648752519`) failed at the new gate — see Deviation 3. This was not a defect in the gate's design (it fails closed exactly as intended); it was a missing IAM grant the local stub harness could not have caught, since the stub never exercises real GCP authorization.

## User Setup Required

None beyond what commit `1b1e339` already applied. `scripts/bootstrap-gcp.sh` now grants `roles/run.viewer` for future fresh-environment provisioning; the existing production deployer SA's IAM binding was granted directly by the operator during the Task 4 checkpoint (not via re-running the bootstrap script).

## Carried-Forward Residual

- **T-80-22 (unchanged by this plan):** `scripts/ci-verify-backend-origin.sh` is deployment-facing but is not in `identity-scrub.test.sh`'s hand-kept `SCRUB_TARGETS` list. Accepted per the original threat model: widening that list is Phase 79/`identity-scrub.test.sh` scope and would shift its pinned assertion count (currently 45, unchanged by this plan). The script takes every identity value from the environment by construction; `identity-scrub.test.sh` passes 45/45 unmodified. Recommend a follow-up todo to add `scripts/ci-verify-backend-origin.sh` (and `scripts/bootstrap-gcp.sh`'s new grant block) to that scanned list in a future phase that legitimately owns `identity-scrub.test.sh`.

## Next Phase Readiness

- Phase 80 (CI Test Coverage & Documentation) is now fully executed across all three plans — every `*.test.sh` suite on disk (9 total, 398 assertions) is wired into both CI workflows, documented, and gates `deploy`; the D-13 backend-origin gate is live-proven in production.
- No blockers for subsequent phases (81+).

## Self-Check: PASSED

- FOUND: scripts/ci-verify-backend-origin.sh
- FOUND: scripts/__tests__/ci-verify-backend-origin.test.sh
- FOUND: .github/workflows/ci-cloudrun.yml (gate step + suite wiring)
- FOUND: .github/workflows/ci-railway.yml (suite wiring)
- FOUND: scripts/__tests__/ci-wiring.test.sh ([D-13] block present)
- FOUND: scripts/__tests__/README.md (ninth subsection present)
- FOUND: docs/CLOUD-RUN-SETUP.md (§ A-8 corrected)
- FOUND: scripts/bootstrap-gcp.sh (roles/run.viewer grant present)
- FOUND commit: f0a880f (Task 1)
- FOUND commit: 1f68690 (Task 3)
- FOUND commit: 1b1e339 (Task 4 IAM fix, orchestrator-authored)
- CONFIRMED: run 31678208007 green (relayed by operator/orchestrator, not independently queried by this agent — see D3 rationale)

---
*Phase: 80-ci-test-coverage-documentation*
*Completed: 2026-08-13*
