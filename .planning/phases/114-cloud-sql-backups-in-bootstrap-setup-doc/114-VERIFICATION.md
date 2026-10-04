---
phase: 114-cloud-sql-backups-in-bootstrap-setup-doc
verified: 2026-10-04T14:41:49Z
status: human_needed
score: 14/15 must-haves verified
covered_files:
  - .planning/phases/114-cloud-sql-backups-in-bootstrap-setup-doc/114-01-PLAN.md
  - .planning/phases/114-cloud-sql-backups-in-bootstrap-setup-doc/114-01-SUMMARY.md
  - docs/CLOUD-RUN-SETUP.md
  - scripts/bootstrap-gcp.sh
covered_digest: "v2:sha256:f961616cff4dc3d8c49e9e0940d3bacbb4197a46f8d014342db8ae70c6d17355"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 14/15
  reason: "Prior report went stale: docs/CLOUD-RUN-SETUP.md changed in 624ed061 (WR-01, IN-01 fixes)"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  review_findings_closed:
    - "WR-01: no text tells the operator to re-run bootstrap-gcp.sh to recover; A-2 intro says it is not re-runnable; edition row leads with the manual create (624ed061)"
    - "IN-01: first-backup wait now reads roughly 28 hours, block still carries 10:00 UTC and 24 hours (624ed061)"
behavior_unverified_items:
  - truth: "DOC-24 concurrency and interruption edge: the backup setting rides inside the single create call, so an interrupted bootstrap cannot leave an instance it created with backups off"
    test: "On a throwaway GCP project, run bootstrap-gcp.sh (or only its section 7 create) and immediately describe the instance once it exists, before any later step runs"
    expected: "settings.backupConfiguration.enabled is true from the moment the instance exists; there is no window where it reads false"
    why_human: "The repo side is structurally proven (one create call, no follow-up command), but whether Cloud SQL applies the backup config atomically with instance creation is server-side runtime behavior no repo test can exercise"
human_verification:
  - test: "WHERE: a throwaway GCP project (never the live futbold project), terminal at repo root with PROJECT_ID/GITHUB_REPO/APEX_DOMAIN exported. Run `bash scripts/bootstrap-gcp.sh`, then `gcloud sql instances describe futbold-db --format=\"yaml(settings.backupConfiguration)\" --project=\"${PROJECT_ID}\"`; after the next backup window (opens 10:00 UTC), `gcloud sql backups list --instance=futbold-db --project=\"${PROJECT_ID}\"`. Delete the project afterwards."
    expected: "describe shows enabled: true, startTime: '10:00', retainedBackups: 7; backups list shows one backup after the first window. Optional: skip if the 2026-10-04 operator patch with the same flag/value plus the SDK source read (114-REVIEW.md) is accepted as sufficient evidence."
    why_human: "Phase goal is about a rebuilt GCP project; verification may run no mutating gcloud command, so no end-to-end rebuild was exercised"
  - test: "WHERE: docs/CLOUD-RUN-SETUP.md, the A-2 intro sentence (line 69), the 'Verify automated backups.' block (lines 83-108) and the Troubleshooting rows (lines 584-585). Read them end to end as an operator rebuilding from scratch."
    expected: "Operator learns bootstrap turns backups on and is not re-runnable, can verify with describe then backups list, understands an empty list for up to roughly 28 hours is not a fault, and has a working manual-create and patch path. No WR-01/IN-01 decision is needed; both were fixed in 624ed061."
    why_human: "Operator-facing clarity (SUMMARY coverage D3 is human_judgment: true)"
  - test: "Judgment-tier prohibition: confirm no mutating gcloud command (bootstrap-gcp.sh, sql instances create/patch) was run against a live project during phase execution"
    expected: "Operator confirms; the only live change was the operator's own 2026-10-04 patch, which predates and is out of scope for this phase"
    why_human: "Non-authoritative LLM judgment only: SUMMARY states no live gcloud was run and the commit diffs contain only two text files, but repo state cannot prove what was executed against GCP (unverified-prohibition, human review recommended)"
---

# Phase 114: Cloud SQL Backups in Bootstrap & Setup Doc Verification Report

**Phase Goal:** A GCP project rebuilt from `scripts/bootstrap-gcp.sh` comes up with Cloud SQL daily automated backups turned on, and `docs/CLOUD-RUN-SETUP.md` tells the operator that bootstrap does this, how to verify it, and carries the same flag in its manual `create` fallback, so neither path can recreate the instance with backups off.
**Verified:** 2026-10-04T14:41:49Z
**Status:** human_needed
**Re-verification:** Yes. The prior report (2026-10-04T13:10:58Z, human_needed, 14/15) went stale when 624ed061 edited `docs/CLOUD-RUN-SETUP.md` to fix review findings WR-01 and IN-01. Every must-have was re-checked at HEAD `2d23e417`.

## Goal Achievement

Both repo-side creation paths carry `--backup-start-time=10:00`. Outside `.planning/`, `git grep "sql instances create"` finds two invocations: the script's section 7 (line 122) and the doc's edition row (line 584). Both carry the flag. Line 585 only mentions `create` in its Cause cell, and `scripts/bootstrap-gcp.sh:120` is a comment. The 624ed061 edits changed three lines of prose (doc lines 69, 101 and 584). They removed no pinned string, and the plan's `DOC_OK` chain still passes. `scripts/bootstrap-gcp.sh` has not changed since `be85650b`.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC-1 / OPS-19 / D-01: the section 7 create is exactly seven lines: the five original flags unchanged and in order, then `--backup-start-time=10:00`, then `--project` last. `bash -n` exits 0. | ✓ VERIFIED | I re-ran the plan's Task 1 chain (PLAN line 275) and it printed `TRACER_OK`, with the echoed block equal to the pinned seven-line string. `bash -n scripts/bootstrap-gcp.sh` printed `BASH_N_OK`. |
| 2 | D-01: no backup flag besides `--backup-start-time=10:00` | ✓ VERIFIED | Inside `TRACER_OK`, `grep -cE 'retained-backups\|point-in-time\|backup-location'` on the script = 0 |
| 3 | SC-2 / D-02: the A-2 Cloud SQL row lists `--edition=ENTERPRISE` and `--backup-start-time=10:00` (daily, default 7 retained) | ✓ VERIFIED | `docs/CLOUD-RUN-SETUP.md:79`, also asserted in `TRACER_OK` |
| 4 | SC-2 / D-02 / D-03 / DOC-24: the verify block sits between the ENTERPRISE note and "After the script finishes". It has the describe command, an excerpt showing `enabled: true` / `startTime: '10:00'` / `retainedBackups: 7`, then `backups list`. | ✓ VERIFIED | I re-ran the plan's Task 2 chain (PLAN line 346, extracted verbatim, no `&amp;` encoding) after 624ed061 and it printed `DOC_OK`. It pins each command line, the excerpt indentation, and the I < V < DESC < LIST < D < A-3 ordering. |
| 5 | D-04: the verify block points `enabled: false` to Troubleshooting | ✓ VERIFIED | Line 106 links `[Troubleshooting](#troubleshooting)`, which resolves to `## Troubleshooting` at line 579 |
| 6 | D-05: a new row sits directly below the edition row with the patch command, and the patch command appears exactly once | ✓ VERIFIED | Line 585. `DOC_OK` asserts that the patch appears once and that P == E+1, i.e. 585 == 584+1. |
| 7 | SC-3 / D-06: the edition row's manual create carries `--backup-start-time=10:00` | ✓ VERIFIED | The exact pinned create string appears once, on line 584. After WR-01 the row leads with it ("so create the instance manually: ..."). |
| 8 | D-07: one "negligible" cost line, no dollar figure, CLOUD-RUN-COST.md byte-identical | ✓ VERIFIED | Line 108. `DOC_OK` asserts negligible == 1 in the block, `restor\|\$[0-9]` == 0 in added lines, and `git diff --quiet 01074905 -- docs/CLOUD-RUN-COST.md` |
| 9 | SC-4 / D-09: doc-links and identity-scrub are green in a clean throwaway worktree | ✓ VERIFIED | Working tree had 0 porcelain lines at HEAD `2d23e417`. I ran PLAN line 395's chain myself; it creates `git worktree add --detach "$(mktemp -d)/check" HEAD`. Output was `Results: 6 passed, 0 failed\|Results: 45 passed, 0 failed` and `CLEAN_WORKTREE_OK`, and the worktree was removed (list back to 1 entry). |
| 10 | Phase scope: only the two files changed under scripts/, docs/, .github/; no suite, guard or workflow was added | ✓ VERIFIED | PLAN line 397's chain printed `docs/CLOUD-RUN-SETUP.md scripts/bootstrap-gcp.sh` and `SCOPE_OK`. 624ed061 touched only `docs/CLOUD-RUN-SETUP.md`. |
| 11 | Adjacency: the same literal `--backup-start-time=10:00` appears in the script, the A-2 row, the manual create and the patch row | ✓ VERIFIED | The literal is at script:127 and doc:79, 584 and 585, and the excerpt reads `startTime: '10:00'` |
| 12 | Empty edge: the block says the first backup comes after the 10:00 UTC window and that an empty list until then is expected | ✓ VERIFIED | Line 101 (IN-01 fix): "opens at 10:00 UTC and lasts a few hours, so allow up to about 24 hours plus that window (roughly 28 hours) ... lists no backups, which is expected and not a fault". `DOC_OK` confirms `10:00 UTC` and `24 hours` are still in the block, as D-03 requires. |
| 13 | Ordering edge: describe comes before list, and the pointer and cost line follow both | ✓ VERIFIED | Lines 87 < 103 < 106 < 108, with ordering asserted by `DOC_OK` |
| 14 | Idempotency edge: the script has no describe-then-patch path, the doc sends an existing instance to the patch row, and nothing tells the operator to re-run bootstrap | ✓ VERIFIED | Fixed by 624ed061 (this was the residual WR-01 noted in the prior run). Line 69 now says the script "is **not** re-runnable ... stops at the first resource that already exists (the service accounts in step 4)". That matches the script: `set -euo pipefail` at line 2, an idempotent `services enable` in section 3, and a non-idempotent `service-accounts create` at line 40 under `# ── 4.`. Line 584 says "a re-run stops at step 4 ... so create the instance manually". The other re-run mentions are unrelated: line 54 (re-run the A-1 export block), 255 (re-run A-1's export block), 277 (re-run deploy-cloudrun.sh's backend steps), 575 (re-run the deploy script for rotation), and 585 ("re-run the A-2 describe check"). |
| 15 | Concurrency/interruption edge: the backup setting rides inside the single create call, so an interrupted bootstrap cannot leave its instance with backups off | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Repo side proven: one `gcloud sql instances create` call and no follow-up backup command. Whether the server applies the config atomically is runtime GCP behavior with no test. Routed to human verification. |

**Score:** 14/15 truths verified (1 present, behavior-unverified)

### Review Findings Closure (624ed061)

| Finding | Prior state | Now | Evidence |
|---------|-------------|-----|----------|
| WR-01: the doc implied bootstrap is re-runnable ("idempotent re-runs are safe", "re-run it") | open, Warning | fixed | `grep -n -iE "re-?run"` lists no remaining instruction to re-run `bootstrap-gcp.sh` (see truth 14). The claim "stops at step 4" matches the script's section numbering. The disposition file records `fixed`, source 624ed061. |
| IN-01: "up to about 24 hours" understated the wait | open, Info | fixed | Line 101 reads "roughly 28 hours", and the D-03 strings `10:00 UTC` and `24 hours` remain |

### Prohibitions

| Prohibition | Tier | Disposition | Evidence |
|-------------|------|-------------|----------|
| No retention/PITR/location/Backup-and-DR flag | test | ✓ verified (verifier-executed; no durable guard by design, CLAUDE.md rule 1) | `TRACER_OK` |
| No test/guard/CI step added | test | ✓ verified | `SCOPE_OK`; nothing under `scripts/__tests__/` or `.github/` changed |
| No dollar figure; COST.md untouched | test | ✓ verified | `DOC_OK` (truth 8) |
| No restore documentation | test | ✓ verified | `DOC_OK` asserts `restor` == 0 in lines added since base 01074905, which includes the 624ed061 lines |
| No mutating gcloud run during execution | judgment | ⚠️ flagged: unverified-prohibition, human review recommended | A non-authoritative LLM judgment says it was respected (SUMMARY, plus text-only diffs in be85650b, 8505d930 and 624ed061), but repo state cannot prove it. This verifier ran no gcloud command. |
| No real project id/number/connection name in the doc | test | ✓ verified | Every command uses `${PROJECT_ID}`, and identity-scrub was 45/0 in the clean worktree |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/bootstrap-gcp.sh` | Section 7 create with `  --backup-start-time=10:00 \` before `--project`, comment above | ✓ VERIFIED | Line 127, with the comment at 119-121. Unchanged since be85650b. |
| `docs/CLOUD-RUN-SETUP.md` | A-2 row, `**Verify automated backups.**` block, patch row, flag in the manual create | ✓ VERIFIED | Lines 79, 83-108, 584 and 585, re-pinned by `DOC_OK` after 624ed061 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| A-2 Cloud SQL row | script section 7 | literal `--backup-start-time=10:00` | WIRED | doc:79 and script:127 |
| Verify block `enabled: false` pointer | Troubleshooting patch row | `[Troubleshooting](#troubleshooting)` + row 585 | WIRED | The anchor resolves (line 579) |
| Edition row manual create | script section 7 | flag parity | WIRED | Line 584 has the exact pinned string |

### Data-Flow Trace (Level 4)

N/A. The phase changes a shell script and a doc and renders no dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Script parses | `bash -n scripts/bootstrap-gcp.sh` | exit 0 | ✓ PASS |
| Exact create block + A-2 row + no extra backup flag | PLAN line 275 chain | `TRACER_OK` | ✓ PASS |
| Doc pins, ordering, no restore/dollar, COST.md unchanged (post-624ed061) | PLAN line 346 chain | `DOC_OK` | ✓ PASS |
| doc-links + identity-scrub in clean worktree | PLAN line 395 chain at HEAD 2d23e417 | `6 passed, 0 failed` / `45 passed, 0 failed`, `CLEAN_WORKTREE_OK` | ✓ PASS |
| Scope | PLAN line 397 chain | `SCOPE_OK` | ✓ PASS |
| Fresh rebuild yields `enabled: true` | live `bootstrap-gcp.sh` + describe | not run (mutating) | ? SKIP: human verification |

### Probe Execution

Step 7c: no probes declared. The plan names no `probe-*.sh`, and this is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| OPS-19 | 114-01 | Bootstrap rebuild gives daily automated backups (`--backup-start-time=10:00`, default 7 retained) | ✓ SATISFIED on the repo side; the live rebuild is human item 1 | Truths 1, 2, 11 |
| DOC-24 | 114-01 | The setup doc says bootstrap turns backups on, gives describe/list verification, and puts the same flag in the troubleshooting manual create | ✓ SATISFIED | Truths 3-7, 11-14 |

No orphaned requirements. REQUIREMENTS.md maps only OPS-19 and DOC-24 to Phase 114 (lines 42-43), and 114-01 claims both.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| both files (lines added since 01074905) | n/a | TBD/FIXME/XXX/TODO/HACK | none | grep of the added lines found 0 matches |

The prior run's WR-01 warning and IN-01 info rows are closed (see Review Findings Closure).

### Human Verification Required

### 1. Live fresh rebuild (optional confidence check)

**Test:** WHERE: a throwaway GCP project, never the live one. From the repo root, export `PROJECT_ID`/`GITHUB_REPO`/`APEX_DOMAIN` and run `bash scripts/bootstrap-gcp.sh`. Then run `gcloud sql instances describe futbold-db --format="yaml(settings.backupConfiguration)" --project="${PROJECT_ID}"`. After the first backup window, run `gcloud sql backups list --instance=futbold-db --project="${PROJECT_ID}"`. Delete the project afterwards.
**Expected:** `enabled: true`, `startTime: '10:00'` and `retainedBackups: 7`, then one backup listed. This also covers truth 15.
**Why human:** Verification may not run a mutating gcloud command. You can accept the SDK source read in 114-REVIEW.md plus the operator's 2026-10-04 patch with the same flag as sufficient evidence instead.

### 2. Operator read-through of A-2 and Troubleshooting

**Test:** WHERE: `docs/CLOUD-RUN-SETUP.md`: the A-2 intro (line 69), the verify block (lines 83-108), and the Troubleshooting rows (lines 584-585). Read them as an operator rebuilding from scratch.
**Expected:** The text is clear and correct. No WR-01/IN-01 decision is needed, because both were fixed in 624ed061.
**Why human:** SUMMARY coverage D3 is `human_judgment: true`.

### 3. Judgment-tier prohibition: no live mutating gcloud during execution

**Test:** Confirm that no `bootstrap-gcp.sh`, `sql instances create` or `sql instances patch` call from this phase's execution reached a live project.
**Expected:** The operator confirms.
**Why human:** Unverified prohibition. Repo state cannot prove what ran against GCP.

### Gaps Summary

No gaps. All four ROADMAP success criteria and 14 of the 15 plan truths are verified at HEAD `2d23e417`. I re-ran every plan `<automated>` chain myself (`TRACER_OK`, `DOC_OK`, `CLEAN_WORKTREE_OK`, `SCOPE_OK`). The 624ed061 edits broke no must-have, and they closed both review findings (WR-01, IN-01) that the prior run had left open.

The status stays `human_needed` for three reasons:

- The live-rebuild claim cannot be exercised without mutating GCP.
- One interruption-atomicity truth is present but behavior-unverified.
- The judgment-tier no-live-mutation prohibition needs sign-off.

---

_Verified: 2026-10-04T14:41:49Z_
_Verifier: Claude (gsd-verifier)_
