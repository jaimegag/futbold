---
phase: 129-security-baseline-review-policy
plan: 04
subsystem: security
tags: [seed-001, gcp-identity, history-inventory, go-no-go, labels-only]

requires:
  - phase: 129-01
    provides: "local/seed-001-values.txt, local/129-value-gate.sh, local/129-pre-phase/ snapshot"
  - phase: 129-03
    provides: "scan baseline committed in the phase directory (no real value in it)"
provides:
  - "129-SEED-001-ASSESSMENT.md: labels-only inventory of 13 GCP identity values in HEAD and history, with recreate and re-run commands, discovery counts, unmeasured GitHub-side list, options table, written go/no-go and no-rewrite proof"
  - "One pointer line under SEED-001 Related; SEED-001 stays dormant"
affects: [133-milestone-close]

plan_head_before: ae93974fd74c7af28d9872b6c46fe4739157b553
plan_head_after: f1faaa093ad41f8872742d6484093c9ebf89a061

actuals:
  tokens: 11800
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Labels-only doc whose commands read an untracked values file and print labels, counts and paths"

key-files:
  created:
    - .planning/phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md
  modified:
    - .planning/seeds/SEED-001-gcp-identity-history-scrub.md

key-decisions:
  - "Decision: NO-GO — going public is fine as-is for the 13 identifiers, subject to a seven-item precondition list; no remedy in the Options table earns its cost"
  - "Measured at commit ae93974fd74c7af28d9872b6c46fe4739157b553 and kept there; the inventory check recomputes every label against that sha"
  - "SQL_INSTANCE, WIF_POOL and WIF_PROVIDER keep their rows but are noted as bootstrap-default literals; SQL_CONNECTION is the identity-bearing row for the Cloud SQL class"

requirements-completed: [SEC-04]

coverage:
  - id: D1
    description: "Labels-only inventory of every real GCP identity value (13 labels, all five SEED-001 classes) with HEAD file count, sorted HEAD paths, history commit count and the 2026-08-22 baseline beside the re-measured figures"
    requirement: SEC-04
    verification:
      - kind: other
        ref: "Task 2 verify 1: INVENTORY <label>: PASS for all 13 labels, paths sorted (re-run after the final commit: 13 PASS)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Discovery P1 to P8 recorded by counts with exclusions, and the GitHub-side surfaces listed unmeasured"
    requirement: SEC-04
    verification:
      - kind: other
        ref: "Task 2 verify 2 prints INVENTORY-SECTIONS-OK"
        status: pass
    human_judgment: false
  - id: D3
    description: "Options table (four remedies plus three combinations) and one written go/no-go with a numbered precondition list"
    requirement: SEC-04
    verification:
      - kind: other
        ref: "Task 3 verify 1: option rows, exactly one Decision line, preconditions, seed pointer, seed still dormant"
        status: pass
    human_judgment: true
    rationale: "Whether NO-GO is the right call for this repository, and the rough hour estimates, are operator judgment no test asserts"
  - id: D4
    description: "No history rewrite and no real value added anywhere in the phase"
    requirement: SEC-04
    verification:
      - kind: other
        ref: "NO-REWRITE: PASS and PHASE-VALUE-CHECK: PASS after the final task commit; VALUE-GATE: clean before every commit"
        status: pass
      - kind: integration
        ref: "bash scripts/__tests__/doc-links.test.sh in a clean worktree at f1faaa09"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-10-24
status: complete
---

# Phase 129 Plan 04: SEED-001 Assessment Summary

**Labels-only inventory of 13 GCP identity values across HEAD and git history, a four-option (plus combinations) comparison, and a written NO-GO: going public is fine as-is, with seven preconditions to check before the visibility flip.**

## Performance

- **Duration:** about 25 min
- **Completed:** 2026-10-24
- **Tasks:** 3 (one tracer, two auto)
- **Files:** 1 created, 1 modified (tracked); the values file stayed untracked and unchanged

## Accomplishments

- `129-SEED-001-ASSESSMENT.md` holds the inventory by label only, with the exact lines `Measured at commit: ae93974fd74c7af28d9872b6c46fe4739157b553`, `Measured on: 2026-10-24` and `History scope: git log --all — 22 local branches, 2 remote-tracking refs, 42 tags (D-09)`. It documents how to recreate `local/seed-001-values.txt` and gives two copy-paste blocks that re-run every count from it.
- All 13 labels re-measure exactly (13 PASS, paths in C-locale order). The union of files holding any value is 116 at the measured commit (101 under `.planning/milestones/`, 7 outside `.planning/`).
- Task 2 discovery (P1 to P8) found no identifier missing from the values file, so no label was added and the file and gate are unchanged. P7 found no bucket.
- The doc records the Options table, one Decision line and the preconditions, and ends with the no-rewrite proof and the snapshot fingerprints.

## Decision (quoted)

> **Decision:** NO-GO — going public is fine as-is for these 13 identifiers, subject to the preconditions below; no remedy in the Options table earns its cost.

Basis: every value is an identifier, nothing stored authenticates (Workload Identity Federation, provider pinned to this repository), and the rewrite is the costliest row while GitHub's own page says forks, cached views and pull-request references survive it. The preconditions (re-run the inventory, confirm no credential, confirm the WIF condition and no user-managed keys, confirm no world-open Cloud SQL network, read the GitHub-side surfaces by hand, a fallback ladder, and flip only after) let Phase 133 and a later milestone execute without re-deciding.

## Inventory counts (labels and counts only)

| Label | HEAD files | History commits | 2026-08-22 baseline |
|---|---|---|---|
| PROJECT_ID | 77 | 104 | 97 |
| PROJECT_NUMBER | 19 | 27 | 23 |
| SA_COMPUTE_DEFAULT | 1 | 3 | not measured |
| SA_DEPLOYER | 10 | 16 | not measured |
| SA_RUNTIME | 11 | 17 | not measured |
| SQL_INSTANCE | 81 | 101 | not measured |
| SQL_CONNECTION | 32 | 47 | not measured |
| AR_PATH | 13 | 18 | not measured |
| RUN_HOST_BACKEND | 1 | 3 | not measured |
| RUN_HOST_BACKEND_PN | 2 | 4 | not measured |
| RUN_HOST_FRONTEND_PN | 2 | 4 | not measured |
| WIF_POOL | 16 | 26 | not measured |
| WIF_PROVIDER | 16 | 24 | not measured |

The counts overlap (a contained value is counted on its own string) and are not additive.

## Discovery counts (distinct candidates; HEAD / history / real / synthetic / excluded)

P1 4/8/6/2/0, P2 3/3/1/2/0, P3 2/2/1/1/0, P4 3/3/1/2/0, P5 2/3/2/1/0, P6 4/7/3/4/0, P7 0/0/0/0/0, P8 8/9/2/1/6. Labels added in this plan: none.

## Task Commits

1. **Task 1 (tracer): PROJECT_ID end to end** - `7c54a522` (docs)
2. **Task 2: full inventory and discovery** - `a007a420` (docs)
3. **Task 3: options, go/no-go, no-rewrite proof, seed pointer** - `f1faaa09` (docs)

**VALUE-GATE lines printed before each commit:** `VALUE-GATE: clean (13 values checked)` before Task 1, Task 2 and Task 3 (and again, by the same gate run, before the SUMMARY commit).

## Verification results

- Tracer gate: Task 1 `<verify>` is automated-only and re-ran green (`INVENTORY PROJECT_ID: PASS`, `TRACER-DOC-OK`), so expansion proceeded. The re-run block, executed as written, printed the same PROJECT_ID counts as the Inventory row. `grep -ciFf` of the needles against the doc printed 0.
- Task 2: 13 of 13 `INVENTORY <label>: PASS`, no `PATHS-UNSORTED`, `INVENTORY-SECTIONS-OK`.
- Task 3 (pre-commit): option rows, exactly one Decision line, one Question line, 7 preconditions, `## No history rewrite (SEC-04)`, seed pointer present, `status: dormant`. After the commit the seed diff against the pre-phase HEAD is `1 added, 0 removed`.
- **Post-commit, after the final task commit (`f1faaa09`):** `pre-phase commits missing: 0; tags: same; pre-phase HEAD is ancestor: yes` then `NO-REWRITE: PASS`; `phase-added lines with a real value: 0; phase-directory files containing a real value: 0` then `PHASE-VALUE-CHECK: PASS`.
- **Clean-worktree doc-links at `f1faaa09`:** `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. The throwaway worktree was removed; `git worktree list` shows one entry.
- No `git filter-repo`, `filter-branch`, push, tag move, rebase or mutating `gcloud` command was run. `git-filter-repo` was only checked for (`command -v`, not installed). Three public documentation pages (GitHub sensitive-data removal, GCP service-account undelete, GCP project management) were read with `curl` for the options table; no `gh` call was made (D-10).

## Deviations from Plan

None - plan executed exactly as written. Two notes that are not deviations:

- The Task 3 pre-commit run of the seed-diff check used `$1>=0` because the pointer line was still uncommitted (the plan's `>=1` form compares committed history and passes after the commit, which it did).
- Two wording claims in the doc about which labels contain PROJECT_NUMBER were softened before commit, because the discovery mapping did not support them (the WIF ids are bare ids; only the two PN-form Cloud Run hosts contain the number).

## Issues Encountered

None.

## Known Stubs

None. The assessment contains no placeholder text; `(none)` appears nowhere because every label has at least one HEAD path.

## Threat Flags

None. T-129-10 (value disclosure), T-129-11 (history tampering) and T-129-12 (stale counts) are mitigated as planned: the gate ran before every commit, the no-rewrite and phase-wide value checks pass after the final commit, and the inventory check recomputes all 13 labels exactly.

## User Setup Required

None.

## Next Phase Readiness

Plan 04 is the last plan of Phase 129. The phase is ready for verification. Phase 133 closes the SEED-001 PROJECT.md bullet against the Decision line; SEED-001 itself stays `dormant` until then.

## Self-Check: PASSED

- FOUND: `.planning/phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md`
- FOUND: `.planning/seeds/SEED-001-gcp-identity-history-scrub.md` (one added line, `status: dormant`)
- FOUND commits `7c54a522`, `a007a420`, `f1faaa09` (all ancestors of HEAD)
