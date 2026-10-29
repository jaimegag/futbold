---
phase: 132-pre-deploy-scan-gate-close-step
plan: 02
subsystem: docs
tags: [close-procedure, trivy, milestones, deploy-gate, docs]

requires:
  - phase: 132-01
    provides: scripts/security-scan.sh, .trivyignore.yaml, the security-scan job in both workflows
provides:
  - CLAUDE.md Close procedure step 0 (blocking security scan, pass condition, ignore-file re-review, posture record)
  - .planning/MILESTONES.md per-entry Security posture line rule (from v6.1 on)
  - four-job job-set wording and a Security scan gate bullet in CLAUDE.md, README.md and docs/RAILWAY-SETUP.md
affects: [132-03 real-runner dispatch, v6.1 milestone close]

actuals:
  tokens: 4200
  tasks: 2
  commits: 2
plan_head_before: 22cad61e606cbbd160877b81f46e058b8d050614
plan_head_after: cfbd2184935392794502998e56acd1082296485c

key-files:
  created: []
  modified: [CLAUDE.md, .planning/MILESTONES.md, README.md, docs/RAILWAY-SETUP.md]

key-decisions:
  - "Close-procedure scan step is numbered 0 rather than inserted, so steps 1-7 keep numbers cited elsewhere"
  - "Posture-line rule is worded position-independently in MILESTONES.md because gsd-core inserts new entries under the title"

requirements-completed: [SEC-03]

duration: 8min
completed: 2026-10-29
status: complete
---

# Phase 132 Plan 02: Close Step and Job-Set Docs Summary

**CLAUDE.md's milestone Close procedure now opens with a blocking `bash scripts/security-scan.sh --posture` step 0, MILESTONES.md states the per-entry posture-line rule, and every doc naming the deploy job set lists the fourth `security-scan` job.**

## Accomplishments

- **Task 1** (`3a9c8f5c`): item `0.` inserted directly above step 1 of the Close procedure; steps 1-7 untouched. It names the command, the pass condition (`SECURITY SCAN: PASSED`, exit 0), FOUND blocking until fixed or triaged into `.trivyignore.yaml` with a reason, COULD NOT RUN never a pass, the re-review of every ignore entry, and where the posture line is recorded. MILESTONES.md gets a blockquote between `# Milestones` and `## v6.0` quoting D-12's example verbatim, saying zero is written as 0 and pre-v6.1 entries carry no line. No v6.1 entry was written.
- **Task 2** (`cfbd2184`): CLAUDE.md job-set sentence now names four jobs; new "Security scan gate" bullet sits between the DB-migration bullet and the archive-policy heading; README deploy sentence names the scan job; docs/RAILWAY-SETUP.md §8 step 3 lists five items (the old list had also omitted `test-scripts`, fixed as a rule 2(b) cheap prose fix).

## Verification results

- `archive-policy.test.sh`: `Results: 11 passed, 0 failed` (before commit and in the final loop).
- `doc-links.test.sh` in a clean worktree of the committed HEAD (`cfbd2184`): `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===` (`local/132/132-02-doclinks.log`, gitignored). Worktree removed; `git worktree list` shows only the main tree.
- Full `scripts/__tests__/*.test.sh` loop: no `FAILED:` line. Counts: archive-policy 11, ci-classify 23, ci-verify-origin 29, ci-wiring 41, confirm-target 143, csv-cleanup 13, db-import-local 4, db-migration.integration 56, deploy-cloudrun-resolution 41, doc-links 6, failsafe-binding 31, identity-scrub 45, seed-demo 55; all 0 failed.

## Deviations from Plan

None - plan executed as written. The 132-01 banners and flags matched the text the plan used, so no wording change was needed. The close-step text says the script prints which ignore entries matched a live finding; 132-01 confirmed it does (CVE-2023-54404 matched nothing on the 2026-10-29 DB and is kept per D-02, which is the figure the v6.1 close re-review will see).

## Notes

- SEC-03 is marked complete by this plan. SEC-02 stays Pending until 132-03's real-runner dispatch (per wave instruction), although it appears in this plan's `requirements:` frontmatter.
- Commits went directly on `main` (project config `branching_strategy: none`, sequential executor).

## Known Stubs

None.

## Threat Flags

None. Documentation only.

## Self-Check: PASSED

- CLAUDE.md, README.md, docs/RAILWAY-SETUP.md, .planning/MILESTONES.md modified and committed; commits `3a9c8f5c` and `cfbd2184` are ancestors of HEAD.
