---
phase: 150-pre-flip-sweep-exposure-review
plan: 05
subsystem: infra
tags: [public-flip, seed-001, preconditions, read-only, counts-only]

requires:
  - phase: 150-pre-flip-sweep-exposure-review
    provides: Plans 01-04 (sweep, PUB-03 dispositions, secrets-based workflow, run deletion and counts)
provides:
  - SEED-001 precondition 7 record at HEAD b4e75499: preconditions 1 to 5 re-run and passing, counts only
  - make-public todo step 3 pointer to that record and to the PUB-01 sweep
  - untracked local/150/precond-summary.txt with every PRECOND count line

affects: [153]

actuals:
  tokens: 1400
  tasks: 2
  commits: 1
plan_head_before: b4e754995fd734061163baeb921d50e5a890ad7f
plan_head_after: a25314b4ffb6a02a36c17e36d253d2064253f29a

tech-stack:
  added: []
  patterns:
    - "Read-only precondition re-run: values only on argv or in shell variables, value-bearing output under gitignored local/150/, only count lines cross into tracked files"

key-files:
  created: []
  modified:
    - .planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md
    - .planning/todos/completed/2026-11-05-make-repo-public-with-license.md

key-decisions:
  - "PUB-02 / D-09: preconditions 1 to 5 pass at HEAD b4e75499; the record is the seed's second precondition section, headed (precondition 7)"
  - "The new section sits after the 2026-11-03 record's minors' data paragraph and before 'What is actually exposed', so that paragraph stays under its own record instead of being re-parented under the new heading"
  - "Two Google-managed system Workload Identity pools (`*.system.id.goog`, 0 providers, named by no IAM binding) are recorded as a count under item 3 and do not fail the precondition; Google creates them, so they stay in place (operator decision 2026-12-20)"

requirements-completed: [PUB-02]

duration: 40min
completed: 2026-12-20
status: complete
---

# Phase 150 Plan 05: SEED-001 precondition 7 record

**Preconditions 1 to 5 were re-run read-only against HEAD `b4e75499` and all pass; the seed now carries them as precondition 7.** Counts only; no value, name, repository slug or SHA list appears here. No frontend or backend code changed, so no test gate applies. Doc-links passed in a clean worktree (7 passed, 0 failed).

## Task 1: preconditions 1 and 2 (tracer, no commit, outputs under local/150/)

```
PRECOND-1 rewritten_labels=10 nonzero=0 kept_labels=3
PRECOND-1-KEPT (three lines, 88/110, 16/26, 16/24 head files / history commits)
PRECOND-1-DISCOVERY patterns=8 real_unmapped=0
PRECOND-1-OBJECTS zero_cells=42 of=42
PRECOND-1-CONTROL kept_gcp_obj_blobs=508
PRECOND-2 head_findings=0 blobs=9138 blob_findings=0 targeted_candidates=932 targeted_real=0
```

Discovery per pattern (HEAD / history candidates, real, synthetic, excluded): P1 5/9, 0, 9, 0; P2 5/5, 0, 5, 0; P3 2/2, 0, 2, 0; P4 3/3, 0, 3, 0; P5 2/3, 2 (the kept pool and provider), 1, 0; P6 6/9, 0, 9, 0; P7 0/0; P8 8/9, 0, 3, 6. The trivy control (a planted fake key in scratch) gave 1 finding. Targeted pass classes: 101 `${ENV}`, 31 Secret Manager, 157 local or test default, 578 docs, 65 code identifier, 0 real; no `token=` UUID link in HEAD or history.

## Task 2: preconditions 3 to 5 and the record (commit a25314b4)

```
PRECOND-3 provider_active=yes condition_pins_repo=yes issuer_github=yes pools=3 pools_with_provider=1 empty_pools=2 providers=1 wif_user_members=1 wif_user_members_other=0 other_wif_members_in_policies=0 user_keys=0,0,0
PRECOND-4 authorized_networks=0
PRECOND-5 issues=0 prs=0 releases=0
```

Run counts and the proof-log check lines were copied from Plan 04 (122 before, 121 deleted, 0 failed, 1 after, 0 newer; four VITE lines 0, V62 0/0/0, control 3, trivy 0). Only describe, list and get-iam-policy verbs were used.

## Deviations from Plan

1. **[Plan wording] Pools count.** The plan's `PRECOND-3` line expected `pools=1`. The project has 3 active pools; one carries the provider, two have 0 providers and no IAM binding on the project or on the three service accounts names them. Recorded as counts in the seed; preconditions as defined (provider ACTIVE, condition pins this repository, binding names only this repository, 0 user keys) all pass. The 2026-11-03 record said "one pool"; whether the two other pools existed then is not known from here. They are Google-managed system pools (`agents.global.…system.id.goog` and `default.global.…system.id.goog`), created by Google, not by this project; the operator decided on 2026-12-20 to leave them in place.
2. **[Plan wording] Insertion point.** The plan said to insert directly after "Operator accepted preconditions 1-4 ..." and before the minors' data paragraph. That would have put the minors paragraph under the new heading, so the section went after that paragraph, before "What is actually exposed".
3. **[Plan wording] Hex/URL/address acceptance gate.** The plan's awk runs from the new heading to end of file, which includes pre-existing seed text with an `@` in a template address. The gate was applied to the new section only (0 matches), plus a check that none of the 13 label values or the repository slug parts appear in it (0).
4. Doc-links ran in a clean worktree at the pre-commit HEAD with the two edited files copied in, since the check must precede the commit.

## Self-Check: PASSED

- SEED-001 holds 2 `## Precondition record` sections, the new one ending `(precondition 7)`, with 5 `PASS` items.
- The record commit touched exactly the seed and the make-public todo.
- `local/150/precond-summary.txt` matches the plan's three automated patterns for PRECOND-1, PRECOND-1-DISCOVERY and PRECOND-2, and the PRECOND-3 and PRECOND-4 patterns.
