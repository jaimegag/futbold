---
phase: 136-publish-cleanup-done-docs
verified: 2026-11-14T05:40:00Z
status: passed
score: 12/12 must-haves verified
covered_files:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - .planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md
  - .planning/phases/136-publish-cleanup-done-docs/136-01-PLAN.md
  - .planning/phases/136-publish-cleanup-done-docs/136-01-SUMMARY.md
  - .planning/phases/136-publish-cleanup-done-docs/136-02-PLAN.md
  - .planning/phases/136-publish-cleanup-done-docs/136-02-SUMMARY.md
  - .planning/phases/136-publish-cleanup-done-docs/136-03-PLAN.md
  - .planning/phases/136-publish-cleanup-done-docs/136-03-SUMMARY.md
  - .planning/phases/136-publish-cleanup-done-docs/136-04-PLAN.md
  - .planning/phases/136-publish-cleanup-done-docs/136-04-SUMMARY.md
  - .planning/phases/136-publish-cleanup-done-docs/136-05-PLAN.md
  - .planning/phases/136-publish-cleanup-done-docs/136-05-SUMMARY.md
  - .planning/phases/136-publish-cleanup-done-docs/136-06-PLAN.md
  - .planning/phases/136-publish-cleanup-done-docs/136-06-SUMMARY.md
  - .planning/phases/136-publish-cleanup-done-docs/136-CONTEXT.md
  - .planning/phases/136-publish-cleanup-done-docs/136-MEASUREMENT.md
  - .planning/phases/136-publish-cleanup-done-docs/136-REVIEW-DISPOSITION.md
  - .planning/phases/136-publish-cleanup-done-docs/136-REVIEW.md
  - .planning/todos/completed/2026-11-03-scrub-minors-names-from-head-and-history.md
  - .planning/todos/pending/2026-11-05-make-repo-public-with-license.md
  - CLAUDE.md
  - docs/DB-MIGRATION.md
  - frontend/Dockerfile
  - scripts/__tests__/db-migration.integration.test.sh
  - scripts/__tests__/deploy-cloudrun-resolution.test.sh
  - scripts/deploy-cloudrun.sh
covered_digest: "v4:sha256:7fe646e6b06b29cfdaff0f5d2c37be387bf11d58e7a4fb4f37c0fa25ad533c2a"
covered_files_note: "Shared planning docs (REQUIREMENTS.md, ROADMAP.md, STATE.md) deliberately left out per CLAUDE.md § Verification fingerprints."
behavior_unverified: 0
overrides_applied: 0
---

# Phase 136: Publish, Cleanup & Done Docs Verification Report

**Phase Goal:** The rewritten history is the only history that exists anywhere the operator controls or
can reach. The remote carries it, the live app deploys from it, the backup and every old local copy are
gone, and what GitHub may still hold for old SHAs is known and written down. CLAUDE.md, the SEED-001
assessment and the source todo describe the scrub as done. No real player name, real team name or GCP
identity value is written into any tracked file, commit message or planning artifact along the way.

**Verified:** 2026-11-14
**Status:** passed
**Re-verification:** No (initial verification)

Standing rule held in this report: labels, counts, paths and short SHAs of rewritten commits only. No
origin URL, owner/name, run URL, ticket reference or pre-rewrite SHA appears here.

## Goal Achievement

### Observable Truths

Roadmap success criteria SC1–SC5 are the contract; plan truths that add detail are merged below them.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1/OPS-25: `main` and 43 tags force-pushed only after explicit approval at the push step; every remote ref is at a rewritten commit, none at a pre-rewrite SHA, 43 tags | ✓ VERIFIED | Live `git ls-remote origin` (this run): 1 head, 43 tags, 0 other refs. The 43 remote tags equal the 43 local tags after a C-locale sort (`diff` empty). 0 remote SHAs are in the set of 3,600 changed old ids from `local/136-commit-map`. Every remote SHA exists in the local store. Remote `main` = `62e21667`, an ancestor of local HEAD (5 local commits ahead, pending the milestone-close push). Approval: operator's verbatim `go` on 2026-11-12, recorded in 136-MEASUREMENT.md § Publish and 136-01-SUMMARY (one-way event, confirmed in the record). |
| 2 | SC2/OPS-27: one Cloud Run CI/CD `workflow_dispatch` from rewritten `main` green on test, scan and deploy jobs; manager can log in and open `/roster` | ✓ VERIFIED | 136-MEASUREMENT.md § Deploy: head `196d3957` (an ancestor of HEAD), all five jobs success, the operator's `roster ok` on 2026-11-12 (one-way event, confirmed in the record; not re-requested). The first dispatch went red for two reasons outside this phase. Both were fixed by plan 136-06, and the fixes are present in the tree: `Install PostgreSQL 16 client` step in `test-scripts` of both workflows (ci-cloudrun.yml:87, ci-railway.yml:96), `apk upgrade --no-cache libxslt` in frontend/Dockerfile:19, `.trivyignore.yaml` unchanged (0 diff lines), no `runs-on` change. |
| 3 | SC3/OPS-28: the operator knows whether old commits are fetchable by SHA (sample probed, counts recorded), and either the purge is confirmed or the exposure is written down as a precondition to going public | ✓ VERIFIED | 136-MEASUREMENT.md § GitHub-side exposure: `PROBE: sampled=107 on_remote=105 ok200=105 gone=2 errors=0 controls=ok`, with per-category lines and controls described. Purge request filed 2026-11-13 (operator `filed`) and pending by design (D-01). This is the written-down branch: `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md` § "Preconditions (OPS-28, v6.2 Phase 136)" carries both preconditions: purge confirmed, and a full sweep reading 0 fetchable. Both block the visibility flip. |
| 4 | SC4/OPS-24: the Phase 135 backup is deleted only after SC1 and SC2 hold | ✓ VERIFIED | `test -e /Users/jaime/futbold-pre-135.git`: absent. Order in the record: push and ref check on 2026-11-12, deploy and `roster ok` on 2026-11-12, filed on 2026-11-13, then the deletion `go` on 2026-11-13 (136-MEASUREMENT.md § Cleanup lists the precondition sentinels). Commit chronology agrees: 0616e4f8 (publish) precedes 58bb2cd6 (deploy), which precedes f21ad039 (exposure), which precedes 7f2d5aed (cleanup). |
| 5 | SC4/OPS-26: no operator-controlled copy holds the old objects. Branches deleted, reflog expired, unreachable pruned, other clones handled, all-objects measurement 0 in every category | ✓ VERIFIED | `refs/heads` holds only `main`; `.git/filter-repo` is absent; the reflog has 9 entries, all post-cleanup commits, and 0 of them are old ids. `git fsck` exits 0. 0 objects in the store are old ids (`cat-file --batch-all-objects` against the changed-old-id set). **The `--scope objects` ten-label measurement, re-run by this verifier at `128a690d`**: objects read = objects listed = 26,841, which equals `count-objects` (70 loose + 26,771 packed). 184 expressions, 10 values, and **42 of 42 SCOPE rows at 0**. The kept-label run shows the needles are live: GCP `obj_blobs` 436, `obj_commits` 3, `obj_tags` 1, and NAME/TEAM 0. SELF-LEAK 0 in both runs. Other clones: the operator's statement plus the recorded search (13 candidates, 0 holding old commits). |
| 6 | SC5/DOC-34: CLAUDE.md, the SEED-001 assessment and the source todo describe the scrub as done (what was rewritten, pre-rewrite SHAs gone, the force-push exception, the GitHub-side exposure); doc-links passes in a clean checkout of the final `main` | ✓ VERIFIED | The `## Git history: rewritten in v6.2` section (CLAUDE.md:808) sits immediately before `## Design Findings` and covers all five D-10 points by label and count. `129-SEED-001-ASSESSMENT.md` has `## Outcome (v6.2, Phases 134–136)` appended, with 0 removed lines in commit 62e21667. The source todo has a `## Done` note and was moved to `todos/completed/` (rename in 62e21667; 0 copies left in `pending/`). doc-links in a clean worktree of the pushed `62e21667` read 6/0 (136-05-SUMMARY). This verifier's working-tree run at HEAD also reads `Results: 6 passed, 0 failed`. The only post-push CLAUDE.md edits (2ff721b2) cite only the tracked `docs/DB-MIGRATION.md`. |
| 7 | Standing rule: no real name, team form or GCP value in any tracked file, commit message or planning artifact | ✓ VERIFIED | The all-objects ten-label run above covers every blob, commit message, tag message, path and tree in the store at HEAD, and reads 0. `bash local/134-value-gate.sh` exits 0, and so does `--last-commit`. The owner/name is absent from every Phase 136 artifact, the CLAUDE.md section, the SEED outcome and both todos, and from every commit message since phase start. No `actions/runs` URL appears in the phase artifacts or commit messages. |
| 8 | D-04: the dry-run counts equal an independent expectation, and the push landed exactly the approved counts | ✓ VERIFIED | Recorded `EXPECT` equals `PUSH-PLAN` equals the push flags: `forced=36 same=0 new=8 rejected=0 total=44`. The deviation `same=0` instead of the predicted 1 is explained (`v0.1` was never on the remote), and the invariant forced+same=36 holds. The post-push state independently matches (truth 1). |
| 9 | D-07: commit-map kept untracked in `local/` before `.git/filter-repo/` removal | ✓ VERIFIED | `local/136-commit-map` exists with 3,709 lines (a header plus 3,708 rows). 0 tracked files under `local/`, and no commit since phase start touched `local/`. `.git/filter-repo` is absent. |
| 10 | D-13: the done-docs went up as an ordinary fast-forward push; tags unchanged | ✓ VERIFIED | Remote `main` = `62e21667` is a descendant of the force-pushed `7b7cbbfe` and of `196d3957` (fast-forward lineage). The remote tags equal the local 43. The record shows the porcelain flag is a space with no `+`. |
| 11 | Review findings dispositioned under rule 2(b): WR-01, IN-01 and IN-02 fixed; IN-03 a named residual | ✓ VERIFIED | `scripts/deploy-cloudrun.sh:96,128` carry `--pull`. `deploy-cloudrun-resolution.test.sh` pins them (lines 150, 154), and this verifier's run reads `Results: 41 passed, 0 failed`. CLAUDE.md:209 names client major 16 and points to `docs/DB-MIGRATION.md`. The force-push sentence no longer quotes a "never force" policy. IN-03 is recorded as R3 in 136-REVIEW-DISPOSITION.md. |
| 12 | D-09: the operator's working data in `local/` is untouched and out of scope (OPS-26 covers git objects only) | ✓ VERIFIED | Stated in 136-MEASUREMENT.md § Cleanup. No `local/` path is tracked. |

**Score:** 12/12 truths verified (0 present, behavior-unverified)

Behavior-dependent one-way events (the force-push approval, the deploy, the `/roster` check, the
Support filing and the deletion approval) cannot be re-run. They are verified by their recorded
verbatim operator answers (`go`, `roster ok`, `filed`, `go`, `go`), and the orchestrator confirmed them.
Each one's durable after-state was re-checked live where a read-only check exists: the remote refs, the
absent backup, the absent filter-repo state and the object store.

### Prohibitions (judgment tier, resolved with evidence)

| Prohibition | Evidence | Verdict |
|---|---|---|
| No push before the operator's `go`; force used only on the one approved push | `go` recorded before each push (01 T2, 06 T5, 05 T3). Remote lineage: one rewrite point, then fast-forwards only | held |
| Origin URL / owner/name never written | 0 matches in phase artifacts and phase commit messages (compared in-shell, never printed) | held |
| No remote ref other than `main` and the 43 tags touched | `ls-remote`: 1 head, 43 tags, 0 other | held |
| No real name / team form / GCP value anywhere | 42/42 all-objects rows 0; the value gate is clean | held |
| No `.trivyignore.yaml` entry for libxslt; no `runs-on` or job change | 0 diff lines in `.trivyignore.yaml`; 0 `runs-on` diff lines; the workflow diff is the one step only | held |
| SEED-001 assessment append-only; CLAUDE.md section as one hunk, no other line changed (in 1cb91dca) | 0 removed lines in the SEED diff; 1cb91dca's CLAUDE.md numstat is 20/0 with 1 hunk | held |
| No deletion before the D-06 `go`; only the backup, `.git/filter-repo` and listed clones removed | Record: `CLONES ... holding_old=0`, 0 clones deleted; backup-path guard described | held (record) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `136-MEASUREMENT.md` | the counts-only record of every section | ✓ VERIFIED | Setup, Pre-push, Publish, CI fix, Deploy, GitHub-side exposure, Cleanup, All-objects |
| `CLAUDE.md` § Git history | the D-10 section | ✓ VERIFIED | line 808, 17 body lines |
| `129-SEED-001-ASSESSMENT.md` § Outcome | the D-11 append | ✓ VERIFIED | appended only |
| `todos/completed/2026-11-03-scrub-...md` | the D-12 close | ✓ VERIFIED | `## Done` note; renamed |
| make-public todo § Preconditions | the D-03 preconditions | ✓ VERIFIED | two blocking preconditions |
| workflows / frontend/Dockerfile / DB-MIGRATION.md | the 136-06 fixes | ✓ VERIFIED | present and wired (CI ran them green) |
| `local/136-commit-map` (untracked) | kept for the full sweep | ✓ VERIFIED | 3,709 lines |

### Key Link Verification

| From | To | Via | Status |
|---|---|---|---|
| CLAUDE.md § Git history | make-public todo | cited path | WIRED (file exists in `pending/`) |
| SEED-001 Outcome | CLAUDE.md section, make-public todo | cited section and file | WIRED |
| make-public preconditions | `local/136-commit-map`, `local/136-probe.py --all` | full-sweep instructions | WIRED (commit-map present) |
| PostgreSQL 16 step | db-migration IT in `test-scripts` | `$GITHUB_PATH` prepend | WIRED (green dispatch; review confirmed) |
| `deploy-cloudrun.sh --pull` | pinned resolution test | exact command lines | WIRED (41/0) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Remote refs are rewritten only | `git ls-remote origin` against the changed-old-id set and local tags | 1 head, 43 tags, 0 other, 0 old ids, tags equal | ✓ PASS |
| Every object is clean | `python3 -I local/134-measure.py --summary --format tsv --scope objects ...` (ten and kept) | 26,841/26,841 objects; ten 42/42 at 0; kept GCP live | ✓ PASS |
| Old objects gone locally | backup and `.git/filter-repo` absence; store/reflog/unreachable against the old ids | absent; 0; 0; 0 | ✓ PASS |
| Value gate | `bash local/134-value-gate.sh` / `--last-commit` | exit 0 / exit 0 | ✓ PASS |
| Docs gates | `doc-links.test.sh`, `archive-policy.test.sh` | 6/0, PASSED | ✓ PASS |
| WR-01 regression test | `deploy-cloudrun-resolution.test.sh` | 41/0 | ✓ PASS |

### Probe Execution

Step 7c: no `scripts/*/tests/probe-*.sh` declared or present for this phase. The phase's runnable checks are
the untracked `local/` tools above, and this verifier re-ran them.

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
|---|---|---|---|
| OPS-25 | 136-01 | ✓ SATISFIED | truths 1, 8 |
| OPS-27 | 136-06, 136-02 | ✓ SATISFIED | truth 2 |
| OPS-28 | 136-03 | ✓ SATISFIED | truth 3 (written-down branch; purge pending by design, D-01) |
| OPS-24 | 136-04 | ✓ SATISFIED | truth 4 |
| OPS-26 | 136-04 | ✓ SATISFIED | truths 5, 12 |
| DOC-34 | 136-05 | ✓ SATISFIED | truths 6, 10 |

REQUIREMENTS.md maps exactly these six IDs to Phase 136. There are no orphaned requirements.

### Anti-Patterns Found

No TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER markers in the added lines of the phase diff.

| Item | Severity | Note |
|---|---|---|
| `.git/FETCH_HEAD` names 1 pre-rewrite id as 40-character text, with no object behind it | ℹ️ Info | Recorded by design in § Cleanup ("Text pointers left by design"). It holds no old objects, and the next fetch overwrites it. |
| 5 unreachable objects (2 commits, 2 trees, 1 blob) from a dropped stash on 2026-11-14 (the WR-01 red-check) | ℹ️ Info | Post-rewrite. 0 are old ids. Included in the 26,841 objects the measurement read at 0. |
| Repository owner/name appears in 32 tracked files repo-wide, none of them a Phase 136 artifact | ℹ️ Info | Pre-existing. Outside the standing rule's three categories (names, team forms, GCP values). Noted for the make-public work, not a phase gap. |
| Named residuals R1, R2 (136-06), R3 (IN-03) | ℹ️ Info | Rule 2(a) new-guard proposals, recorded with reasons. |

### Human Verification Required

None outstanding. The one-way operator checks (the push `go`, `roster ok`, `filed`, the deletion `go`, the
docs-push `go`) are already confirmed in the record and are not re-requested. The Support purge is
pending by design (D-01). Its confirmation is a precondition in the make-public todo, not a gate on this
phase.

### Gaps Summary

None. The remote carries only rewritten history (1 head and 43 tags, 0 old ids). The live app deployed from
a rewritten commit, and the manager's roster check passed. The backup, `.git/filter-repo` and every old
local object are gone, and the all-objects measurement re-run here reads 0 in 42 of 42 rows over 26,841
objects. The GitHub-side exposure is measured (105 of 105 ever-pushed sampled commits still served) and
written down as two blocking preconditions to going public. CLAUDE.md, the SEED-001 assessment and the
closed source todo describe the scrub as done. Five later local commits (the review, its fix, the
disposition and validation) are pending the milestone-close push. That is ordinary, already
pre-authorized work, not a gap.

---

_Verified: 2026-11-14_
_Verifier: Claude (gsd-verifier)_
