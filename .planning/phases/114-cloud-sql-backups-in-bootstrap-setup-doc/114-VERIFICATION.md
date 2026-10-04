---
phase: 114-cloud-sql-backups-in-bootstrap-setup-doc
verified: 2026-10-04T13:10:58Z
status: human_needed
score: 14/15 must-haves verified
covered_files:
  - .planning/phases/114-cloud-sql-backups-in-bootstrap-setup-doc/114-01-PLAN.md
  - .planning/phases/114-cloud-sql-backups-in-bootstrap-setup-doc/114-01-SUMMARY.md
  - docs/CLOUD-RUN-SETUP.md
  - scripts/bootstrap-gcp.sh
covered_digest: "v2:sha256:edb9247c6eef78c833760c65f48e794e0c3ca4983dfd96138f0904b54b1a9343"
behavior_unverified: 1
overrides_applied: 0
behavior_unverified_items:
  - truth: "DOC-24 concurrency and interruption edge: the backup setting rides inside the single create call, so an interrupted bootstrap cannot leave an instance it created with backups off"
    test: "On a throwaway GCP project, run bootstrap-gcp.sh (or only its section 7 create) and immediately describe the instance once it exists, before any later step runs"
    expected: "settings.backupConfiguration.enabled is true from the moment the instance exists; there is no window where it reads false"
    why_human: "The repo side is structurally proven (one create call, no follow-up command), but whether Cloud SQL applies the backup config atomically with instance creation is server-side runtime behavior no repo test can exercise"
human_verification:
  - test: "WHERE: a throwaway GCP project (never the live futbold project), terminal at repo root with PROJECT_ID/GITHUB_REPO/APEX_DOMAIN exported. Run `bash scripts/bootstrap-gcp.sh`, then `gcloud sql instances describe futbold-db --format=\"yaml(settings.backupConfiguration)\" --project=\"${PROJECT_ID}\"`; after the next 10:00 UTC window, `gcloud sql backups list --instance=futbold-db --project=\"${PROJECT_ID}\"`. Delete the project afterwards."
    expected: "describe shows enabled: true, startTime: '10:00', retainedBackups: 7; backups list shows one backup after the first window. Optional: skip if the 2026-10-04 operator patch with the same flag/value plus the SDK source read (114-REVIEW.md) is accepted as sufficient evidence."
    why_human: "Phase goal is about a rebuilt GCP project; verification may run no mutating gcloud command, so no end-to-end rebuild was exercised"
  - test: "WHERE: docs/CLOUD-RUN-SETUP.md, section A-2 (lines ~69-110) and the Troubleshooting table (lines ~579-586). Read the A-2 Cloud SQL row, the 'Verify automated backups.' block, the edition row and the new enabled: false row end to end as an operator rebuilding from scratch."
    expected: "Operator learns bootstrap turns backups on, can verify with describe then backups list, understands an empty list before the first 10:00 UTC window is not a fault, and has a working patch path for an instance with backups off. Decide WR-01 (edition row still says 're-run it'; line 69 says 'idempotent re-runs are safe for most steps') and IN-01 (first-backup wait may be up to ~28h): fix in one gap-closure round or record as named residuals."
    why_human: "Operator-facing clarity (SUMMARY coverage D3 is human_judgment: true); WR-01/IN-01 are open review findings needing a disposition"
  - test: "Judgment-tier prohibition: confirm no mutating gcloud command (bootstrap-gcp.sh, sql instances create/patch) was run against a live project during phase execution"
    expected: "Operator confirms; the only live change was the operator's own 2026-10-04 patch, which predates and is out of scope for this phase"
    why_human: "Non-authoritative LLM judgment only: SUMMARY states no live gcloud was run and the commit diff contains only two text files, but repo state cannot prove what was executed against GCP (unverified-prohibition, human review recommended)"
---

# Phase 114: Cloud SQL Backups in Bootstrap & Setup Doc Verification Report

**Phase Goal:** A GCP project rebuilt from `scripts/bootstrap-gcp.sh` comes up with Cloud SQL daily automated backups turned on, and `docs/CLOUD-RUN-SETUP.md` tells the operator that bootstrap does this, how to verify it, and carries the same flag in its manual `create` fallback, so neither path can recreate the instance with backups off.
**Verified:** 2026-10-04T13:10:58Z
**Status:** human_needed
**Re-verification:** No (initial verification)

## Goal Achievement

Both repo-side creation paths now carry `--backup-start-time=10:00`. `git grep "sql instances create"` outside `.planning/` finds exactly two invocations, the script's section 7 (line 122) and the doc's edition row (line 584), and both carry the flag. No third path exists. What is left is runtime confirmation against a real GCP project, which this verification may not perform.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC-1 / OPS-19 / D-01: the section 7 create command is exactly seven lines, the five original flags unchanged and in order, then `--backup-start-time=10:00`, then `--project` last; `bash -n` exits 0 | ✓ VERIFIED | The plan's Task 1 chain, re-run by the verifier, printed `TRACER_OK` (exact seven-line block match). `bash -n scripts/bootstrap-gcp.sh` exit 0. The diff shows only the flag line and a 3-line comment above the command, not inside the continuation chain. |
| 2 | D-01: no backup flag other than `--backup-start-time=10:00` (no retention, location or PITR flag) | ✓ VERIFIED | `grep -iE "backup\|retained\|point-in-time\|enable-bin-log\|retention\|pitr"` on the script hits only the comment lines 119-121 and the flag line 127 |
| 3 | SC-2 / D-02: the A-2 Cloud SQL table row lists `--edition=ENTERPRISE` and `--backup-start-time=10:00` (daily, default 7 retained) | ✓ VERIFIED | `docs/CLOUD-RUN-SETUP.md:79` |
| 4 | SC-2 / D-02 / D-03 / DOC-24: the verify block sits after the ENTERPRISE note and before "After the script finishes". It gives the describe command, an excerpt with `enabled: true`, `startTime: '10:00'` and `retainedBackups: 7`, then `backups list` | ✓ VERIFIED | The plan's Task 2 chain, re-run, printed `DOC_OK`. It pins each command line, the excerpt lines at their exact indentation, and the line ordering I < V < D < A-3. |
| 5 | D-04: the verify block points `enabled: false` to Troubleshooting | ✓ VERIFIED | Line 106 has `[Troubleshooting](#troubleshooting)`, and the anchor resolves to `## Troubleshooting` at line 579 |
| 6 | D-05: a new row sits directly below the edition row with the patch command, and the patch command appears exactly once | ✓ VERIFIED | Line 585 is the row. `grep -c "gcloud sql instances patch futbold-db"` = 1. `DOC_OK` asserts P == E+1. |
| 7 | SC-3 / D-06: the edition row's manual create carries `--backup-start-time=10:00` | ✓ VERIFIED | Line 584 has the exact pinned string `...--region=us-central1 --backup-start-time=10:00 --project="${PROJECT_ID}"` |
| 8 | D-07: one "negligible" cost line, no dollar figure, CLOUD-RUN-COST.md byte-identical | ✓ VERIFIED | Line 108. Added lines matching `restor\|\$[0-9]` = 0. `git diff --quiet 01074905 HEAD -- docs/CLOUD-RUN-COST.md` gives no diff. |
| 9 | SC-4 / D-09: doc-links (and identity-scrub) green in a clean throwaway worktree | ✓ VERIFIED | The verifier ran its own `git worktree add --detach` at 096a7891 (0 porcelain lines): `Results: 6 passed, 0 failed` (exit 0) and `Results: 45 passed, 0 failed` (exit 0). The worktree was removed and the count is back to 1. |
| 10 | Phase scope: only the two files changed under scripts/, docs/, .github/; no suite, guard or workflow added | ✓ VERIFIED | `git diff --name-only 01074905 HEAD -- scripts docs .github frontend backend` lists only `docs/CLOUD-RUN-SETUP.md` and `scripts/bootstrap-gcp.sh` |
| 11 | Adjacency: the same literal `--backup-start-time=10:00` appears in the script, the A-2 row, the manual create and the patch row; the excerpt's `startTime: '10:00'` agrees | ✓ VERIFIED | grep: script:127, doc:79, 584, 585; the excerpt has `startTime: '10:00'` |
| 12 | Empty edge: the block says the first backup comes after the next 10:00 UTC window (up to ~24h) and that an empty list until then is expected | ✓ VERIFIED | Line 100. Precision caveat in IN-01 (window ~4h, so up to ~28h), but it is advisory and the D-03 wording is locked. |
| 13 | Ordering edge: describe comes before list, and the pointer and cost line follow both | ✓ VERIFIED | Lines 87 < 103 < 106 < 108 (`DOC_OK` ordering asserts) |
| 14 | Idempotency edge: the script has no describe-then-patch path, the doc sends an existing instance to the patch row, and the new row never says re-run bootstrap | ✓ VERIFIED | The script runs under `set -euo pipefail` (line 2) and has non-idempotent `service-accounts create` at line 40. The new row's fix is export (optional), then patch, then "re-run the A-2 describe check". It never says re-run bootstrap. (The pre-existing edition row and line 69 do imply re-runnability: see WR-01 below.) |
| 15 | Concurrency/interruption edge: the backup setting rides in the single create call, so an interrupted bootstrap cannot leave its instance with backups off | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Repo side proven: one `gcloud sql instances create` call, no follow-up backup command. Server-side atomicity of the create request is runtime GCP behavior that no test exercises; routed to human verification. |

**Score:** 14/15 truths verified (1 present, behavior-unverified)

### Prohibitions

| Prohibition | Tier | Disposition | Evidence |
|-------------|------|-------------|----------|
| No retention/PITR/location/Backup-and-DR flag | test | ✓ verified (verifier-executed check; no durable guard by design, CLAUDE.md rule 1) | `TRACER_OK` includes `grep -cE 'retained-backups\|point-in-time\|backup-location'` = 0 |
| No test/guard/CI step added | test | ✓ verified | Scope diff: no file under `scripts/__tests__/` or `.github/` changed |
| No dollar figure; COST.md untouched | test | ✓ verified | Truth 8 |
| No restore documentation | test | ✓ verified | Added lines matching `restor` = 0. The only `restor` in the doc (line 590, "restores it") predates the phase and is about min-instances. |
| No mutating gcloud run during execution | judgment | ⚠️ flagged: unverified-prohibition, human review recommended | Non-authoritative LLM judgment says it was respected (SUMMARY and the two-text-file diff), but repo state cannot prove it |
| No real project id/number/connection name in the doc | test | ✓ verified | Every added command uses `${PROJECT_ID}`. identity-scrub.test.sh is 45/0 in the clean worktree. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/bootstrap-gcp.sh` | Section 7 create with `  --backup-start-time=10:00 \` before `--project`, comment above | ✓ VERIFIED | Line 127; comment at 119-121, outside the continuation chain |
| `docs/CLOUD-RUN-SETUP.md` | A-2 row, `**Verify automated backups.**` block, patch row, flag in manual create | ✓ VERIFIED | Lines 79, 83-108, 584, 585 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| A-2 Cloud SQL row | script section 7 | literal `--backup-start-time=10:00` | WIRED | Identical literal at doc:79 and script:127 |
| Verify block `enabled: false` pointer | new Troubleshooting patch row | `[Troubleshooting](#troubleshooting)` + row below the edition row | WIRED | Anchor resolves (line 579); the row at 585 has the `enabled: false` symptom |
| Edition row manual create | script section 7 | flag parity | WIRED | Line 584 has the pattern `--region=us-central1 --backup-start-time=10:00 --project=` |

### Data-Flow Trace (Level 4)

N/A: the phase changes a shell script and a doc and renders no dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Script parses | `bash -n scripts/bootstrap-gcp.sh` | exit 0 | ✓ PASS |
| Exact create block + A-2 row + no extra backup flag | Plan Task 1 chain (re-run by verifier) | `TRACER_OK` | ✓ PASS |
| Doc pins, ordering, no restore/dollar, COST.md unchanged | Plan Task 2 chain (re-run by verifier) | `DOC_OK` | ✓ PASS |
| Doc links in clean worktree | `bash scripts/__tests__/doc-links.test.sh` in a detached worktree at HEAD | `Results: 6 passed, 0 failed`, exit 0 | ✓ PASS |
| Identity scrub in clean worktree | `bash scripts/__tests__/identity-scrub.test.sh` (same worktree) | `Results: 45 passed, 0 failed`, exit 0 | ✓ PASS |
| Fresh rebuild yields `enabled: true` | live `bootstrap-gcp.sh` + describe | not run (mutating) | ? SKIP: human verification |

### Probe Execution

Step 7c: no probes declared. The phase plan names no `probe-*.sh`, and it is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| OPS-19 | 114-01 | A bootstrap rebuild gives Cloud SQL daily automated backups (`--backup-start-time=10:00`, default 7 retained) | ✓ SATISFIED (repo side); live rebuild is a human item | Truths 1, 2, 11 |
| DOC-24 | 114-01 | The setup doc says bootstrap turns backups on, gives verify via describe/list, and puts the same flag in the manual create | ✓ SATISFIED | Truths 3-7, 11-14 |

No orphaned requirements: REQUIREMENTS.md maps only OPS-19 and DOC-24 to Phase 114, and both are claimed by 114-01.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (added lines in both files) | n/a | TBD/FIXME/XXX/TODO/HACK | none | No debt markers in the phase's added lines |
| `docs/CLOUD-RUN-SETUP.md` | 584, 69 | WR-01: the edition row's Fix still opens "re-run it", and line 69 says "idempotent re-runs are safe for most steps"; under `set -euo pipefail` a re-run aborts at line 40 (service account exists) | ⚠️ Warning | Pre-existing text, and the plan said to change nothing else in that row. It does **not** break the goal: a re-run either aborts before creating anything or creates the instance with the flag, so neither path yields backups off. It is a dead-end instruction for the operator. Disposition is still `open`. |
| `docs/CLOUD-RUN-SETUP.md` | 100 | IN-01: "up to about 24 hours" vs a ~4h backup window | ℹ️ Info | D-03 locked the wording. `describe` stays the authoritative signal. |

### Human Verification Required

### 1. Live fresh rebuild (optional confidence check)

**Test:** WHERE: a throwaway GCP project, never the live one. From the repo root, with `PROJECT_ID`/`GITHUB_REPO`/`APEX_DOMAIN` exported, run `bash scripts/bootstrap-gcp.sh`. Then run `gcloud sql instances describe futbold-db --format="yaml(settings.backupConfiguration)" --project="${PROJECT_ID}"`, and after the next 10:00 UTC window, `gcloud sql backups list --instance=futbold-db --project="${PROJECT_ID}"`. Delete the project afterwards.
**Expected:** `enabled: true`, `startTime: '10:00'`, `retainedBackups: 7`, and one backup listed after the first window. This also covers truth 15 (the backup config is present from the moment the instance exists).
**Why human:** Verification may not run mutating gcloud. The existing evidence is the gcloud SDK 569.0.0 source read in 114-REVIEW.md (`--backup-start-time` sets `enabled = True` on the create and patch paths) and the operator's own 2026-10-04 patch with the same flag and value. You may accept that evidence as sufficient and skip this item.

### 2. Operator read-through of A-2 and Troubleshooting, plus WR-01/IN-01 disposition

**Test:** WHERE: `docs/CLOUD-RUN-SETUP.md` §A-2 (about lines 69-110) and `## Troubleshooting` (about lines 579-586). Read them as an operator rebuilding from scratch.
**Expected:** The text is clear and correct. Decide WR-01 and IN-01: fix them in the one allowed gap-closure round, or record them as named residuals (CLAUDE.md calibration rule 2).
**Why human:** SUMMARY coverage D3 is `human_judgment: true`, and both review findings are still `open`.

### 3. Judgment-tier prohibition: no live mutating gcloud during execution

**Test:** Confirm that no `bootstrap-gcp.sh`, `sql instances create` or `sql instances patch` was run against a live project during phase execution.
**Expected:** The operator confirms this.
**Why human:** This is an unverified prohibition and human review is recommended. Repo state cannot prove what ran against GCP.

### Gaps Summary

No blocking gaps. All four ROADMAP success criteria and 14 of 15 plan truths are verified against the code. I re-ran the plan's own deterministic verify chains myself, and ran the D-09 suites in my own clean throwaway worktree. Both creation paths in the repo carry the backup flag, and no third path exists. The status is `human_needed` because:

- the goal's runtime claim, a rebuilt project actually coming up with `enabled: true`, cannot be exercised without mutating GCP;
- one interruption-atomicity truth is present but behavior-unverified;
- the single judgment-tier prohibition needs human sign-off.

WR-01 is a real but pre-existing doc inaccuracy. It sits next to this phase's edit, but it cannot cause a backups-off instance. It is a warning for the operator to dispose of, not a blocker.

---

_Verified: 2026-10-04T13:10:58Z_
_Verifier: Claude (gsd-verifier)_
