---
phase: 136-publish-cleanup-done-docs
verified: 2026-11-15T05:10:00Z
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
  - .planning/phases/136-publish-cleanup-done-docs/136-SECURITY.md
  - .planning/phases/136-publish-cleanup-done-docs/136-VALIDATION.md
  - .planning/todos/completed/2026-11-03-scrub-minors-names-from-head-and-history.md
  - .planning/todos/pending/2026-11-05-make-repo-public-with-license.md
  - CLAUDE.md
  - docs/DB-MIGRATION.md
  - frontend/Dockerfile
  - scripts/__tests__/db-migration.integration.test.sh
  - scripts/__tests__/deploy-cloudrun-resolution.test.sh
  - scripts/deploy-cloudrun.sh
covered_digest: "v4:sha256:54a7f57bd7f832a6272134117898580f0fc8bbc3a94e67d7b4ad630780cfd93e"
covered_files_note: "Shared planning docs (REQUIREMENTS.md, ROADMAP.md, STATE.md) deliberately left out per CLAUDE.md § Verification fingerprints. Previous covered set kept; 136-SECURITY.md and 136-VALIDATION.md added."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 12/12
  reason: "The previous report read stale. CLAUDE.md changed after it in quick task 261114-wwi (69d0a9fe): IN-04 (the 'Shell env BEATS .env.local' bullet) and IN-05 (the D-16 carve-out's clean-working-tree wording). 136-SECURITY.md (1b7a8623) was added after it."
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 136: Publish, Cleanup & Done Docs Verification Report

**Phase Goal:** The rewritten history is the only history that exists anywhere the operator controls or
can reach. The remote carries it, the live app deploys from it, the backup and every old local copy are
gone, and what GitHub may still hold for old SHAs is known and written down. CLAUDE.md, the SEED-001
assessment and the source todo describe the scrub as done. No real player name, real team name or GCP
identity value is written into any tracked file, commit message or planning artifact along the way.

**Verified:** 2026-11-15
**Status:** passed
**Re-verification:** Yes. The baseline is the 2026-11-14 report (passed, 12/12, verification commit `4960634b`), which read `stale` after a later CLAUDE.md edit.

Standing rule held in this report: labels, counts, paths and short SHAs of rewritten commits only. No
origin URL, owner/name, run URL, ticket reference or pre-rewrite SHA appears here. This verifier did not
open any `local/` data file. The commit-map and the values file were only tested for existence.

## What changed since the previous verification

`git diff --stat 4960634b HEAD`, restricted to outside `.planning/`: 3 files.

| File | Change | Effect on Phase 136 |
|---|---|---|
| `CLAUDE.md` | 69d0a9fe (quick 261114-wwi): IN-05 rewords the D-16 carve-out in § "Verification fingerprints" (run from a clean working tree at the repo root). IN-04 rewords one sentence of the "Shell env BEATS `.env.local`" bullet. Both are Phase 134 review prose fixes | None. The `## Git history: rewritten in v6.2` section (DOC-34) hashes byte-identical at `4960634b` and HEAD (sha256 `79ca6694…`), at 21 lines, now starting at line 809 (was 808: IN-05 added one line above it) and still sitting immediately before `## Design Findings` |
| `frontend/src/features/import/ImportPreviewTable.test.tsx`, `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` | quick 261114-wwi fixture renames | Outside Phase 136. Spot-checked so they do not regress the deploy gate: `vitest run` on both files reads 2 files, 20 tests passed |

Inside the phase directory, `136-SECURITY.md` (1b7a8623) is new: 24 threats, 24 closed, `threats_open: 0`.
It contains 0 owner/name and 0 origin-URL occurrences, and 0 `actions/runs` URLs (compared in-shell, never printed).
No workflow, Dockerfile, script, docs, backend, `.trivyignore.yaml`, todo or SEED-001 file changed since `4960634b`.

## Goal Achievement

### Observable Truths

Roadmap success criteria SC1–SC5 are the contract. Plan truths that add detail are merged below them.

| # | Truth | Status | Evidence (this run unless marked "record") |
|---|-------|--------|----------|
| 1 | SC1/OPS-25: `main` and 43 tags force-pushed only after explicit approval at the push step; every remote ref is at a rewritten commit, none at a pre-rewrite SHA, 43 tags | ✓ VERIFIED | Live `git ls-remote --heads --tags origin`: 84 lines, made up of 1 head, 43 tags and 40 peeled `^{}` lines. The remote tag name→object pairs equal the local `refs/tags` set exactly (`diff` empty). Live remote `main` = `62e21667` = `origin/main`. `7b7cbbfe` (the force-pushed tip) is an ancestor of `62e21667`, so there is one rewrite point and fast-forwards only. The previous run's 0-old-id check against the commit-map (record) still holds: the refs are unchanged. Approval: operator's verbatim `go` on 2026-11-12 (record, one-way event). |
| 2 | SC2/OPS-27: one Cloud Run CI/CD `workflow_dispatch` from rewritten `main` green on test, scan and deploy jobs; manager can log in and open `/roster` | ✓ VERIFIED | Record: 136-MEASUREMENT.md § Deploy, head `196d3957`, all five jobs success, operator `roster ok` 2026-11-12. `196d3957` is still an ancestor of HEAD. The 136-06 fixes are still in the tree: `Install PostgreSQL 16 client` at ci-cloudrun.yml:87 and ci-railway.yml:96, and `RUN apk upgrade --no-cache libxslt` at frontend/Dockerfile:19. 0 changes to any of these files since `4960634b`. |
| 3 | SC3/OPS-28: the sample probe's counts are recorded, and the purge is confirmed or the exposure is written down as a precondition to going public | ✓ VERIFIED | Record: `PROBE: sampled=107 on_remote=105 ok200=105 gone=2 errors=0 controls=ok`. The purge was filed 2026-11-13 and is pending by design (D-01). The make-public todo is still in `pending/`, with `## Preconditions (OPS-28, v6.2 Phase 136)` at line 39. T-136-08 is closed as `transfer` in the new 136-SECURITY.md, consistent with this. |
| 4 | SC4/OPS-24: the Phase 135 backup is deleted only after SC1 and SC2 hold | ✓ VERIFIED | `test -e` on the backup path: absent. Order in the record and in commit chronology (publish, then deploy, then exposure, then cleanup `7f2d5aed`) is unchanged. |
| 5 | SC4/OPS-26: no operator-controlled copy holds the old objects; all-objects measurement 0 in every category | ✓ VERIFIED | `git branch`: only `main`. `.git/filter-repo` absent; stash list empty. Reflog: 19 entries, **19 of 19 ancestors of HEAD** (it was 9 at the last run; the 10 new entries are the post-rewrite audit and quick-task commits). Unreachable (`fsck --unreachable --no-reflogs`): the same 5 objects as last run (1 blob, 2 commits, 2 trees), whose two commits are the dropped WR-01 red-check stash dated 2026-11-14, after the rewrite. `git fsck` exits 0. Store: 133 loose + 26,771 packed. The pack count is unchanged; the extra loose objects come from the post-rewrite commits. The all-objects `--scope objects` ten-label run (42/42 SCOPE rows at 0 over 26,841 objects at `128a690d`) is **cited from the record, not re-run** (per instruction). Nothing old can have entered the store since: every new commit descends from a rewritten tip. |
| 6 | SC5/DOC-34: CLAUDE.md, the SEED-001 assessment and the source todo describe the scrub as done (what was rewritten, pre-rewrite SHAs gone, the force-push exception, the GitHub-side exposure); doc-links passes in a clean checkout of the final `main` | ✓ VERIFIED | The CLAUDE.md § "Git history: rewritten in v6.2" section is byte-identical to the previous verification and still accurate against live state. It names 43 tags (live: 43), the force-push as the only one with "every push since is ordinary" (live lineage: fast-forward from `7b7cbbfe`), 105 of 107 (record), and a todo path that exists. Its re-run command's `local/135-measure-cfg` directory and values file exist (existence only). SEED-001 `## Outcome (v6.2, Phases 134` is present (1 match). The source todo is in `completed/` with `## Done` (1), and 0 copies are left in `pending/`. **doc-links in a clean throwaway worktree at HEAD `04db5e47`: `Results: 6 passed, 0 failed`, `DOC-LINKS PASSED`.** archive-policy in the same worktree: `11 passed, 0 failed`. The worktree was removed, and `git worktree list` shows 1. |
| 7 | Standing rule: no real name, team form or GCP value in any tracked file, commit message or planning artifact | ✓ VERIFIED | `python3 -I local/134-measure.py --last-commit` at HEAD `04db5e47` (scope=all: head files, blobs, commits, messages, tag messages, ref names, paths) exits 0. NAME 0 in every scope. Only four labels are non-zero, all kept by design per the CLAUDE.md section: `SQL_INSTANCE`, `WIF_POOL`, `WIF_PROVIDER` (Phase 135 D-01), and `TEAM_ABBR`, whose single head file is `frontend/package-lock.json` (AR-134-01). The other 31 label rows are 0, including P01–P18, `TEAM_FULL`, `TEAM_W12`, `TEAM_SLUG` and the ten removed GCP values. Commit messages since `4960634b`, 136-SECURITY.md and 136-VALIDATION.md: 0 owner/name and 0 origin-URL hits (compared in-shell). |
| 8 | D-04: the dry-run counts equal an independent expectation, and the push landed exactly the approved counts | ✓ VERIFIED | Record unchanged: `forced=36 same=0 new=8 rejected=0 total=44`. The post-push live state matches (truth 1). |
| 9 | D-07: commit-map kept untracked in `local/` before `.git/filter-repo/` removal | ✓ VERIFIED | `local/136-commit-map` exists (existence only, not read). `git ls-files local`: 0. `.git/filter-repo` absent. |
| 10 | D-13: the done-docs went up as an ordinary fast-forward push; tags unchanged | ✓ VERIFIED | Remote `main` = `62e21667`, a descendant of `7b7cbbfe`. Remote tags equal the local 43 by name and object. Local `main` is **15 commits ahead** of `origin/main`, 0 behind (the audit follow-ups, Phase 134/135 security and validation, and quick 261114-wwi). That is the expected milestone-close push, not a gap. |
| 11 | Review findings dispositioned under rule 2(b): WR-01, IN-01 and IN-02 fixed; IN-03 a named residual | ✓ VERIFIED | `scripts/deploy-cloudrun.sh:96,128` still carry `--pull`. `deploy-cloudrun-resolution.test.sh` reads `Results: 41 passed, 0 failed`. CLAUDE.md:209 still names client major 16. The force-push sentence (CLAUDE.md:820–822) still reads "the only force-push of `main`". IN-03 is R3 in 136-REVIEW-DISPOSITION.md. |
| 12 | D-09: the operator's working data in `local/` is untouched and out of scope (OPS-26 covers git objects only) | ✓ VERIFIED | 0 tracked `local/` paths; no commit since `4960634b` touched `local/`. |

**Score:** 12/12 truths verified (0 present, behavior-unverified)

The behavior-dependent items (the force-push approval, the deploy, the `/roster` check, the Support filing,
the deletion approval) are one-way events. They rest on the recorded verbatim operator answers. Every durable
after-state with a read-only check was re-checked live above.

### Prohibitions (judgment tier, resolved with evidence)

| Prohibition | Evidence | Verdict |
|---|---|---|
| No push before the operator's `go`; force used only on the one approved push | Remote lineage: one rewrite point (`7b7cbbfe`), then fast-forward to `62e21667`. Nothing pushed since the previous run | held |
| Origin URL / owner/name never written | 0 hits in commit messages since `4960634b` and in the two new phase artifacts | held |
| No remote ref other than `main` and the 43 tags touched | live: 1 head, 43 tags | held |
| No real name / team form / GCP value anywhere | `--last-commit` at HEAD: removed labels all 0, only the four kept-by-design labels non-zero | held |
| No `.trivyignore.yaml` entry for libxslt; no `runs-on` or job change | 0 diff in `.trivyignore.yaml` and workflows since `4960634b`. The previous run's base comparison stands | held |
| SEED-001 assessment append-only; CLAUDE.md section as one hunk | SEED-001 unchanged since `4960634b`. The CLAUDE.md section is byte-identical; the two later CLAUDE.md hunks are outside it | held |
| No deletion before the D-06 `go`; only the backup, `.git/filter-repo` and listed clones removed | record | held (record) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `136-MEASUREMENT.md` | the counts-only record | ✓ VERIFIED | unchanged since the previous run |
| `CLAUDE.md` § Git history | the D-10 section | ✓ VERIFIED | line 809, byte-identical to the previous run |
| `129-SEED-001-ASSESSMENT.md` § Outcome | the D-11 append | ✓ VERIFIED | unchanged |
| `todos/completed/2026-11-03-scrub-...md` | the D-12 close | ✓ VERIFIED | `## Done` present |
| make-public todo § Preconditions | the D-03 preconditions | ✓ VERIFIED | line 39 |
| workflows / frontend/Dockerfile / DB-MIGRATION.md | the 136-06 fixes | ✓ VERIFIED | unchanged and present |
| `136-SECURITY.md` | the threat register | ✓ VERIFIED | 24/24 closed, `threats_open: 0` (new since the previous run) |
| `136-VALIDATION.md` | the Nyquist record | ✓ VERIFIED | `status: validated`, `nyquist_compliant: true` |
| `local/136-commit-map` (untracked) | kept for the full sweep | ✓ VERIFIED | exists (not opened) |

### Key Link Verification

| From | To | Via | Status |
|---|---|---|---|
| CLAUDE.md § Git history | make-public todo | cited path | WIRED (file exists in `pending/`; doc-links 6/0) |
| CLAUDE.md § Git history | re-run command inputs | `local/135-measure-cfg`, values file | WIRED (both exist) |
| SEED-001 Outcome | CLAUDE.md section, make-public todo | cited section and file | WIRED |
| make-public preconditions | `local/136-commit-map` | full-sweep instructions | WIRED (commit-map present) |
| PostgreSQL 16 step | db-migration IT in `test-scripts` | `$GITHUB_PATH` prepend | WIRED (unchanged; green dispatch on record) |
| `deploy-cloudrun.sh --pull` | pinned resolution test | exact command lines | WIRED (41/0) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Remote refs rewritten and unchanged | `git ls-remote --heads --tags origin` (counts and a set diff only) | 1 head, 43 tags, 40 peeled; tag pairs equal local; remote main = `62e21667` | ✓ PASS |
| Local main relation | `git rev-list --count` both ways | 15 ahead, 0 behind; origin/main is an ancestor | ✓ PASS |
| Old objects gone locally | backup / `.git/filter-repo` / branches / reflog ancestry / unreachable / fsck | absent / absent / `main` only / 19 of 19 / 5 post-rewrite / exit 0 | ✓ PASS |
| HEAD clean of removed values | `python3 -I local/134-measure.py --last-commit` | exit 0; only the 4 kept labels non-zero | ✓ PASS |
| Docs gates, clean worktree | `doc-links.test.sh`, `archive-policy.test.sh` | 6/0 PASSED, 11/0 PASSED | ✓ PASS |
| WR-01 regression test | `deploy-cloudrun-resolution.test.sh` | 41/0 | ✓ PASS |
| Post-verification frontend edits | `npx vitest run` on the 2 changed test files | 2 files, 20 tests passed | ✓ PASS |

### Probe Execution

Step 7c: no `scripts/*/tests/probe-*.sh` is declared or present for this phase. The phase's runnable checks
are the untracked `local/` tools; this run used `--last-commit` only, and the all-objects run is cited from the record.

### Requirements Coverage

Plan frontmatter declares DOC-34, OPS-24, OPS-25, OPS-26, OPS-27 and OPS-28. Each maps to Phase 136 in
REQUIREMENTS.md's traceability table, marked `Complete`. No orphaned IDs.

| Requirement | Source Plan | Status | Evidence |
|---|---|---|---|
| OPS-25 | 136-01 | ✓ SATISFIED | truths 1, 8 |
| OPS-27 | 136-06, 136-02 | ✓ SATISFIED | truth 2 |
| OPS-28 | 136-03 | ✓ SATISFIED | truth 3 (written-down branch; purge pending by design, D-01) |
| OPS-24 | 136-04 | ✓ SATISFIED | truth 4 |
| OPS-26 | 136-04 | ✓ SATISFIED | truths 5, 12 |
| DOC-34 | 136-05 | ✓ SATISFIED | truths 6, 10 |

### Anti-Patterns Found

No TBD/FIXME/XXX markers in 136-SECURITY.md, 136-VALIDATION.md or CLAUDE.md.

| Item | Severity | Note |
|---|---|---|
| `.git/FETCH_HEAD` text pointer to 1 pre-rewrite id, with no object behind it | ℹ️ Info | Carried from the previous run, recorded by design in § Cleanup. The next fetch overwrites it |
| 5 unreachable post-rewrite objects (dropped WR-01 red-check stash) | ℹ️ Info | Unchanged. 0 are old ids (record) |
| Repository owner/name in 32 tracked files repo-wide, none a Phase 136 artifact | ℹ️ Info | Pre-existing, outside the standing rule's three categories. Noted for the make-public work |
| Named residuals R1, R2 (136-06), R3 (IN-03) | ℹ️ Info | Rule 2(a) proposals, recorded with reasons |

### Human Verification Required

None outstanding. The one-way operator checks are confirmed in the record and not re-requested. The Support
purge is pending by design (D-01). It is a precondition in the make-public todo, not a gate on this phase.

### Gaps Summary

None, and no regressions. The only changes since the previous verification are two Phase 134 prose fixes in
CLAUDE.md, both outside the DOC-34 section (which is byte-identical), two fabricated-fixture edits to
frontend tests (green), and the new 136-SECURITY.md (24/24 closed). Live state is unchanged: the remote
carries 1 head and 43 tags, all rewritten, with `main` at `62e21667`. Local `main` is 15 commits ahead, the
expected milestone-close push. The backup and `.git/filter-repo` are absent, every reflog entry descends
from HEAD, doc-links reads 6/0 in a clean checkout of HEAD, and HEAD measures 0 on every removed label.

---

_Verified: 2026-11-15_
_Verifier: Claude (gsd-verifier)_
