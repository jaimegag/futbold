---
phase: 135-history-rewrite-reference-repoint
verified: 2026-11-10T04:22:27Z
status: passed
score: 11/11 must-haves verified
covered_files:
  - .planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-01-PLAN.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-01-SUMMARY.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-02-PLAN.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-02-SUMMARY.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-03-PLAN.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-03-SUMMARY.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-04-PLAN.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-04-SUMMARY.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-05-PLAN.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-05-SUMMARY.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-MEASUREMENT.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-REVIEW-DISPOSITION.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-REVIEW.md
  - CLAUDE.md
  - docs/DB-MIGRATION.md
  - frontend/src/features/match/MatchTable.test.tsx
  - frontend/src/features/tournament/LeagueStandingsTable.test.tsx
  - scripts/__tests__/doc-links.test.sh
covered_digest: "v4:sha256:d76c2f45bf082b41467b9b10e935d7d0794f3d71f2595b6a20642ebef96d6484"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 135: History Rewrite & Reference Repoint Verification Report

**Phase Goal:** The repo's history is rewritten locally, from a verified backup, so that no blob in any ref and no
commit message holds a real player name, the real team name or a derived form of it, or any of the 10
project-specific GCP identity values (3 generic resource names stay, Phase 135 D-01), and every commit SHA that a
tracked doc cites resolves against the rewritten history. Nothing is pushed. No real player name, real team name or
GCP identity value is written into any tracked file, commit message or planning artifact along the way: counts,
paths and labels only.
**Verified:** 2026-11-10T04:22:27Z, at HEAD `e0a7e497`
**Status:** passed
**Re-verification:** No, initial verification

This report holds labels, counts, paths and synthetic strings only. Every figure below comes from a command the
verifier ran itself in this session, not from a SUMMARY. The untracked `local/` tools print counts only; no file
under `local/` that holds a value was printed.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: a mirror backup of every ref and all 43 tags exists outside the repo and restored with the same refs before the rewrite | ✓ VERIFIED | `/Users/jaime/futbold-pre-135.git` exists, mode `drwx------`, outside the repo. Its refs today: 22 heads, 2 remote-tracking, 43 tags (67, equal to the recorded `RESTORE-PROOF: ok refs=67 heads=22 tags=43`). Its `main` maps through the commit-map to `a720573c`, the rewritten pre-run HEAD, so it predates the rewrite. The restore proof itself ran before the rewrite (recorded in 135-MEASUREMENT.md "Backup and rewrite"); the verifier checked the backup's present state, not a re-restore. |
| 2 | SC2/PRIV-03: the counts-only measurement over the rewritten repo reads 0 for player names and for the team name and its derived forms in every blob of every ref and every commit message | ✓ VERIFIED | Verifier ran `python3 -I local/134-measure.py --summary --format tsv --list-dir local/135-measure-cfg --values local/135-values-ten.txt` at HEAD `e0a7e497`: `META scope all`, `refs_heads 1`, `refs_remotes 0`, `refs_tags 43`, `refs_stash 0`, `refs_notes 0`, `expressions 184`, `values 10`; 30 SCOPE rows, 0 nonzero. NAME and TEAM read 0 in `head_files`, `blobs`, `blobs_binary`, `commits`, `messages`, `tag_messages`, `ref_names`, `paths`, `stash_notes`. |
| 3 | SC3: every historical version of the pre-Phase-96 CSV fixtures and the `docs/images/` screenshots is gone or is the synthetic replacement; images checked by eye | ✓ VERIFIED | Verifier ran `python3 -I local/135-checks.py versions --subst local/135-subst.tsv`: each of the 4 screenshot paths and `test-game.csv`, `csv-cleanup-dirty.csv` has 1 version, `all_versions_equal_head_blob=yes` for all 6; `test-game-9v9.csv` keeps 2 (D-08 verdict: older blob had 0 needle hits and 0 name-like fields outside HEAD); `IMAGES distinct=15`. The eye check of all 15 images is a human verdict, given by the operator at blocking checkpoint 2 (`approve — all synthetic or diagram`, recorded verbatim with one row per image: 9 synthetic, 6 diagram). The export directory recorded in `local/135/img-export-dir.txt` no longer exists. |
| 4 | SC4/SEC-05: the measurement reads 0 for the 10 project-specific GCP values; the 3 kept labels are recorded by label | ✓ VERIFIED | Same run as truth 2: the GCP (10 labels) row reads 0 in all 10 scopes. The kept labels `SQL_INSTANCE`, `WIF_POOL`, `WIF_PROVIDER` are stated by label with the D-01 reason in 135-MEASUREMENT.md ("After the rewrite", "Final"). `.github/workflows/ci-cloudrun.yml` and `scripts/bootstrap-gcp.sh` have no diff between `a720573c` and HEAD. |
| 5 | SC4: straight after the rewrite the HEAD tree matches the pre-rewrite tree except in files that held an identity value | ✓ VERIFIED | Verifier compared `git ls-tree -r --full-tree` of the backup's pre-run `main` with its commit-map image `a720573c`: 2,310 entries each, 78 paths changed (the predicted ten-value set), 0 outside `.planning/`. Blob ids are equal for `ci-cloudrun.yml`, `bootstrap-gcp.sh`, `frontend/package-lock.json`, the 4 screenshots and the 2 substituted CSVs. |
| 6 | SC4: SEED-001 marked resolved and archived to `.planning/milestones/seeds/` | ✓ VERIFIED | `git ls-files -- .planning/seeds` is empty; `.planning/milestones/seeds/` tracks SEED-001 and SEED-002. The archived seed's frontmatter has `status: resolved` and a `resolved:` block with `milestone: v6.2`, `at:`, `by: Phase 135 (History Rewrite & Reference Repoint), requirement SEC-05` and a labels-only note. The pending scrub todo cites the archived path (1 hit). CLAUDE.md keeps two `.planning/seeds/` rows (close-procedure step 7). Operator approval at checkpoint 3 (`approve`) is recorded. |
| 7 | SC5/DOC-33: every SHA citation in tracked docs that named a pre-rewrite commit now names a rewritten commit | ✓ VERIFIED | Verifier ran `python3 -I local/135-repoint.py --verify`: `REPOINT-VERIFY: ok files=2301 new_tokens_resolved=1451 stale_old=0`, and `--residual`: `REPOINT-RESIDUAL: occurrences=0 files=0`. Spot check of this phase's own records: 19 backticked short SHAs resolve to commits; the 4 that do not are non-commit hex (the synthetic all-zero project number, two manifest file hashes, the filter-repo version string). |
| 8 | SC5: any citation that never resolved is listed by count and reason, not silently kept | ✓ VERIFIED | `local/135/repoint-unresolved.tsv` has 583 rows: 581 `dead-citation`, 2 `deleted-branch-commit`. The 135-04 SUMMARY lists them by reason and token. Verifier cross-checked every token against the backup: exactly the 2 `deleted-branch-commit` tokens are commits there; no `dead-citation` token is a commit in the backup, so none is a missed repoint. |
| 9 | SC5: after the last post-rewrite commit, `doc-links.test.sh` passes in a clean checkout | ✓ VERIFIED | Verifier ran it in a throwaway `git worktree add --detach` of HEAD `e0a7e497` (removed afterwards): `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. `archive-policy.test.sh` in the same worktree: `=== ARCHIVE-POLICY PASSED ===` (11). |
| 10 | Nothing is pushed | ✓ VERIFIED | `git remote` prints nothing and no `remote.*` config exists; refs are `refs/heads/main` plus 43 tags (3 lightweight, 40 annotated). Verifier ran `git ls-remote` against the URL in `local/135/origin-url.txt` without printing it: 69 remote refs, 0 of their objects exist in the rewritten repo, 69 of 69 exist in the backup, and the remote's `main` is an ancestor of (or equal to) the backup's `main`. GitHub still holds only pre-rewrite history. |
| 11 | No value written into any tracked file, commit message or planning artifact; rewrite left no old object or ref | ✓ VERIFIED | The all-scope run (truth 2) covers HEAD files, every blob, commit and tag messages, paths and ref names at 0 for NAME, TEAM and the 10 GCP labels; this covers every phase artifact and every post-rewrite commit. `bash local/134-value-gate.sh --last-commit`: `VALUE-GATE-134: clean (186 needles, 13 values checked)`. `git ls-files -- local` is empty. Commit-map: 3,708 rows, 3,600 moved, 0 pruned; 0 refs point at a moved old commit; 0 of the 3,600 old commit objects remain; `git fsck` reports nothing beyond dangling objects. |

**Score:** 11/11 truths verified (0 present, behavior-unverified)

### Plan must-haves (merged)

The roadmap's 5 success criteria are truths 1 to 9 above. The plan-level truths add the following, each checked:

| Plan truth | Status | Evidence |
|---|---|---|
| 01: rewrite list = 10 GCP `literal:` lines + 186 Phase 134 lines; kept labels have no line | ✓ VERIFIED | Recorded `GEN:` line (`gcp_lines=10 kept=3 regex_lines=186 ... compounds=ok shapes=ok`); the post-rewrite zero in truth 4 and the kept labels' unchanged HEAD counts confirm the effect. |
| 01: prediction changed only `.planning/` ten-value files | ✓ VERIFIED | Truth 5: the actual tree diff equals 78 paths, 0 outside `.planning/`. |
| 01: baseline nonzero where the rewrite must act | ✓ VERIFIED | Recorded Before table (NAME 76, TEAM 411, GCP 471 blobs); now 0 (truth 2). |
| 02: refs main + 43 tags (40 annotated), origin removed, commit-map one row per reachable commit, no all-zero row, old HEAD gone | ✓ VERIFIED | Truths 10 and 11. |
| 02: one filter-repo run, never stacked | ✓ VERIFIED | `.git/filter-repo/` holds one `commit-map` (3,708 rows, equal to the recorded pre-run reachable count) and one `already_ran`. |
| 03: TEAM_ABBR residual only on lockfile integrity lines and binary blobs, never more than before | ✓ VERIFIED | Verifier ran `python3 -I local/135-checks.py abbr`: `integrity_blobs=7 integrity_hits=12 off_integrity_blobs=0 off_integrity_hits=0 binary_blobs=13 binary_hits=38` (before: 7/12/0/0/22/70). |
| 04: repoint commits change only SHA tokens; the repoint edits CLAUDE.md and frontend tests, and the gates still pass | ✓ VERIFIED | The frontend diff since `a720573c` is two test titles whose only change is a SHA token. Verifier ran the frontend gate at HEAD: `npm run lint` exit 0, `npx vitest run --no-file-parallelism` `Test Files 53 passed (53)`, `Tests 675 passed (675)`, `npm run build` exit 0. Backend and `.github` bytes did not change since the rewrite (no diff), so `mvn -B verify` was not re-run; the 135-04 run is recorded. |
| 04: D-16 re-fingerprint only with the mechanical proof | ✓ VERIFIED | Recorded: 1 eligible report (phase 134), re-fingerprinted through `verification.fingerprint`; the other 42 were stale before the rewrite and their digest lines are untouched. |
| 05: archive commit carries A, D and M via `--files-removed` | ✓ VERIFIED | Truth 6: the old path is untracked and the new path is tracked. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `/Users/jaime/futbold-pre-135.git` | mirror backup kept until Phase 136 | ✓ VERIFIED | Present, mode 700, 67 refs |
| `.git/filter-repo/commit-map` | old-to-new map | ✓ VERIFIED | 3,708 rows, 0 all-zero |
| `local/135-expressions.txt`, `local/135-file-info-callback.py`, `local/135-predict.py`, `local/135-repoint.py` | untracked rewrite and repoint tools | ✓ VERIFIED | Present, untracked (`git ls-files -- local` empty); repoint tool ran (truth 7). Contents not printed (they hold values). |
| `135-MEASUREMENT.md` | counts-only record with Setup, Backup, HEAD tree comparison, Image check, SHA repoint, SEED-001 archive and Final sections | ✓ VERIFIED | All sections present; the all-scope HEAD run reads 0 for every file at HEAD, this one included |
| `.planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md` | resolved, archived seed | ✓ VERIFIED | `status: resolved`, `resolved:` block |
| `scripts/__tests__/doc-links.test.sh` | `.planning/seeds/` allow-listed with written reason | ✓ VERIFIED | Entry and reason present; the lapsed research entry was removed (review WR-01) |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| filter-repo run | `local/135-expressions.txt`, callback, subst map | `--replace-text`, `--replace-message`, `--file-info-callback` | ✓ WIRED | The effect is measured: 0 values in every scope, substituted paths equal their HEAD blob |
| `local/135-repoint.py` | `.git/filter-repo/commit-map` and `ref-map` | prefix lookup | ✓ WIRED | `new_tokens_resolved=1451 stale_old=0` |
| pending scrub todo | archived SEED-001 path | backticked citation | ✓ WIRED | doc-links green in a clean checkout |
| Plan 01 predicted tree | rewritten HEAD tree | line-for-line diff | ✓ WIRED | Truth 5 reproduces the 78-path result independently |

### Data-Flow Trace (Level 4)

Not applicable: the phase renders no dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| All-scope zero for NAME, TEAM, 10 GCP values | `python3 -I local/134-measure.py --summary --format tsv --list-dir local/135-measure-cfg --values local/135-values-ten.txt` | 30 rows, 0 nonzero, scope all, 1 head, 43 tags, 0 remotes | ✓ PASS |
| SHA repoint complete | `python3 -I local/135-repoint.py --verify` / `--residual` | `stale_old=0` / `occurrences=0 files=0` | ✓ PASS |
| Value gate on last commit | `bash local/134-value-gate.sh --last-commit` | `clean (186 needles, 13 values checked)` | ✓ PASS |
| Substitution and image versions | `python3 -I local/135-checks.py versions --subst local/135-subst.tsv` | 6 of 6 `all_versions_equal_head_blob=yes`, `IMAGES distinct=15` | ✓ PASS |
| TEAM_ABBR residual | `python3 -I local/135-checks.py abbr` | 0 off-integrity text hits | ✓ PASS |
| Clean-checkout doc-links and archive-policy | throwaway worktree of HEAD | 6/0 and PASSED | ✓ PASS |
| Frontend gate | `npm run lint`, `npx vitest run --no-file-parallelism`, `npm run build` | 0 / 53 files, 675 tests passed / 0 | ✓ PASS |
| Nothing pushed | `git remote`; `git ls-remote` against the recorded URL (not printed) | no remote; 0 of 69 remote ref objects in the rewritten repo | ✓ PASS |
| Old objects gone | python over commit-map + `git cat-file --batch-check`; `git fsck` | 0 refs at moved commits, 0 old commits present, fsck clean | ✓ PASS |

### Probe Execution

Step 7c: no `scripts/*/tests/probe-*.sh` is declared by the phase; not applicable.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| PRIV-03 | 135-01, 02, 03, 05 | No blob in any ref and no commit message holds a real player name, the team name or a derived form, including pre-Phase-73 screenshots and pre-Phase-96 CSV blobs | ✓ SATISFIED | Truths 2, 3 |
| SEC-05 | 135-01, 02, 03, 05 | No blob in any ref and no commit message holds any of the 10 GCP values; 3 kept by label; SEED-001 resolved and archived | ✓ SATISFIED | Truths 4, 5, 6 |
| DOC-33 | 135-04, 05 | SHA citations resolve against the rewritten history via the commit-map; doc-links passes in a clean checkout | ✓ SATISFIED | Truths 7, 8, 9 |

No orphaned requirements: REQUIREMENTS.md maps exactly PRIV-03, SEC-05 and DOC-33 to Phase 135, and every plan's
`requirements:` list is a subset of those three.

### Anti-Patterns Found

None. The lines the phase added to `scripts/`, `docs/`, `frontend/`, `CLAUDE.md`, the archived seed, the todo and
this phase directory hold no `TBD`, `FIXME`, `XXX`, `TODO` or `HACK`. The three code-review findings (WR-01,
IN-01, IN-02) were fixed in `dcc576ff`, as `135-REVIEW-DISPOSITION.md` records; the fixed state is what doc-links
and archive-policy passed above.

### Accepted residuals (by decision, not gaps)

- The 3 kept GCP labels `SQL_INSTANCE`, `WIF_POOL`, `WIF_PROVIDER` read nonzero by design (D-01, recorded in
  REQUIREMENTS.md SEC-05).
- `TEAM_ABBR` matches only inside lockfile `integrity` strings and binary blobs (AR-134-01, D-10); measured above.
- `ORIG_HEAD`/`FETCH_HEAD` are stale text pointers, not refs; the remote branches, GitHub cached views, the backup
  deletion and OPS-26 belong to Phase 136.

### Human Verification Required

None outstanding. The two human-only judgments in this phase were blocking checkpoints answered by the operator in
the execution session and recorded verbatim: the D-12 eye check of all 15 images (`approve — all synthetic or
diagram`) and the SEED-001 resolved record (`approve`). The plans hold no deferred `<human-check>` items.

### Gaps Summary

None. The rewrite happened once, from a backup that still holds every pre-rewrite ref. Every scope of the
rewritten repository measures 0 for names, team forms and the 10 GCP values. The HEAD tree changed only in the 78
`.planning/` files that held a value. Every SHA citation that named a moved commit now names its rewritten
counterpart, and the 583 that never resolved are listed by reason. GitHub still holds only the old history.

---

_Verified: 2026-11-10T04:22:27Z_
_Verifier: Claude (gsd-verifier)_
