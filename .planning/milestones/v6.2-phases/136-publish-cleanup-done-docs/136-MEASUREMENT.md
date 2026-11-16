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

## CI fix before the deploy (OPS-27)

- The red run: Cloud Run CI/CD run 43300928451 (workflow_dispatch, head `7b7cbbfe`, 2026-11-12), dispatched
  by Plan 136-02 Task 1. Job conclusions: test-backend success, test-frontend success, test-scripts
  failure, security-scan failure, deploy skipped. The failed test-scripts step was `Run DB-migration
  integration test`, `Results: 33 passed, 23 failed` (the local run at the base reads 56 passed, and 33 + 23
  is the same 56). The security-scan job printed `SECURITY SCAN: FOUND`. The last green run was 41363892186
  (2026-11-01). Neither cause is a Phase 136 change.
- Defect 1 (security-scan): the frontend image only (the backend image and both dependency scans were
  clean). libxslt 1.1.43-r3 in the Alpine 3.24.4 base, with CVE-2026-125350, CVE-2026-87636 and
  CVE-2026-9947 (all HIGH), fixed in 1.1.43-r4. Fix: the runtime stage of `frontend/Dockerfile` now reads
  `RUN apk upgrade --no-cache libxslt`, replacing the brotli-libs/curl/libcurl line, whose drop condition is
  met (the base ships brotli-libs 1.2.1-r0 and curl and libcurl 8.23.0-r0). The image built from it
  carries libxslt 1.1.43-r4. `.trivyignore.yaml` is unchanged: these are real HIGHs with a fix available
  (rule 2(b)). Local banner after the fix: `SECURITY SCAN: PASSED` (trivy 0.76.1, vulnerability DB
  UpdatedAt 2026-11-12).
- Defect 2 (test-scripts): `ubuntu-latest` moved from ubuntu-24.04 (psql and pg_dump 16.15) to ubuntu-26.04
  (18.6). The importers' load is `psql -v ON_ERROR_STOP=1 -f` against a postgres:16 server. Reproduced on
  a migrated, fixture-loaded postgres:16 database with the exporters' own flags:
  - `LINE: 13`
  - `STATEMENT: SET transaction_timeout = 0;`
  - `SERVER-ERROR: unrecognized configuration parameter "transaction_timeout"`
  - `REPRO: dump_major=18 load_rc=3 players=0`
  - `CONTROL: dump_major=16 load_rc=0 players=3`
  - `RECIPE: os=26.04 dump_major=16 load_rc=0 players=3` (ubuntu:26.04 linux/amd64, client 16.16 from the
    PostgreSQL apt repository, exactly the commands of the new workflow step)
  The importers TRUNCATE before the load, so the target is already empty when the load stops.
- Fix chosen for defect 2: option (b), one `Install PostgreSQL 16 client` step directly after checkout in
  the test-scripts job of both workflows (identical node; with that step removed each file equals the base
  document; every job keeps `runs-on: ubuntu-latest`). (a) pinning `runs-on: ubuntu-24.04` was not taken: it
  hides the dependency on one default client and returns when 24.04 is retired. (c) making the scripts
  tolerate a newer client was not taken: PostgreSQL does not load a newer dump into an older major, and
  stripping lines patches a moving format. Also corrected: the IT's preflight hint (it told readers the
  distribution default client is preinstalled) and `docs/DB-MIGRATION.md` (client-major prerequisite plus a
  Troubleshooting entry that quotes the server error).
- Local gates at the commit to push: db-migration IT `Results: 56 passed, 0 failed` (container started
  on 127.0.0.1:55432, so not a skipped run; it passes at the base too, so it shows no regression and is not
  the proof of the fix), failsafe-binding `Results: 31 passed, 0 failed`, ci-wiring `Results: 41 passed, 0
  failed`, frontend lint, 675 unit tests (53 files) and build green, the security scan above. doc-links:
  run on the commit to push, clean worktree.
- Named residuals:
  - R1. No client-version check in `scripts/db-export-*.sh` or `scripts/db-import-*.sh`: it would be a new
    guard (rule 2(a)); the docs entry covers the operator hazard.
  - R2. No major assertion in the CI version step: the IT reds loudly on a mismatch (run 43300928451 shows
    it) and the step prints both versions.
- The real-runner proof of the client fix is Plan 136-02's dispatch.

## Deploy (OPS-27)

- This was the second dispatch. The first (run 43300928451 on `7b7cbbfe`) went red on test-scripts (the
  PostgreSQL 18 client of ubuntu-26.04 against a postgres:16 server) and security-scan (libxslt), and Plan
  136-06 fixed both (see the section above). Each dispatch had its own explicit, fresh operator approval.
- Workflow `Cloud Run CI/CD`, event `workflow_dispatch`, run id 43317352331, head `196d3957` (equal to
  `local/136/pushed-head.txt`, the commit Plan 136-06 pushed to `main`), conclusion success.
- Job conclusions:
  - test-backend: success
  - test-frontend: success
  - test-scripts: success
  - security-scan: success
  - deploy: success
- Wall time: 8.7 minutes (createdAt 22:10:06Z, updatedAt 22:18:48Z, 2026-11-12), about 9 minutes.
- Live check (D-05): the manager logged in on the live site and opened `/roster`. Operator's answer,
  verbatim: `roster ok` (2026-11-12).
- OPS-27 holds: the rewritten tree was built, tested, scanned and deployed by the only live deploy path, and
  the roster loads for the manager.

## GitHub-side exposure (OPS-28)

- GitHub state after the push: `GH: private=true forks=0 prs=0 main_protected=false rulesets=unavailable`.
  The repository is still private, with no forks and no pull requests.
- Probe output (`python3 -I local/136-probe.py`, untracked; summary in `local/136/probe-summary.txt`),
  copied verbatim. Counts only; the per-commit rows stay in untracked `local/136/probe-raw.tsv`.

```text
PROBE: sampled=107 on_remote=105 ok200=105 gone=2 errors=0 controls=ok seed=136
PROBE-CAT tags sampled=35 ok200=35 gone=0 errors=0
PROBE-CAT main sampled=1 ok200=1 gone=0 errors=0
PROBE-CAT names sampled=21 ok200=19 gone=2 errors=0
PROBE-CAT random sampled=50 ok200=50 gone=0 errors=0
PROBE-REMOTE yes ok200=105 gone=0 errors=0
PROBE-REMOTE no ok200=0 gone=2 errors=0
PROBE-NAMES commits_in_backup=21 in_sample=21
```

- Sample design (D-02). Only pre-rewrite commit ids that the rewrite changed (old id not equal to new id
  in `local/136-commit-map`) are eligible; the commits it left unchanged are still part of the published
  history and are excluded. Four categories, a commit in two categories counted in both:
  - `tags`: the old targets of the remote's 35 tags (peeled where annotated);
  - `main`: the old remote `main` tip;
  - `names`: every commit in the backup whose diff adds or removes a real full name (pickaxe over the
    backup, names passed to git's argv only). The source todo expected 19; 21 were measured and are
    recorded as found (the backup also holds Phase 134's scrub commits);
  - `random`: 50 further commits that were on GitHub before the push, drawn with seed 136.
- Controls, run before any count: the pushed head read 200 and an all-`f` id read 404/422, so the
  probe is not vacuous (an auth, rate-limit or network failure would have stopped it as a setup error).
  Every sampled id landed in exactly one of 200, 404/422 or error, and the three counts sum to 107.
- Reading. Every one of the 105 sampled commits that was ever on GitHub is still served by SHA after the
  force-push, including 19 of the 21 name commits. The 2 that read 404/422 were never pushed. This is the
  expected state after a force-push: cached views keep old commits reachable by SHA until GitHub Support
  purges them.
- The probe only measures; any GitHub purge acts on the whole repository at once, so probing a sample does
  not leave anything partly purged. The sample size only sets how strong this record is.
- Purge request (D-01): filed 2026-11-13 by the operator through the GitHub Support portal (category
  Repositories > Repository features > Branches; GitHub's triage assistant judged it in scope). Ticket
  reference saved at `local/136/support-ticket.txt` (untracked). Fields sent, by label: repository
  owner/name, affected pull requests 0, the first changed commit from filter-repo, no LFS objects, 0 forks
  and a private repository, every branch and tag force-pushed with no other ref on the remote, the reason
  (personal data of minors, which credential rotation cannot mitigate), the ask (remove cached views and
  garbage-collect the dangling objects) and the probe count as evidence. Status: **purge pending**. Not
  awaited (D-01).
- OPS-28 is met on its written-down branch: the remaining exposure is recorded as two preconditions to
  going public in `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md` (section
  "Preconditions (OPS-28, v6.2 Phase 136)").

## Cleanup (OPS-24, OPS-26)

- Operator approval at the D-06 checkpoint (Plan 136-04 Task 2, blocking-human), verbatim: `go`. Date:
  2026-11-13. The checkpoint listed exactly the commands run below and no clone deletion (`CLONES:
  candidates=13 holding_old=0`).
- Preconditions that held at the checkpoint, by sentinel: `T3-REFS-OK` (Plan 136-01, the remote holds
  `main` plus 43 tags, all rewritten), `T1-DEPLOY-OK` and the operator's `roster ok` (Plan 136-02), the
  probe counts and the filed Support request `filed` (Plan 136-03), and this plan's `T1-ENGINE-OK` and
  `T1-CLONES-OK`.
- Backup deleted (OPS-24): `/Users/jaime/futbold-pre-135.git`, guarded first by
  `local/135/backup-path.txt` holding exactly that path and the directory being a bare repository. At
  deletion it held 3,710 commits (`rev-list --all --count`), 22 heads and 43 tags, about 20 MB, and was
  the only copy of the 2 unmerged `worktree-agent-*` branches, which are gone for good. Command: `rm -rf
  /Users/jaime/futbold-pre-135.git`. The path no longer exists. The Phase 135 D-13 restore procedure is
  no longer possible from here on.
- `.git/filter-repo/` removed (D-07) after `shasum -a 256 local/136-commit-map` matched
  `local/136/commit-map.sha256`; the same match re-checked after the removal. The commit-map is kept
  untracked at `local/136-commit-map` for the make-public sweep. Entries removed: `already_ran`,
  `changed-refs`, `commit-map`, `first-changed-commits`, `ref-map`, `suboptimal-issues`.
- Branches: `refs/heads` holds only `main`. The other 21 of the 22 were deleted in Phase 135 (D-04), and
  `main` is rewritten.
- Reflog (D-08): 34 entries on `HEAD` and 34 on `main` before; `git reflog expire --expire=now --all`,
  then `git gc --prune=now`, then `git worktree prune`, all exit 0. After: `reflog_head=0 reflog_main=0`.
- gc result (`git count-objects -v`): before 1,221 loose and 25,545 packed in 1 pack; after 0 loose,
  26,771 packed in 1 pack, prune-packable 0, garbage 0.
- `git fsck --unreachable --no-reflogs --no-progress`: 0 lines (one unreachable blob before, a planning
  file draft that was not an old id). `git fsck --no-progress`: exit 0. Worktrees 1, stash 0.
- Other clones: none, operator statement 2026-11-10 (D-06). Local search for git directories, each
  tested against every pre-rewrite commit id the rewrite changed:

  | Root | Depth | Candidates | Holding old | Deleted |
  |---|---|---|---|---|
  | workspace (`/Users/jaime/workspace`) | 4 | 12 | 0 | 0 |
  | home (`/Users/jaime`) | 2 | 1 | 0 | 0 |
  | `/private/tmp` | 8 | 0 | 0 | 0 |
  | `$TMPDIR` | 6 | 0 | 0 | 0 |
  | Total | | 13 | 0 | 0 |

  This repository's own `.git` and the backup are excluded from the candidates. Under `/private/tmp`,
  10 leftover directories from an earlier session's synthetic scratch were not accepted by git (no
  `HEAD` or `config`); their one pack of 40 objects holds 0 old commit ids and shares 0 objects with
  this repository, so they are not candidates. Desktop, Documents and Downloads were not searched; the
  operator statement covers them.
- Text pointers left by design: `FETCH_HEAD` and 3 `.git/gsd-plan-head-before-*` ledgers name
  pre-rewrite ids as 40-character text, and no object exists for any of them (`FETCH_HEAD`'s id is a
  commit-map old id; the 3 ledger ids are not in the commit-map). `ORIG_HEAD` names a rewritten commit
  reachable from `main`, not an old id.
- D-09: OPS-26 covers git objects only. The operator's working data in `local/` (stats exports, database
  exports and pre-phase snapshots) is not git objects, is out of scope and was not touched.

## All-objects measurement (OPS-26)

- Engine change (D-08 step 4): `local/134-measure.py` (untracked) gained `--scope objects`. It does
  everything `--scope all` does, then lists `git cat-file --batch-all-objects` (blobs, commits, tags
  and trees, unreachable ones included) and reads every listed object's raw bytes through the same
  needles: commit and tag bytes include their messages, tree bytes include entry names. It adds
  `META objects` (objects read), `META objects_listed`, and 12 SCOPE rows `obj_blobs`, `obj_commits`,
  `obj_tags` and `obj_trees` per category. Regression proof: the ten-label and kept-label `--scope all`
  runs were byte-identical (`cmp`) before and after the edit, and the original engine is kept at
  `local/136/run/134-measure.py.orig`.
- Measured after the cleanup at `5198f5ea` on `main` (refs: heads 1, remotes 1, tags 43, stash 0, notes
  0, other 0). Objects read = objects listed = store count = 26,771: 7,963 blobs, 3,743 commits, 40 tags
  and 15,025 trees, all in 1 pack, 0 unreachable. Before the cleanup the store held 26,766 objects, one of
  them unreachable: the todo commit `5198f5ea` added 6 objects and `git gc --prune=now` removed the 1
  unreachable one.
- Ten-label run (`META scope objects`, 184 expressions, 10 values): all 42 SCOPE cells read 0, so no
  object in the local store, reachable or not, holds a name, a team form or a rewritten GCP value.

| Category | head_files | head_binary_files | blobs | blobs_binary | commits | messages | tag_messages | ref_names | paths | stash_notes | obj_blobs | obj_commits | obj_tags | obj_trees |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| NAME | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| TEAM | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| GCP (10 labels) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

- Kept-label run (the 3 GCP values kept by design, D-01; `--summary --scope objects`): GCP `obj_blobs`
  435, `obj_commits` 3, `obj_tags` 1, `obj_trees` 0; NAME and TEAM 0 in every `obj_` row. The nonzero GCP
  cells show the needles fire over the object pass, so the ten-label zeros are not vacuous. The
  pre-cleanup kept-label run read GCP `obj_blobs` 436; the one fewer is the unreachable planning-file
  draft that `git gc --prune=now` removed.
- `TEAM_ABBR` is not in the measurement list (AR-134-01): that needle matches inside lockfile integrity
  strings and binary blobs, and Phase 135 classifies it separately (`135-MEASUREMENT.md`, "After:
  TEAM_ABBR residual").
- SELF-LEAK: 0 lines in either output.
- Re-run, from the repo root: `python3 -I local/134-measure.py --summary --format tsv --scope objects
  --list-dir local/135-measure-cfg --values local/135-values-ten.txt` (ten-label), and the same with
  `--values local/135-values-kept.txt` (kept labels). Each run takes about 2.5 minutes.
