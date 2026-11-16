# Phase 135 — Counts-Only Measurement (PRIV-03, SEC-05)

This record holds labels, counts, paths and synthetic strings only. It never holds a real player name,
team-name form or GCP identity value: the real strings live in the untracked `local/` lists, and every
figure below is copied from the output of the untracked tools under `local/`, each of which runs a
SELF-LEAK scan over its own output. A line that points at a kept value says "the literal value labelled
X". Labels are `P01`..`P18` (players), `TEAM_FULL`, `TEAM_W12`, `TEAM_SLUG`, `TEAM_ABBR` and the 13 GCP
identity labels of Phase 134. Later plans of this phase append `## After` sections from the same tools
and the same lists, row for row.

## Setup

- Measured at: commit `0400c4a8` on `main`, 2026-11-08 (HEAD tree: 2,308 entries). Plan 04's repoint maps
  this short sha to its rewritten counterpart.
- Refs measured (`--scope all`): heads 22, remotes 2, tags 43, stash 0, notes 0, other 0.
- Rewrite list `local/135-expressions.txt`: 196 lines = the 10 `literal:` GCP lines first, longest real
  value first (so each compound is replaced before the parts it contains), followed byte for byte by the
  186 lines of `local/134-expressions.txt`. The generator's check line:
  `GEN: gcp_lines=10 kept=3 regex_lines=186 measure_cfg_lines=184 subst_paths=6 order=desc-length compounds=ok shapes=ok`.
- Measurement list `local/135-measure-cfg/`: the Phase 134 pair minus the 2 `TEAM_ABBR` rows, 184 lines in
  each file (AR-134-01: that needle matches inside lockfile integrity strings and binary blobs, so it is
  classified separately below rather than counted as a zero-check).
- Rewritten GCP labels (10): `PROJECT_ID`, `PROJECT_NUMBER`, `SA_RUNTIME`, `SA_DEPLOYER`,
  `SA_COMPUTE_DEFAULT`, `SQL_CONNECTION`, `AR_PATH`, `RUN_HOST_BACKEND`, `RUN_HOST_BACKEND_PN`,
  `RUN_HOST_FRONTEND_PN`.
- Kept GCP labels (3, D-01): `SQL_INSTANCE`, `WIF_POOL`, `WIF_PROVIDER`. They are short generic resource
  names derived from the repo name, and they are load-bearing at HEAD: `.github/workflows/ci-cloudrun.yml`
  (the `workload_identity_provider:` path) and `scripts/bootstrap-gcp.sh` (the `${VAR:-default}` defaults)
  carry them as literals, and `SQL_INSTANCE` also sits in docs and script tests. Rewriting them would point
  deploy auth at a pool that does not exist. Once the project id and number are gone they identify
  nothing. The `SQL_CONNECTION` fake keeps the real instance name for the same reason.
- Fakes (D-02, synthetic strings, safe to record): project id `example-project-000000`, project number
  `000000000000`, Cloud Run host hash segment `example000`. Every compound fake (service-account emails,
  connection name, Artifact Registry path, the three Cloud Run hosts) is built from these by replacing the
  real project number, then the real project id, in the real compound, so compounds agree with their parts.
- Substitution map `local/135-subst.tsv` (D-07, D-08): `docs/images/roster.png`,
  `docs/images/match-view.png`, `docs/images/player-card.png`, `docs/images/global-stats.png`,
  `backend/src/test/resources/csvimport/test-game.csv` and `scripts/__tests__/csv-cleanup-dirty.csv`; every
  older version of each becomes its HEAD blob. `test-game-9v9.csv` is not in it (see the D-08 verdict).
- Callback `local/135-file-info-callback.py` (D-10): returns the HEAD blob for a substituted path, passes
  gitlinks through, leaves binary blobs alone (a NUL byte in the first 8,192 bytes), applies the rewrite
  list to every other text blob, and skips lines containing `"integrity"` in any `package-lock.json`.
- Tools: python3 3.12.5. `git-filter-repo` is not installed yet; its install is gated in Plan 02.
- Re-run commands (all from the repo root, all untracked tools):
  - `python3 -I local/135-gen.py`: regenerates the lists and the substitution map
  - `python3 -I local/135-predict.py`: predicts the post-rewrite HEAD tree (about 3 minutes)
  - `python3 -I local/134-measure.py --summary --format tsv --list-dir local/135-measure-cfg --values local/135-values-ten.txt`:
    the ten-label measurement; the kept labels use `--values local/135-values-kept.txt` without `--summary`
  - `python3 -I local/135-checks.py abbr | versions [--subst local/135-subst.tsv] | csv9v9 | export-images DIR`
  - raw baseline files are kept untracked in `local/135/`

## Before: category x scope

Ten-label run (`META scope all`, 184 expressions, 10 values). Rows are the Phase 134 scopes; `head_files`
and `blobs` count files and blob versions, `commits` counts commits whose diff adds or removes a needle,
`messages` counts commit messages.

| Category | head_files | head_binary_files | blobs | blobs_binary | commits | messages | tag_messages | ref_names | paths | stash_notes |
|---|---|---|---|---|---|---|---|---|---|---|
| NAME | 0 | 0 | 76 | 0 | 55 | 4 | 0 | 0 | 0 | 0 |
| TEAM | 0 | 0 | 411 | 0 | 68 | 1 | 0 | 0 | 0 | 0 |
| GCP (10 labels) | 78 | 0 | 471 | 0 | 105 | 3 | 0 | 0 | 0 | 0 |

Reading: HEAD is already clean of NAME and TEAM (Phase 134), so every remaining NAME and TEAM count is
history. The ten GCP values sit in 78 HEAD files, 471 blob versions, 105 commits and 3 commit messages, so a
zero after the rewrite (Plan 03) is not vacuous.

Kept-label run (`--values local/135-values-kept.txt`, per-label total row `*`, columns `head_files`,
`head_hits`, `blobs`, `commits`, `messages`, `tag_messages`; reported, not asserted, because they stay):

| Label | head_files | head_hits | blobs | commits | messages | tag_messages |
|---|---|---|---|---|---|---|
| SQL_INSTANCE | 81 | 271 | 397 | 101 | 3 | 1 |
| WIF_POOL | 16 | 36 | 102 | 26 | 1 | 0 |
| WIF_PROVIDER | 16 | 27 | 101 | 24 | 1 | 0 |

## Before: TEAM_ABBR classification

Over every blob reachable from any ref (`python3 -I local/135-checks.py abbr`), the two `TEAM_ABBR`
expressions split into lockfile integrity lines, other text lines, and binary blobs:

| Class | Blobs | Hits |
|---|---|---|
| Text, on a `"integrity"` line of a `package-lock.json` | 7 | 12 |
| Text, anywhere else | 0 | 0 |
| Binary | 22 | 70 |

Reading: every text hit is an integrity line of a lockfile (the callback's per-line shield leaves them
alone), and the binary blobs are skipped by the NUL rule, so the abbreviation needs no rewrite and
nothing is lost by shielding it. This matches the Phase 135 research baseline (7 blobs, 12 hits; 22 blobs,
70 hits).

## Before: image and fixture versions

Distinct blob versions per path across all refs (`python3 -I local/135-checks.py versions`):

| Path | Versions |
|---|---|
| `docs/images/roster.png` | 3 |
| `docs/images/match-view.png` | 3 |
| `docs/images/player-card.png` | 4 |
| `docs/images/global-stats.png` | 3 |
| `backend/src/test/resources/csvimport/test-game.csv` | 2 |
| `scripts/__tests__/csv-cleanup-dirty.csv` | 2 |
| `backend/src/test/resources/csvimport/test-game-9v9.csv` | 2 |

`IMAGES distinct=24` (distinct image blobs reachable from any ref, extensions `.png .jpg .jpeg .gif .webp
.ico`). With `--subst local/135-subst.tsv`, `all_versions_equal_head_blob=no` for all 6 substituted
paths, as expected before the rewrite; Plan 03 expects `yes` for each.

## D-08 verdict for test-game-9v9.csv

`CSV9V9 older_blobs=1 needle_hits=0 namelike_fields=36 namelike_not_in_head=0`

The one older version has no NAME, TEAM or GCP needle hit, and every name-like field in it also occurs in
the HEAD file, which is the Phase 134 synthetic set. **Verdict: the older version was already fabricated,
so `test-game-9v9.csv` stays out of the substitution map** (the rewrite leaves it byte-identical, so it
keeps 2 versions). The older versions of `test-game.csv` and `csv-cleanup-dirty.csv` are real and are
substituted.

## Predicted HEAD change

`PREDICT: rev=0400c4a8 entries=2308 changed=78 outside_planning=0 d01_changed=0 lockfile_changed=no subst_changed=0 name_files_after=0 team_files_after=0 gcp_files_after=0 changed_equals_ten_value_set=yes`

The real callback file, run over all 2,308 HEAD tree entries, changes 78 files: 74 under
`.planning/milestones/` and 4 elsewhere under `.planning/`, and the changed set equals the set of HEAD
text files that hold one of the ten values. `.github/workflows/ci-cloudrun.yml`,
`scripts/bootstrap-gcp.sh`, `frontend/package-lock.json` and the 6 substituted paths are byte-identical
(`d01_changed=0`, `lockfile_changed=no`, `subst_changed=0`). The transformed bytes read 0 files for NAME,
TEAM (without `TEAM_ABBR`) and the ten GCP values. The predicted tree is kept untracked at
`local/135/predicted-tree.txt`, with the changed paths in `local/135/expected-changed.txt`, for Plan 02's
tree comparison.

## Verification statuses before the rewrite

43 tracked `*-VERIFICATION.md` reports carry a `covered_digest:` line (N = 43). Read with
`verification.status` before the rewrite: 42 read `stale` (S = 42) and 1 reads `passed`. These are the
inputs to Plan 04's Phase 134 D-16 carve-out: a stale report may be re-fingerprinted rather than
re-verified only when every changed line in its covered files is a Phase 134 replacement or a Phase 135
commit-map repoint. The per-directory rows are in `local/135/verif-before.tsv`.

## Backup and rewrite

- Backup: `/Users/jaime/futbold-pre-135.git`, a bare mirror (mode 700) outside the repo and every session
  scratchpad, kept until Phase 136. `RESTORE-PROOF: ok refs=67 heads=22 tags=43 commits=3710`: an
  independent mirror clone of it carried exactly the pre-run refs, passed fsck and had the same
  `rev-list --all` count.
- Branches deleted (D-04): 21 = 19 merged into main + 2 unmerged `worktree-agent-*` branches, which now
  exist only in the backup. `refs/heads` holds only main.
- Operator answer at D-11 checkpoint 1 (blocking-human): `go`.
- Tool: Homebrew `git-filter-repo` 2.47.0, `git filter-repo --version` prints `a40bce548d2c` (same string
  as the PyPI script). Source re-read (A1, D-10): `not self._file_info_callback`,
  `def is_binary(self, contents):`, `contents[0:8192]`, `def apply_replace_text(self, contents):` and
  `def get_replace_text` are all present once, so binary blobs are skipped when a NUL byte sits in the
  first 8192 bytes (`ANCHORS: ok`).
- Command, one run only, from the repo root: `git filter-repo --force --prune-empty never
  --prune-degenerate never --replace-text --replace-message --file-info-callback`, with `FR_SUBST_MAP`
  set. Exit 0, `Completely finished after 410.49 seconds`.
- Counts: commit-map 3708 rows (equals the pre-run reachable count), 108 identical rows (old id equals
  new id), 0 pruned (no all-zero row), ref-map 45 rows. Refs after: `refs/heads/main` plus the same 43 tag
  names, 40 annotated. No remote (origin removed by filter-repo). New HEAD `a720573c` is the commit-map
  image of the pre-run HEAD (A3: main was not replaced). No ref points at an id the maps send elsewhere,
  the old HEAD object is gone, and `git fsck` exits 0.
- Done by filter-repo itself: reflog expired (0 entries left), `gc` run (0 loose objects, 1 pack with
  25545 objects, 22935 KiB), final `reset --hard` (tree clean afterwards).
- Ledgers: 91 `.git/gsd-plan-head-before-*` ledgers; 88 named a commit in the commit-map and were
  overwritten with the new id, 3 named commits outside main and the tags (unmapped, left as is). Their
  pre-rewrite copies are in `local/135/ledgers-before/`. `ORIG_HEAD` and `FETCH_HEAD` were left in place:
  stale text pointers, not refs and not gc roots. `/gsd-undo` cannot roll back across the rewrite; the
  mirror is the rollback until Phase 136.
- Left for Phase 136: re-add origin from the recorded URL, force-push main and the 43 tags, delete the
  remote branches and refs, GitHub cached views, delete the backup, OPS-26 verification. Nothing was
  pushed.

## HEAD tree comparison

Straight after the rewrite, `git ls-tree -r --full-tree` of the rewritten HEAD (2310 entries) equals
`local/135/predicted-tree.txt` line for line. Against the backup's tree of the pre-run HEAD, 78 paths
changed (the expected 78), 0 of them outside `.planning/`.
`.github/workflows/ci-cloudrun.yml`, `scripts/bootstrap-gcp.sh` and `frontend/package-lock.json` keep
their blob ids.

## After the rewrite: category x scope

Ten-label run on the rewritten repository (`META scope all`, 184 expressions, 10 values, 1 head, 43 tags,
0 remotes, 0 stash, 0 notes). All 30 SCOPE cells read 0, so no spelling of a name, a team form or a GCP
value is left in any blob of any ref, any commit message, any tag message (the 40 annotated tag messages
went through `--replace-message`), any path or any ref name.

| Category | head_files | head_binary_files | blobs | blobs_binary | commits | messages | tag_messages | ref_names | paths | stash_notes |
|---|---|---|---|---|---|---|---|---|---|---|
| NAME | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| TEAM | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| GCP (10 labels) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

Before: NAME 76 blobs, TEAM 411 blobs, GCP 471 blobs (see "Before: category x scope").

Kept-label run (`--values local/135-values-kept.txt`, per-label total row `*`). All three read nonzero at
HEAD by design (D-01): they are the values the deploy auth and the bootstrap script need, so they were
not rewritten. NAME and TEAM read 0 in the same run.

| Label | head_files | head_hits | blobs | commits | messages | tag_messages | Why kept (D-01) |
|---|---|---|---|---|---|---|---|
| SQL_INSTANCE | 81 | 271 | 379 | 101 | 3 | 1 | the literal value labelled SQL_INSTANCE is the `${VAR:-default}` default in `scripts/bootstrap-gcp.sh` (lines 19, 24, 25 hold the three kept defaults) and is referenced across the docs and runbooks |
| WIF_POOL | 16 | 36 | 94 | 26 | 1 | 0 | the literal value labelled WIF_POOL sits in `.github/workflows/ci-cloudrun.yml` line 194 and in `scripts/bootstrap-gcp.sh` |
| WIF_PROVIDER | 16 | 27 | 93 | 24 | 1 | 0 | the literal value labelled WIF_PROVIDER sits in `.github/workflows/ci-cloudrun.yml` line 194 and in `scripts/bootstrap-gcp.sh` |

Before (blobs only changed): SQL_INSTANCE 397, WIF_POOL 102, WIF_PROVIDER 101. Head files, hits, commits and
messages are unchanged, as expected for values that were left alone; the blob count fell because
older file versions were replaced or merged by the rewrite.

## After: TEAM_ABBR residual

Before: `ABBR integrity_blobs=7 integrity_hits=12 off_integrity_blobs=0 off_integrity_hits=0 binary_blobs=22 binary_hits=70`
After:  `ABBR integrity_blobs=7 integrity_hits=12 off_integrity_blobs=0 off_integrity_hits=0 binary_blobs=13 binary_hits=38`

AR-134-01 / D-10 holds: every remaining text hit is on an `integrity` line of a `package-lock.json` blob
(same 7 blobs and 12 hits as before), no off-integrity text hit exists, and the binary blobs went down
from 22 to 13 (the older screenshot versions are gone), never up.

## After: image and fixture versions

| Path | Versions before | Versions after |
|---|---|---|
| `docs/images/roster.png` | 3 | 1 |
| `docs/images/match-view.png` | 3 | 1 |
| `docs/images/player-card.png` | 4 | 1 |
| `docs/images/global-stats.png` | 3 | 1 |
| `backend/src/test/resources/csvimport/test-game.csv` | 2 | 1 |
| `scripts/__tests__/csv-cleanup-dirty.csv` | 2 | 1 |
| `backend/src/test/resources/csvimport/test-game-9v9.csv` | 2 | 2 |

`IMAGES distinct`: 24 before, 15 after. The drop of 9 equals the older screenshot versions
(2 + 2 + 3 + 2 over the four `docs/images` paths). With `--subst local/135-subst.tsv`,
`all_versions_equal_head_blob=yes` for all 6 substituted paths (D-07), and `test-game-9v9.csv` keeps its 2
versions (D-08 verdict).

## Image check (D-12)

Operator response, verbatim: `approve — all synthetic or diagram`

| NN | Path | Versions of path | Verdict |
|---|---|---|---|
| 01 | `.planning/milestones/v5.0-phases/92-stats-page-defaults-mobile-readability/92-ux14-360.png` | 1 | synthetic |
| 02 | `.planning/milestones/v5.0-phases/92-stats-page-defaults-mobile-readability/92-ux14-390.png` | 1 | synthetic |
| 03 | `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-view07-scoped-360.png` | 1 | synthetic |
| 04 | `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-view08-detail-360.png` | 1 | synthetic |
| 05 | `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-view09-inert-360.png` | 1 | synthetic |
| 06 | `docs/images/arch-gcp.png` | 1 | diagram |
| 07 | `docs/images/arch-logical.png` | 1 | diagram |
| 08 | `docs/images/arch-railway.png` | 1 | diagram |
| 09 | `docs/images/futbold-arch.png` | 1 | diagram |
| 10 | `docs/images/global-stats.png` | 1 | synthetic |
| 11 | `docs/images/match-timeline.png` | 1 | diagram |
| 12 | `docs/images/match-view.png` | 1 | synthetic |
| 13 | `docs/images/pitch-view.png` | 1 | diagram |
| 14 | `docs/images/player-card.png` | 1 | synthetic |
| 15 | `docs/images/roster.png` | 1 | synthetic |

Images checked: 15; synthetic: 9; diagram: 6.

Checkpoint date: 2026-11-09.

## SHA repoint

Tool `local/135-repoint.py` (untracked), frozen map `local/135/repoint-map.tsv` (1,451 distinct tokens: 1,449
commit-map prefixes and 2 tag-object prefixes), built from the commit-map (3,708 rows) and the ref-map. Counts
below are occurrences, not distinct tokens (the distinct counts follow the dry-run line).

`REPOINT-DRY: files_scanned=2311 tokens=12294 occurrences_to_change=4650 files_to_change=788 resolved_changed=4648 resolved_unchanged=85 tag_objects=2 already_new=28 lengthened=0 ambiguous_old=0 collisions=0 deleted_branch=7 dead=1250 non_commit_objects=0 not_git_ids=6274 nokeyword=868`

`DISTINCT: tokens=4804 changed_tokens=1451 unresolved_tokens=583`

Occurrences changed by area (4,650 occurrences in 788 files):

| Area | Occurrences | Files |
|---|---|---|
| `.planning/milestones/` | 4,402 | 741 |
| other `.planning/` | 237 | 43 |
| `CLAUDE.md` | 7 | 1 |
| `docs/` | 2 | 1 |
| `frontend/` | 2 | 2 |

- Lengthened prefixes: 0. Ambiguous old prefixes: 0. Collisions with a rewritten object: 0.
- Never resolved, by reason (tokens listed only in the 135-04 SUMMARY): `deleted-branch-commit` 2 tokens / 7
  occurrences (commits that exist only on the two deleted unmerged branches, kept in the backup);
  `dead-citation` 581 tokens / 1,250 occurrences (hex near a commit, sha or hash word or a backtick that is
  no object of this repo or of the backup, mostly commit ids of other repositories).
- Spot-check (Pitfall 6): 10 of the 868 resolved occurrences with no keyword nearby (272 files), drawn evenly across
  paths and read at the cited line: 10 real citations, 0 removed from the map.
- Commit messages (filter-repo translated them itself): `MESSAGES: tokens=150 resolving=105 stale_old=0 unresolved=45`.
- Repoint commits (rewritten ids): `1fc79182` (CLAUDE.md, 7 replacements, 1 file) and `f4851412` (4,643
  replacements, 787 files); both pass `--verify-commit` (token-only). Plus `--verify` over all tracked files:
  `REPOINT-VERIFY: ok files=2297 new_tokens_resolved=1451 stale_old=0`; `--residual`:
  `REPOINT-RESIDUAL: occurrences=0 files=0`.
- Gates after the repoint, each equal to the Phase 134 baseline: `archive-policy.test.sh` 11 passed, 0 failed;
  `doc-links.test.sh` 6 passed, 0 failed; frontend lint and build green, vitest (serial) `Test Files  53 passed (53)`
  and `Tests  675 passed (675)`; `mvn -B verify` Tests run 201 and 119, Failures 0, Errors 0, Skipped 0; all 13
  `scripts/__tests__` SUITE lines and the per-file test counts identical to the baselines.

## Verification fingerprints (D-16)

Fingerprinted reports: 43; stale before the rewrite: 42; stale after the repoint: 43; eligible and re-fingerprinted: 1.

Eligible: phase 134 only (not stale before the rewrite, stale after the repoint). Of its 20 covered files, 16
moved since the rewritten HEAD (14 Phase 134 planning files, `CLAUDE.md`, one frontend test file); each passed
the replacement-only proof against that HEAD, and none is in the rewrite's expected-changed list. Its
`covered_digest:` came from `verification.fingerprint` and it now reads `passed`. The other 42 reports were
already stale before the rewrite (ineligible by definition; Phase 134 D-19 and the pending todo
`2026-11-05-fix-stale-archived-verification-reports.md` carry them), and their `covered_digest:` lines are
byte-identical to the rewritten HEAD.

## SEED-001 archive

- Old path: `.planning/seeds/SEED-001-gcp-identity-history-scrub.md`. New path:
  `.planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md`. Archive commit: `77d7266d`
  (`docs(135-05): resolve and archive SEED-001 (SEC-05)`), committed through `gsd-tools query commit` with
  `--files-removed` for the old path; `git show --no-renames --name-status` of it lists exactly one A (new
  path), one D (old path) and one M (the pending todo).
- The seed reads `status: resolved` with a `resolved:` block (milestone v6.2, 2026-11-09, by Phase 135 SEC-05).
  It was approved by the operator at D-11 checkpoint 3 before the commit. It holds 0 values of the ten labels
  (`--where` prints nothing).
- Todo citation: line 14 of `.planning/todos/pending/2026-11-03-scrub-minors-names-from-head-and-history.md`
  now cites the archived path, in the same commit. The todo stays pending (Phase 136).
- Close-procedure results: step 1 (ALLOW_ABSENT / repoint first) and step 4 (clean-checkout doc-links) were
  rehearsed in a throwaway worktree before the commit (`SEED-DRYRUN: doc-links=ok archive-policy=ok
  seeds-rows=2 where=empty`); step 3 (repoint the other live citation) is the todo edit above; step 5 (one
  commit for move plus repoint) holds; step 7: CLAUDE.md keeps two `.planning/seeds/` rows (`stays live` and
  `archive`) and `git ls-files -- .planning/milestones/seeds/` lists SEED-001 and SEED-002. The emptied local
  `.planning/seeds/` directory was left alone (untracked by git).

## Final

Ten-label all-scope run at the archive commit (`META scope all`, 184 expressions, 10 values, 1 head, 43 tags, 0 remotes,
0 stash, 0 notes): 30 of 30 SCOPE cells read 0.

| Category | head_files | head_binary_files | blobs | blobs_binary | commits | messages | tag_messages | ref_names | paths | stash_notes |
|---|---|---|---|---|---|---|---|---|---|---|
| NAME | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| TEAM | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| GCP (10 labels) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

Kept labels (D-01, `--values local/135-values-kept.txt`, total row; NAME and TEAM read 0):

| Label | head_files | head_hits | blobs | commits | messages | tag_messages |
|---|---|---|---|---|---|---|
| SQL_INSTANCE | 81 | 271 | 410 | 101 | 3 | 1 |
| WIF_POOL | 16 | 36 | 96 | 26 | 1 | 0 |
| WIF_PROVIDER | 16 | 27 | 95 | 24 | 1 | 0 |

Head files, hits, commits and messages equal the post-rewrite run; the blob counts rose by 31, 2 and 2 because
the SHA repoint commits (135-04) wrote new versions of files that carry these kept values.

SUITE lines (all 13 equal to `local/134/gate-baseline.txt`, archive-policy included):

```
SUITE archive-policy.test.sh exit=0 passed=11 failed=0
SUITE ci-classify-backend-failure.test.sh exit=0 passed=23 failed=0
SUITE ci-verify-backend-origin.test.sh exit=0 passed=29 failed=0
SUITE ci-wiring.test.sh exit=0 passed=41 failed=0
SUITE confirm-target.test.sh exit=0 passed=143 failed=0
SUITE csv-cleanup.test.sh exit=0 passed=13 failed=0
SUITE db-import-local.test.sh exit=0 passed=4 failed=0
SUITE db-migration.integration.test.sh exit=0 passed=56 failed=0
SUITE deploy-cloudrun-resolution.test.sh exit=0 passed=41 failed=0
SUITE doc-links.test.sh exit=0 passed=6 failed=0
SUITE failsafe-binding.test.sh exit=0 passed=31 failed=0
SUITE identity-scrub.test.sh exit=0 passed=45 failed=0
SUITE seed-demo.test.sh exit=0 passed=61 failed=0
```

- Repoint: `REPOINT-VERIFY: ok files=2298 new_tokens_resolved=1451 stale_old=0`; `REPOINT-RESIDUAL: occurrences=0 files=0`.
- Refs: exactly `refs/heads/main` plus 43 tags; `git remote` prints nothing; `git ls-files -- local` is empty.
- The closing all-scope ten-run at the final HEAD and the clean-checkout `doc-links.test.sh` run follow this
  commit; their results are in 135-05-SUMMARY.md.
