---
phase: 150-pre-flip-sweep-exposure-review
plan: 02
subsystem: infra
tags: [public-flip, exposure-review, counts-only, planning-scrub]

requires:
  - phase: 150-pre-flip-sweep-exposure-review
    provides: Plan 01 sweep (0 of 3600 rewritten commit ids fetchable) that gates this review
provides:
  - PUB-03 met: the tracked .planning/, CLAUDE.md and mockup/ scanned for the four D-14 categories, operator dispositions recorded and applied at HEAD
  - 150-EXPOSURE-REVIEW.md, a counts-and-labels-only record that says history keeps the earlier text (D-06)
  - untracked local/150-scan.py (scan and disposition check) and local/150-fix.py (fix helper) with all value lists under local/150/
affects: [150-03, 150-04, 150-05, 151-skip-flag-ci-check, 153-visibility-flip]

actuals:
  tokens: 226700
  tasks: 3
  commits: 2
plan_head_before: bf92ebb3e20ced212db689feeb3e64ac76da9289
plan_head_after: 3df868b4eaed37e856c39714b7d0cdbcb25eab0e

tech-stack:
  added: []
  patterns:
    - "Counts-only exposure record: value lists, patterns and hit rows stay in untracked local/150/, only labels and counts reach the tracked record"
    - "Fix helper rewrites from HEAD blobs with one deterministic function per category, so a re-run is idempotent and no value is on a command line"

key-files:
  created:
    - .planning/phases/150-pre-flip-sweep-exposure-review/150-EXPOSURE-REVIEW.md
  modified:
    - "254 tracked text files under .planning/ and CLAUDE.md (matched spans only)"

key-decisions:
  - "Categories 1, 2 and 3 fix with the default methods, category 4 keep; the six Trivy image-scan JSON dumps are the only named exception (package signing-key file names, not contacts)"
  - "Email-shaped matches that are not contacts (Maven coordinates, the noreply co-author trailer, github.com SSH remotes, example and placeholder domains, example-project service accounts) are out-of-scope matches counted on their own row, not exceptions"
  - "The operator's commit author email in commit metadata is accepted as public with the history; no author-email rewrite"
  - "The dash-encoded project-directory form in memory paths was swept with category 1 although no scan label matches it"

requirements-completed: [PUB-03]

coverage:
  - id: D1
    description: "Every hit in the four D-14 categories has an operator disposition, recorded by counts in 150-EXPOSURE-REVIEW.md"
    requirement: PUB-03
    verification:
      - kind: other
        ref: "python3 -I local/150-scan.py --check-dispositions local/150/dispositions.tsv exits 0: categories 1, 2, 3 fix with residual 0 outside the named exceptions, category 4 keep"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every fix is applied before the phase closes and doc-links stays green in a clean checkout"
    requirement: PUB-03
    verification:
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh in a clean worktree: Results 7 passed, 0 failed; archive-policy.test.sh 11 passed, 0 failed"
        status: pass
    human_judgment: false

duration: 70min
completed: 2026-12-20
status: complete
---

# Phase 150 Plan 02: PUB-03 Exposure Review Summary

**The tracked planning tree, CLAUDE.md and mockup were scanned for the four D-14 categories; the operator's fix dispositions for machine setup, opponent and tournament names and contact addresses were applied to 254 files at HEAD, and the review is recorded by counts only.**

## Performance

- **Duration:** about 70 min across the tracer run and this continuation
- **Completed:** 2026-12-20
- **Tasks:** 3
- **Files modified:** 255 tracked (one created), plus untracked local/ tooling and outputs

## Accomplishments

- Task 1 (tracer, earlier run): `SCAN: files=2228 text=2223 binary=5 controls=ok` and `SCAN-ESCALATE: minor_names=0 credentials=0`, so no D-07 stop. No commit, every output is untracked under `local/`.
- Task 2 (operator decision): categories 1, 2 and 3 fix, category 4 keep, six Trivy dumps kept as the one named category 3 exception, commit author email accepted. Written to `local/150/dispositions.tsv`.
- Task 3: `local/150-fix.py` applied the default methods. Category 1 rewrote 233 files, category 2 rewrote 24, category 3 rewrote 4 (254 distinct files). Post-fix scan reads 0 hits in categories 1 and 2, and category 3 holds hits only inside the six exception files. `--check-dispositions` exits 0.
- `150-EXPOSURE-REVIEW.md` records every label at its pre-fix and post-fix count, the per-surface lines, the D-06 HEAD-only statement and the limitations. A scan run after the record commit shows no label above the post-fix scan.
- Untracked paths: 0, so no `.gitignore` or `ALLOW_ABSENT` change was needed. doc-links passes in a clean worktree (7 passed, 0 failed); archive-policy passes (11 passed, 0 failed).

## Task Commits

1. **Task 1: Tracer scan** - no commit (all outputs untracked under `local/`)
2. **Task 2: Operator dispositions** - no commit (decision checkpoint; reply stored in untracked `local/150/dispositions.tsv`)
3. **Task 3: Apply and record** - `37c49801` (docs, the applied changes) and `3df868b4` (docs, the counts-only record)

**Plan metadata:** committed separately as `docs(150-02): complete ...` after this file.

## Files Created/Modified

- `.planning/phases/150-pre-flip-sweep-exposure-review/150-EXPOSURE-REVIEW.md` - counts-only PUB-03 record
- 254 tracked text files under `.planning/` and `CLAUDE.md` - matched spans replaced, no table column added, dropped or reordered, binary files untouched
- Untracked: `local/150-scan.py`, `local/150-fix.py`, `local/150/{scan-patterns.tsv,scan-values-*.tsv,scan-summary.txt,scan-hits.tsv,scan-examples.txt,trivy-surfaces.json,trivy-secret.yaml,dispositions.tsv,cat2-map.tsv,cat2-extra.tsv,scan-prefix-reclass.txt,scan-postfix-summary.txt,scan-postrecord-summary.txt}`

## Decisions Made

- Email-shaped matches that are not contacts are classified in the scan (`email_nonpersonal`) rather than named as path exceptions, because they sit in files that also need a real fix. The pre-fix first-scan figure of 655 lines splits into 465 personal-shaped and 190 non-personal (the two overlap on mixed lines).
- The scan counts one hit per line per label, so the post-fix and post-record scans compare like for like.
- A category 2 value truncated mid-name in one UI review note was handled with a one-off literal in `local/150/cat2-extra.tsv`, so the fragment does not survive next to its label.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Re-scan and check ordering**
- **Found during:** Task 3
- **Issue:** The plan lists the re-scan before the commit, but the scan reads HEAD, so a re-scan before the commit reads the stale tree.
- **Fix:** Committed the fixes first, then re-scanned and ran `--check-dispositions`, then committed the record, then re-scanned once more (as the checkpoint notes directed).
- **Files modified:** none beyond the plan's
- **Commit:** `37c49801`, `3df868b4`

**2. [Rule 2 - Missing critical] Dash-encoded project-directory form**
- **Found during:** Task 3, reviewing the rewritten paths
- **Issue:** The operator's username survived in a memory-path form (49 occurrences in 14 files) that no scan label matches, so the category 1 check would have read 0 while the same information stayed in HEAD.
- **Fix:** Added one rule to the fix helper, replacing it with `<project-dir>`. This adds 6 files to the 227 the scan counted for category 1.
- **Commit:** `37c49801`

**3. [Rule 1 - Bug] Record raised a category 4 count**
- **Found during:** the post-record re-scan
- **Issue:** The first version of the record named two local file names literally, which raised one category 4 label by one hit, against the acceptance rule that the record adds no hit.
- **Fix:** Reworded the sentence and amended the record commit before moving on.
- **Commit:** `3df868b4`

**Total deviations:** 3 auto-fixed. **Impact:** none on scope; the first two make the fix and the check agree.

## Issues Encountered

- `frontend/.env.local` could not be read (secret-read guard), so the team's own name forms for the category 2 exclusion came from the v6.2 label list instead. The guard was not worked around.
- One finding outside this plan's file scope: a single file under `docs/` still carries the operator's commit author email as prose, in the same sentence shape as the one fixed in a planning security note. The three scanned surfaces carry it in no file. Left unchanged because `docs/` is outside this plan's files and the plan's acceptance restricts its commits to `.planning/`, `CLAUDE.md`, `mockup/`, `.gitignore` and `doc-links.test.sh`. It is a one-line reword and needs an owner (a quick task, or a later Phase 150 plan).

## Archived Verification Reports

146 tracked `*-VERIFICATION.md` reports, none under `.planning/phases/`. 20 list a changed file in `covered_files`, 12 were themselves edited, and 69 sit in a phase directory whose PLAN or SUMMARY changed (the v3 and v4 digests hash those). All are archived and not re-fingerprinted: an archived stale report is history, not debt.

## Known Stubs

None.

## Threat Flags

None. The plan added no endpoint or trust boundary. T-150-03 held: the scan's self-leak check never tripped, the record copies the scan lines verbatim, and the post-record scan shows no label higher than the post-fix scan. T-150-04 held: only matched spans changed, doc-links and archive-policy pass in a clean checkout. T-150-05 held: 0 minors' names and 0 secret findings.

## Next Phase Readiness

Plans 150-03 to 150-05 can start: no D-07 stop, every fix is on HEAD. Plan 150-05's all-object re-measure covers the v6.2 scrub list, which this plan left alone by design.

## Self-Check: PASSED

- `150-EXPOSURE-REVIEW.md` exists; commits `37c49801` and `3df868b4` are ancestors of HEAD; `--check-dispositions` exits 0; the record holds the verbatim `SCAN:` and `SCAN-ESCALATE:` lines.
