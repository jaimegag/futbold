# Phase 136 — Publish, Cleanup and Counts-Only Measurement (OPS-24..OPS-28, DOC-34)

This record holds labels, counts, paths and synthetic strings only. It never holds a real player name,
team-name form or GCP identity value: the real strings live in the untracked `local/` lists, and every
figure below is copied from the output of the untracked tools under `local/`, each of which runs a
SELF-LEAK scan over its own output. A line that points at a kept value says "the literal value labelled
X". Labels are `P01`..`P18` (players), `TEAM_FULL`, `TEAM_W12`, `TEAM_SLUG`, `TEAM_ABBR` and the 13 GCP
identity labels of Phase 134. The origin URL and the repository owner/name are never written here: the
push output file holds the URL line, so it is counted by flag and never printed. Later plans of this
phase append sections from the same tools and the same lists.

## Setup

- State directory: `local/136/` (untracked), with raw captures in `local/136/run/`. The push output
  (`push.txt`) and its exit status (`push.rc`) are kept there; only flag counts are quoted below.
- Pre-push measurement command, from the repo root: `python3 -I local/134-measure.py --summary --format tsv
  --list-dir local/135-measure-cfg --values local/135-values-ten.txt` (the Phase 135 ten-label run, scope
  `all`), captured to `local/136/run/prepush-ten.tsv`.
- Pre-push measurement commit: `7b7cbbfe` on `main`, the commit screened and later pushed
  (`local/136/screen-head.txt` equals `local/136/pushed-head.txt`).
- Refs measured: heads 1, remotes 0, tags 43, stash 0, notes 0, other 0. Rewrite list and measurement list
  are the Phase 135 ones: 184 expressions, 10 values.

## Pre-push measurement

Ten-label run at `7b7cbbfe` (`META scope all`, 184 expressions, 10 values). All 30 SCOPE cells read 0, so
the commit that was pushed holds no spelling of a name, a team form or a GCP value in any blob of any ref,
any commit message, any tag message, any path or any ref name.

| Category | head_files | head_binary_files | blobs | blobs_binary | commits | messages | tag_messages | ref_names | paths | stash_notes |
|---|---|---|---|---|---|---|---|---|---|---|
| NAME | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| TEAM | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| GCP (10 labels) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

## Publish (OPS-25)

- GitHub state before the push: `GH: private=true forks=0 prs=0 main_protected=false rulesets=unavailable`.
  The repository is private, has no forks and no pull requests, and `main` is not protected, so a force
  push is accepted. The rulesets endpoint was unavailable to this token, and the push result stands in for
  it.
- Remote before (`git ls-remote`, re-checked equal at the push step): 1 head (`main`), 35 tags, no other
  ref.
- Push plan from the dry run, re-run at the push step with the same refspec and the same result:
  `PUSH-PLAN: forced=36 same=0 new=8 rejected=0 total=44`. It equals the independent expectation
  (`EXPECT: forced=36 same=0 new=8 rejected=0 total=44`). Flag meanings in the porcelain output: `+` a ref
  forced to a new value, `=` a ref already identical on the remote (a tag object the rewrite left
  unchanged), `*` a new ref, `!` a rejected ref.
- `=` count is 0, not the 1 the plan predicted. The one tag the rewrite left unchanged (the only ref not in
  the filter-repo changed-refs list, `refs/tags/v0.1`) was never on the remote, so it is one of the 8 new
  tags. Forced plus same is 36 either way, and the 35 old tags plus `main` all went out forced.
- Operator approval at the D-04 checkpoint (blocking-human), verbatim: `go`. Date: 2026-11-12.
- Command, one run: `git push --porcelain --force --atomic origin <screened sha>:refs/heads/main
  'refs/tags/*:refs/tags/*'`, run from the interactive session (the executor allowlist excludes push).
  Exit status 0 (`local/136/run/push.rc`). The push output's flag counts equal the approved PUSH-PLAN:
  `forced=36 same=0 new=8 rejected=0 total=44`.
- Remote after (`git ls-remote`): 1 head and 43 tags, no other ref. `HEAD` is a symref to
  `refs/heads/main`. The (SHA, ref) set equals the 44 local refs after a C-locale sort (`diff` prints
  nothing). `main` is at the pushed commit `7b7cbbfe`. 0 remote SHAs, peeled or not, are pre-rewrite
  commit ids that `.git/filter-repo/commit-map` maps elsewhere. `T3-REFS-OK`.
- The force-push is the one-time exception to the push policy (only `main` and tags are pushed otherwise;
  a rewrite of published history needed an explicit operator approval at the push step). Rollback until
  the backup is deleted is the bare mirror outside the repo; GitHub caches keep old SHAs until a Support
  purge.
