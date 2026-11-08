# Phase 135: History Rewrite & Reference Repoint - Research

**Researched:** 2026-11-08
**Domain:** `git filter-repo` 2.47.0 in-place history rewrite of a 3,703-commit repo, mirror backup and restore, SHA repointing from the commit-map
**Confidence:** HIGH (filter-repo behaviour was read from the 2.47.0 source and then reproduced on a synthetic repo and on a full rehearsal clone of this repo; the one MEDIUM item is the Homebrew install, see A1)

**Standing rule honoured:** this file holds labels, paths and counts only. No real player name, team name or GCP identity value appears in it.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**GCP identity scope (SEC-05)**
- **D-01:** **Rewrite 10 identity values, keep 3.** The labels `SQL_INSTANCE`, `WIF_POOL` and
  `WIF_PROVIDER` are left out of the replacement list. They are short generic resource names derived
  from the repo name, and they are load-bearing at HEAD:
  - `.github/workflows/ci-cloudrun.yml:194`: the `workload_identity_provider:` path carries the
    pool and provider names as literals
  - `scripts/bootstrap-gcp.sh:19,24,25`: they are the `${VAR:-default}` defaults
  - `SQL_INSTANCE` also sits in `docs/CLOUD-RUN-SETUP.md`, `docs/DB-MIGRATION.md`,
    `scripts/__tests__/deploy-cloudrun-resolution.test.sh`, `identity-scrub.test.sh` and
    `db-migration.integration.test.sh` (container-name scaffolding, lines 32/33/188)

  Rewriting them would point deploy auth at a pool that does not exist. Once the project id and
  number are gone they identify nothing. The record states them by label, with this reason. SEC-05 in
  REQUIREMENTS.md, ROADMAP Phase 135 (goal, criterion 4, scope notes) and PROJECT.md were amended in
  this discuss commit to read "10 project-specific values". The measurement's GCP zero-check covers
  the 10, and the 3 are reported nonzero on purpose. — **Reversibility:** costly — scrubbing them later
  means a second history rewrite plus a de-hardcoding commit and new GitHub variables.
- **D-02:** **Same-shape fakes.** Each of the 10 values maps to a fake of the same shape: an
  example-style project id, a 12-digit zero-style project number, and service-account emails, the SQL
  connection name, the Artifact Registry path and the Cloud Run hosts built consistently from those
  fakes. Old runbooks then still read as valid commands. The planner picks the exact strings. Rules:
  - no fake may look like a real third-party project
  - compound values must agree with the parts they contain
  - replacement order must handle values that contain other values (the project id sits inside the
    SA emails, the connection name and the AR path), longest first or whole compound first
  - where a compound value contains `SQL_INSTANCE`, the instance part keeps its real generic name
    (D-01)

  The GCP lines go into the same `local/` expressions file as the Phase 134 names (Phase 134 D-09) and
  are generated from `local/seed-001-values.txt` without printing any value.

**Where the rewrite runs, branches, tags**
- **D-03:** **In place on this repo**, with `git filter-repo --force`, after the backup has been
  proven to restore (D-05). Untracked `local/`, `frontend/.env.local`, `.claude/` and node_modules stay
  where they are. filter-repo removes `origin`, and Phase 136 re-adds it. The planner records which
  of reflog expiry and gc filter-repo does itself, and what is left for OPS-26 in Phase 136.
- **D-04:** **Delete all 21 non-main local branches before the rewrite.** 19 are merged into main.
  The 2 others, `worktree-agent-a19f968b` and `worktree-agent-aff61f90`, hold 1 unmerged commit each
  from March and April. The mirror backup keeps them until Phase 136 deletes it. The rewrite then
  covers `main` and the 43 tags only, and the branch half of OPS-26 is done early (Phase 136 still
  verifies it). The `origin/*` remote-tracking refs: whatever filter-repo does with them, the
  post-rewrite measurement must show no ref at a pre-rewrite commit except refs inside `.git/filter-repo/`.
- **D-05:** **Backup:** `git clone --mirror` to a path outside the repo. It is proven by restoring
  into a scratch directory and comparing `git for-each-ref` (every ref, all 43 tags) against the
  source. The path is the planner's choice, outside the repo and outside the session scratchpad,
  because it must survive until Phase 136. The path is recorded in the SUMMARY.
- **D-06:** **Tags keep their names** (all 43) and point at their rewritten commits. The 40
  annotated tag objects are rewritten and their messages go through `--replace-message`.

**Images and CSV fixtures (PRIV-03)**
- **D-07:** **Every older version of the 4 screenshot paths becomes today's HEAD file:**
  `docs/images/roster.png`, `match-view.png`, `player-card.png`, `global-stats.png`, with 2, 2, 3 and
  2 older versions. This is done by blob substitution keyed by path, not by deletion, so old READMEs at
  old tags still render. HEAD bytes stay identical. Old READMEs at old tags will show today's
  screenshots, which is accepted.
- **D-08:** **Every older version of the pre-Phase-96 CSV fixtures becomes today's HEAD file:**
  `backend/src/test/resources/csvimport/test-game.csv` and `scripts/__tests__/csv-cleanup-dirty.csv`,
  1 older version each. The text list is not relied on, because those files may hold players outside
  the 18. The planner checks whether the older version of `test-game-9v9.csv` (2 versions) was
  fabricated. If it was not, it gets the same treatment.
- **D-09:** **The other images are checked by eye only, not substituted.** That is `arch-*.png`,
  `futbold-arch.png`, `match-timeline.png`, `pitch-view.png` and the 5 archived phase 92/93 PNGs:
  diagrams, single-version files, or files already recorded as synthetic.
- **D-10:** **AR-134-01 carries over unchanged.** The team abbreviation must not be applied to binary
  blobs or to lockfile `integrity` lines. Confirm in the installed filter-repo release whether
  `--replace-text` skips binary blobs (Phase 134 assumption A2: re-read `get_replace_text` in the
  installed source). If it does not, add context rules. The criterion-4 tree comparison is the
  backstop.

**Stop points and failure handling**
- **D-11:** **Operator checkpoints, in order:**
  1. **Before filter-repo runs.** The backup has restored with identical refs and the 21 branches are
     deleted. Show the exact command and wait for the operator's go.
  2. **After the post-rewrite measurement.** Present the category × scope table (NAME, TEAM and the 10
     GCP labels at 0, the 3 D-01 labels nonzero by design) and the HEAD tree comparison. The operator
     then does the image check by eye (D-12) before any repoint commit lands.
  3. **Before the SEED-001 archive.** The operator approves the `resolved:` record and the move.

  The SHA-repoint commit needs no separate approval. Its counts and its list of SHAs that never
  resolved go in the SUMMARY.
- **D-12:** **The eye check covers the rewritten history.** Export every distinct image blob
  reachable from any ref after the rewrite into the session scratchpad, so the operator opens what
  Phase 136 will actually publish. Each is recorded by path, version count and verdict (synthetic or
  diagram). Delete the exports afterwards.
- **D-13:** **If the measurement is not 0, restore and redo.** Add the missing expression to
  `local/`, restore the repo from the mirror backup, re-delete the branches and run the rewrite again
  from original history. Never stack a second filter-repo pass. That keeps one commit-map for the
  repoint. — **Reversibility:** reversible — the backup exists until Phase 136.

**Carried forward (not re-decided)**
- Phase 134 D-09/D-12/D-15: one expressions file and one frozen real→synthetic map, so history
  blobs equal the HEAD bytes Phase 134 already produced for those files.
- Phase 134 D-11: the per-commit value gate (`local/134-value-gate.sh`) and the commit-message check
  apply to every commit in this phase.
- Phase 134 D-16: the CLAUDE.md carve-out allows re-fingerprinting reports whose only change is a
  commit-map SHA repoint. Phase 134 D-19 found 0 archived reports eligible, so expect the same here
  apart from v6.2 reports.

### Claude's Discretion
- The SHA repoint mechanics (DOC-33):
  - a prefix lookup into `.git/filter-repo/commit-map`, keeping each citation's length (7 or 8)
    and lengthening only if a prefix would be ambiguous
  - SHA-shaped strings that are not commits (digests, fingerprints, integrity) stay untouched
  - citations that never resolved are listed by count and reason
  - scope is every tracked file, `.planning/milestones/**` included
  - filter-repo already rewrites abbreviated hashes inside commit messages; confirm that, don't
    redo it
- Exact fake strings (D-02), the backup path (D-05) and commit granularity after the rewrite.
- The failure-mode register stays short (calibration rule 4). The phase takes no untrusted input.
  Realistic failure modes are a missed spelling, a corrupted binary or lockfile, a dangling or
  wrongly repointed SHA, a value leaking into a record or message, and a deploy-file change from the
  rewrite (guarded by D-01 and the criterion-4 tree comparison).
- After the repoint, run the frontend gate, `mvn -B verify` and every `scripts/__tests__` suite,
  including `archive-policy.test.sh`. HEAD files holding an identity value changed, so the suites
  must still pass.

### Deferred Ideas (OUT OF SCOPE)
None raised in discussion. Reviewed todos not folded: `2026-11-03-scrub-minors-names-from-head-and-history.md`
(source todo, `resolves_phase: 136`); `2026-11-05-fix-stale-archived-verification-reports.md` (a later
phase, after this phase's repoint); `2026-11-05-make-repo-public-with-license.md` (a later milestone);
`2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (standing upstream monitor).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PRIV-03 | After the history rewrite, no blob in any ref and no commit message contains a real player name, the real team name or a derived form (incl. pre-Phase-73 screenshots and pre-Phase-96 CSV blobs) | `--replace-text` + `--replace-message` + `--file-info-callback` in one pass (Pattern 1); rehearsal read 0 in every scope; image/CSV substitution map (Pattern 2); CSV verdict for `test-game-9v9.csv` |
| SEC-05 | No blob or commit message contains any of the 10 project-specific GCP values; SEED-001 resolved and archived | 10 literal lines, longest first (Pattern 3); rehearsal read 0 for the 10 and nonzero for the 3 kept labels; tree comparison reproduced exactly (78 files); archive mechanics (Pattern 6) |
| DOC-33 | SHA citations in tracked docs resolve against the rewritten history via the commit-map; `doc-links.test.sh` passes in a clean checkout | commit-map format and prefix lookup (Pattern 5); inventory and simulation counts; `--prune-empty never` so every reachable commit maps 1:1 |
</phase_requirements>

## Summary

`git filter-repo` 2.47.0 does everything this phase needs in one pass, and it does it on this repo in about 7 minutes. The pass uses `--replace-text` (blobs) and `--replace-message` (commit and annotated tag messages) from one expressions file, plus a `--file-info-callback` that substitutes the HEAD blob for the 6 image/CSV paths and shields lockfile `integrity` lines. A full rehearsal on a fresh clone of this repo (scratchpad, deleted afterwards) produced: all three categories at 0 in every scope for the 10 GCP values and for NAME/TEAM (with `TEAM_ABBR` handled as the accepted AR-134-01 residual), the 3 kept labels nonzero by design, 43 tag names unchanged (40 annotated, 3 lightweight), 15 distinct image blobs left (24 before), and a HEAD tree comparison that matched the expected set exactly: 78 changed paths, all of them the files that held one of the 10 values, nothing else.

Four facts the plans must not get wrong. (1) **`--file-info-callback` turns off the automatic `--replace-text` pass**: filter-repo's own blob step is guarded by `and not self._file_info_callback`, so the callback itself must call `value.apply_replace_text(...)` for every text blob. (2) **`--replace-text` skips a blob only when a NUL byte sits in its first 8192 bytes**, so it does edit lockfile `integrity` lines; the callback shields them. All 12 of the remaining `TEAM_ABBR` text hits in history are on `integrity` lines of `frontend/package-lock.json` (7 blobs), so shielding is exact. (3) **Use `--prune-empty never --prune-degenerate never`.** With the default, a commit that only changed a screenshot becomes empty and is pruned, its citations can never resolve and the commit-map holds an all-zero row. With `never` the commit-map has exactly 3,703 rows, none pruned (108 identical, 3,595 changed). (4) **Do not append the GCP lines to `134-expressions.txt`.** `134-measure.py` requires one label row per expression line and rejects labels outside its fixed list, so the Phase 134 tools would stop working; generate a separate `local/135-expressions.txt` as the concatenation instead.

The DOC-33 repoint is mechanical. Of 12,252 SHA-shaped tokens in 887 tracked text files, 4,729 occurrences (1,489 distinct commits, 808 files) are commit citations (1,989 at 7 characters, 2,363 at 8, 375 at 40, 2 at 9 or 10). Simulated against the rehearsal commit-map: 4,722 resolve (4,637 change token, 85 are early unchanged commits), 2 tag-object citations resolve through the ref-map, 7 occurrences (2 commits) never resolve because they exist only on the two deleted unmerged branches, 0 are ambiguous, and no new prefix needed lengthening. 783 files need editing. Everything else (digests, 16-character fingerprints, 40-character non-commit ids such as pinned action versions, digit runs) is correctly left alone because it matches no commit.

**Primary recommendation:** Install `git-filter-repo` 2.47.0 (Homebrew), mirror-backup and prove the restore, delete the 21 branches, commit all planning files so the tree is clean, then run one `git filter-repo --force --prune-empty never --prune-degenerate never --replace-text L --replace-message L --file-info-callback CB` with `L` = `local/135-expressions.txt` (Phase 134 list + 10 GCP literals, longest first) and `CB` as in Pattern 1. Measure with `134-measure.py --list-dir <no-ABBR dir> --values <ten|kept>`, which needs no code change.

## Architectural Responsibility Map

This phase has no application tiers; it operates on the git object database, local files and CI-adjacent docs.

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| History rewrite (blobs, messages, tags) | Local git object DB (`git filter-repo`, in place) | `local/` untracked inputs | D-03; inputs hold real values so they never leave `local/` |
| Backup and restore proof | Local filesystem outside repo | `git for-each-ref` comparison | D-05; must survive until Phase 136 |
| Image/CSV substitution | filter-repo `--file-info-callback` | scratchpad eye-check export | Needs path and content together; only this callback sees both |
| Measurement | `local/134-measure.py` (read-only) | awk assertion over TSV | Prints counts only; already self-leak scanned |
| SHA repoint | Tracked docs (ordinary commits) | `.git/filter-repo/commit-map`, `ref-map` | D-11: ordinary commits on rewritten `main` |
| SEED-001 archive | `.planning/` tree (`git mv`) | `doc-links.test.sh` clean-checkout run | CLAUDE.md archive policy, close steps 1, 3-5 |
| Push, origin re-add, backup deletion | Phase 136 | n/a | Out of scope here |

## Standard Stack

### Core
| Tool | Version | Purpose | Why Standard |
|------|---------|---------|--------------|
| git-filter-repo | 2.47.0 (released 2024-12-03, latest on PyPI and Homebrew) | History rewrite | The roadmap names it; the only tool in scope that does path-aware blob rewriting, message rewriting and a commit-map in one pass [VERIFIED: `brew info` stable 2.47.0; `pip index versions` lists 2.47.0 as latest] |
| git | 2.54.0 (Apple Git-157) on this box | Mirror clone, `for-each-ref`, `fast-import` backend | Already installed; filter-repo needs a recent git [VERIFIED: `git --version`] |
| python3 | 3.12.5 | Runs filter-repo and the `local/134-*` tools | filter-repo's shebang is `#!/usr/bin/env python3`; `134-measure.py` and `134-apply.py` run under the same interpreter, so regex semantics are identical [VERIFIED: `python3 --version`, script head] |

### Supporting
| Tool | Version | Purpose | When to Use |
|------|---------|---------|-------------|
| `local/134-measure.sh` / `.py` | Phase 134 | Counts-only measurement of HEAD, every blob, messages, tag messages, paths, ref names | Post-rewrite measurement and final measurement; unchanged except for the invocation flags below |
| `local/134-value-gate.sh` | Phase 134 | Refuses a pending change or last commit that adds a real value | Every commit in this phase (Phase 134 D-11) |
| `local/134-apply.py` | Phase 134 | Mirrors filter-repo's blob tweak in Python; `--verify-replacement-only` | Optional cross-check of the rewrite for a few paths; its header states the same NUL rule |
| mikefarah `yq` 4.53.6, Docker 29.9.2, Maven 3.9.9, node 24.5.0 | installed | Test suites after the repoint | `scripts/__tests__`, `mvn -B verify`, frontend gate [VERIFIED: version probes] |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `--file-info-callback` | `--blob-callback` | Cannot see paths, so cannot substitute by path (rejected) |
| `--file-info-callback` | `--commit-callback` walking `file_changes` | Works but re-implements what the file-info helper already provides (content access, blob insert) and has no `apply_replace_text` |
| `--file-info-callback` | `--path` filters / deletion | D-07 forbids deletion; old READMEs at old tags must still render |
| `--prune-empty never` | default `auto` | Default prunes commits made empty by substitution, 1 or more in this repo (2 commits touch only the substituted paths), which breaks 1:1 commit-map |
| Hand-written per-file shield for `integrity` | Tighter `TEAM_ABBR` regex look-arounds | Changing the Phase 134 regex changes a frozen artifact the measurement also reads; the callback leaves it untouched |
| In-place restore by `git fetch` from the mirror | `rm -rf .git && cp -R` from a second plain copy | Both work; the fetch route was proven (Pattern 4); a plain `cp -Rp .git` copy (25 MB) beside the mirror is a cheap extra if the operator wants one |

**Installation:**
```bash
brew install git-filter-repo          # formula 2.47.0, bottled, no formula dependencies
git filter-repo --version             # expect: a40bce548d2c  (the 2.47.0 string; see A1)
```

**Version verification:** I did not install it. I downloaded the PyPI sdist (`git_filter_repo-2.47.0.tar.gz`, sha256 `411b27e68a080c07a69c233cb526dbc2d848b09a72f10477f4444dd0822cf290`) into the scratchpad, read the source, and ran the script directly via `PATH`. `git filter-repo --version` printed `a40bce548d2c` for it.

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| git-filter-repo | PyPI / Homebrew core | 2.47.0 published 2024-12-04 | PyPI does not report; Homebrew analytics 7,642 installs/30d, 89,067/365d | github.com/newren/git-filter-repo | SUS (reason: `unknown-downloads`, PyPI exposes no count) | Flagged; planner adds a `checkpoint:human-verify` before the install |

**Packages removed due to SLOP:** none.
**Packages flagged SUS:** `git-filter-repo`. The flag is only the missing PyPI download metric. It is a well-known upstream project (github.com/newren/git-filter-repo), and the Homebrew formula is in homebrew-core with a bottle. The checkpoint should confirm the formula source (`brew info git-filter-repo` shows homebrew-core) and the post-install `--version`. No `postinstall` script applies (that check is npm-only). Only this one tool is installed; the callback and tools are stdlib Python.

## Architecture Patterns

### System Architecture Diagram

```
 local/seed-001-values.txt (13 LABEL=value)         local/134-expressions.txt (186 regex lines)
            |  generate 10 literals, longest first             |
            v                                                   v
      local/135-gcp-fakes (label -> fake)  --->  local/135-expressions.txt  (= 186 regex + 10 literal)
                                                               |
 git status clean? --no--> STOP (reset --hard would discard)   |
            |yes                                               |
            v                                                   |
 [1] mirror backup  git clone --mirror --no-local  --->  BK=~/…/futbold-pre-135.git
            |                                                   |
 [2] restore proof: clone --mirror BK -> scratch; for-each-ref diff == source
            |
 [3] delete 21 branches (and any origin/* other than main)
            |
 CHECKPOINT 1 (operator go)
            v
 [4] git filter-repo --force --prune-empty never --prune-degenerate never
        --replace-text L --replace-message L --file-info-callback CB
        |         fast-export (--no-data) -> filter -> fast-import
        |  per FileChange: CB(filename, mode, blob_id, value)
        |       path in subst map?  -> return HEAD blob id (images, 2 CSVs)
        |       binary (NUL in first 8192)? -> unchanged
        |       package-lock.json?  -> replace-text on every line except "integrity"
        |       else                -> value.apply_replace_text -> insert_file_with_contents
        |  per commit/tag message: replace-message, then abbreviated-hash translation (commits only)
        v
   rewritten main + 43 tags;  .git/filter-repo/{commit-map,ref-map};  origin removed;
   reflog expired; gc --prune=now; git reset --hard
            |
 [5] measure: ten values + no-ABBR list  -> every scope 0 (awk)
              kept values                -> nonzero by design
              ABBR classifier            -> lockfile integrity + binary only
              tree comparison vs BK      -> changed set == files holding a ten-value
            |
 CHECKPOINT 2 (operator) + D-12 image export and eye check
            v
 [6] repoint script (commit-map prefix lookup) -> ordinary commit(s); verify every new token
 [7] CHECKPOINT 3 -> SEED-001 resolved record + git mv + citation repoint (same commit)
 [8] frontend gate, mvn -B verify, scripts/__tests__ (incl. archive-policy); final measurement;
     doc-links.test.sh in a clean worktree
```

### Recommended file layout (all untracked, under `local/`)
```
local/
├── 135-expressions.txt        # 134-expressions.txt + 10 literal GCP lines (generated; holds real values)
├── 135-gen.py                 # builds the above from seed-001-values.txt + fake table; prints counts only
├── 135-fakes.tsv              # LABEL<TAB>fake (planner picks the strings; fakes are not secret)
├── 135-subst.tsv              # path<TAB>HEAD blob id for the 6 image/CSV paths (generated, no values)
├── 135-file-info-callback.py  # Pattern 1 body
├── 135-measure-cfg/           # copy of 134-expressions.txt and 134-labels.tsv WITHOUT the 2 TEAM_ABBR rows
├── 135-values-ten.txt         # seed-001-values.txt minus the 3 kept labels
├── 135-values-kept.txt        # the 3 kept labels
└── 135-repoint.py             # Pattern 5; --dry-run and --verify modes
```

### Pattern 1: One pass, three inputs (verified composition)
**What:** `--replace-text`, `--replace-message` and `--file-info-callback` compose in a single run, one commit-map. Verified on the synthetic repo and on the full rehearsal.
**Key facts, quoted from the 2.47.0 source** [VERIFIED: `git-filter-repo` lines 3815-3822 and 2917-2972, read this session]:
```python
    if ( self._args.replace_text
        and not self._file_info_callback
        # not (if blob contains zero byte in the first 8Kb, that is, if blob is binary data)
        and not b"\0" in blob.data[0:8192]
    ):
```
```python
  def is_binary(self, contents):
    return b"\0" in contents[0:8192]

  def apply_replace_text(self, contents):
```
So: (a) the NUL rule is "a zero byte anywhere in the first 8192 bytes" (this answers Phase 134 A2: yes, binary blobs are skipped); (b) with a file-info callback, filter-repo does **not** apply `--replace-text` itself, and also passes `--no-data` to fast-export, so the callback fetches contents with `value.get_contents_by_identifier(blob_id)`. `--file-info-callback` is incompatible with `--blob-callback`, `--stdin` and `--filename-callback`.

**Callback API (2.47.0):** `callback(filename, mode, blob_id, value)` returns `(filename, mode, blob_id)`; `filename` and `mode` are bytes (`b'100644'`), `blob_id` is the original 40-hex blob id as bytes; `value` offers `get_contents_by_identifier`, `get_size_by_identifier`, `insert_file_with_contents(contents) -> blob_id`, `is_binary`, `apply_replace_text`, and a `data` dict that persists for the run. Passing a path that exists as the option value makes filter-repo read the callback body from that file [VERIFIED: source lines 3236-3240]. Globals visible to the body include `os`, `re`, `subprocess`, `collections`.

**Callback body (tested; caches per blob so repeated file changes are not recomputed):**
```python
# local/135-file-info-callback.py  -- body of def file_info_callback(filename, mode, blob_id, value)
st = value.data.get('st')
if st is None:
    subst = {}
    with open(os.environ['FR_SUBST_MAP'], 'rb') as f:
        for ln in f:
            if ln.strip():
                p, sha = ln.rstrip(b'\r\n').split(b'\t')
                subst[p] = sha
    st = value.data['st'] = {'subst': subst, 'cache': {}}
if filename in st['subst']:                      # D-07 / D-08: every version -> HEAD blob
    return (filename, mode, st['subst'][filename])
if mode == b'160000':                            # gitlink: no contents
    return (filename, mode, blob_id)
lock = os.path.basename(filename) == b'package-lock.json'
key = (blob_id, lock)
new_id = st['cache'].get(key)
if new_id is None:
    contents = value.get_contents_by_identifier(blob_id)
    if contents is None or value.is_binary(contents):      # same NUL rule as filter-repo
        new_id = blob_id
    else:
        if lock:                                  # AR-134-01: never touch integrity lines
            new = b'\n'.join(ln if b'"integrity"' in ln else value.apply_replace_text(ln)
                             for ln in contents.split(b'\n'))
        else:
            new = value.apply_replace_text(contents)
        new_id = blob_id if new == contents else value.insert_file_with_contents(new)
    st['cache'][key] = new_id
return (filename, mode, new_id)
```
Returning the **original SHA of the HEAD blob** is valid in an in-place run: the object already exists in the repo that fast-import writes to (tested). HEAD bytes of those paths stay identical because the substitution map is built from `git rev-parse HEAD:<path>` before the run.

**Invocation (tested shape):**
```bash
export FR_SUBST_MAP=local/135-subst.tsv
git filter-repo --force --prune-empty never --prune-degenerate never \
  --replace-text local/135-expressions.txt \
  --replace-message local/135-expressions.txt \
  --file-info-callback local/135-file-info-callback.py
```
Wall time on this repo: 417.9 s for 3,703 commits (rehearsal). The foreground tool limit is 10 minutes, so run it in the background. Do **not** use `--sensitive-data-removal` (it fetches all refs from `origin` first) and do not use `--partial` or `--refs` (they keep old refs and `origin`).

**Messages:** `--replace-message` takes the same file format. It is applied to commit messages (`_tweak_commit`) and to annotated-tag messages (`_tweak_tag`), but to nothing else; author, committer and tagger names are not touched (a single author here, not in scope). Reproduced: a tag message with a name came out replaced.

### Pattern 2: Expressions semantics (do not trip on these)
- Format [VERIFIED: source lines 2328-2354]: each line is `PATTERN==>REPLACEMENT` split on the **last** `==>`; `regex:` prefix = Python `re` on bytes, `glob:` = glob, `literal:` or no prefix = literal; a line without `==>` replaces with the default `***REMOVED***`; an empty literal is skipped. There are no comment lines.
- All literals are applied first, **then** all regexes, regardless of file order [VERIFIED: `_tweak_blob` loop order and `apply_replace_text`]. Within the literals, file order is the order of application. The 186 Phase 134 lines are all `regex:`; the 10 GCP lines are literals, so the GCP pass runs first.
- Every regex/literal applies to the whole blob, so context rules are written as look-arounds in the pattern, or (preferred here) as the callback's per-line shield.
- Paths and ref names need no rewrite: the baseline measured 0 hits in `paths` and `ref_names` for all three categories.
- Embedding check for the two short GCP literals: all 2,612 occurrences of the project id and all 132 of the project number across history sit at word/number boundaries, none embedded in a longer word or number, so bare literals are safe.

### Pattern 3: GCP literal lines (D-02)
- Generate from `local/seed-001-values.txt` (lines are `LABEL=value`; comment lines start with `#`). Exclude the 3 kept labels. Emit `value==>fake` lines **sorted by descending value length** so compounds are replaced before their parts: the 6 compounds (`SA_RUNTIME`, `SA_DEPLOYER`, `SA_COMPUTE_DEFAULT`, `SQL_CONNECTION`, `AR_PATH`, the three `RUN_HOST_*`) contain `PROJECT_ID` and/or `PROJECT_NUMBER`. If the part were replaced first, the compound literal would never match and a half-real value would remain.
- Build compound fakes programmatically from the part fakes (`fake_compound = real_compound.replace(real_number, fake_number).replace(real_id, fake_id)`), so they agree by construction. `SQL_CONNECTION` keeps the real instance name (D-01), which falls out of the `.replace` approach because only the project part changes. The hashed Cloud Run host needs its 10-character hash segment replaced (a regex substitution on the value, not a literal in any file).
- Shapes to preserve: project id 6 to 30 characters of `[a-z0-9-]`; project number 12 digits; `name@<id>.iam.gserviceaccount.com`; `<number>-compute@developer.gserviceaccount.com`; `<region>-docker.pkg.dev/<id>/<repo>`; `<service>-<hash10>-uc.a.run.app` and `<service>-<number>.<region>.run.app`.
- The rehearsal used `demo-project`-style generic fakes and a 12-zero number; the planner picks final strings. Check each fake does not look like a real third-party project.
- Reproduced result: with these 10 lines, the ten-label measurement read 0 in every scope; the kept-label measurement read 83 HEAD files, 400 blobs, 106 commits, 3 messages, 1 tag message (all by design).

### Pattern 4: Mirror backup, restore proof, in-place restore (D-05, D-13)
```bash
BK="$HOME/futbold-pre-135.git"        # outside the repo, outside the scratchpad, 700 perms; 438 GiB free
git clone --mirror --no-local /Users/jaime/workspace/futbold "$BK"   # --no-local = real copy, no hardlinks
RS=$(mktemp -d)/restore.git ; git clone --mirror "$BK" "$RS"
fmt='%(objectname) %(objecttype) %(refname)'
diff <(git for-each-ref --format="$fmt") <(git -C "$BK" for-each-ref --format="$fmt")   # empty
diff <(git -C "$BK" for-each-ref --format="$fmt") <(git -C "$RS" for-each-ref --format="$fmt")  # empty
git -C "$RS" fsck --no-progress ; git -C "$RS" rev-list --all --count   # 3705 now (3703 on main+tags + 2 unmerged)
```
A mirror clone copies `refs/heads/*`, `refs/tags/*` and `refs/remotes/*`, including the `origin/HEAD` symref as a plain ref (the synthetic comparison was byte-equal, 8 refs; this repo has 22 heads + 2 remotes + 43 tags = 67). Unreachable objects (89 unreachable commits in this repo) are not copied; irrelevant.

**In-place restore for D-13 (tested on the synthetic repo, refs identical afterwards):**
```bash
rm -rf .git/filter-repo                       # MANDATORY: see Pitfall 3
git remote add origin "<url recorded before the run>"
git fetch --force --update-head-ok "$BK" '+refs/heads/*:refs/heads/*' '+refs/tags/*:refs/tags/*' '+refs/remotes/*:refs/remotes/*'
git reset --hard
```
Record the `origin` URL **before** the rewrite and keep it only in `local/` (the mirror's own `remote.origin.url` points at the local source path, not at GitHub). Do not paste filter-repo's console output into a SUMMARY: its `NOTICE: Removing 'origin' remote` line prints the URL.

### Pattern 5: commit-map, ref-map and the DOC-33 repoint
**Format** [VERIFIED: source lines 4782-4790, and the rehearsal files]: `commit-map` is a header line `old<spaces>new` followed by one `<40-hex> <40-hex>` row per rewritten commit, sorted by old id; a pruned commit would carry 40 zeros (none with `--prune-empty never`); commits whose id did not change appear as identical rows (108 here). `ref-map` has `old new ref` rows for `refs/heads/main` and the 43 tags (44 rows); for an annotated tag the ids are the **tag object** ids, so a doc that cites a tag object id is repointed through the ref-map. Rehearsal: 3,703 rows = every commit reachable from `main` and the tags.

**Abbreviated hashes in commit messages** [VERIFIED: `_translate_commit_hash`, lines 3579-3598, and tests]: filter-repo rewrites `\b[0-9a-f]{7,40}\b` in **commit** messages only (not in annotated tag messages, and not in blob contents). A token is rewritten only if it matches exactly one commit that has already been exported (an earlier commit in the stream); the new token keeps the old length (`new_hash[0:orig_len]`, no new-side ambiguity check). Tokens of fewer than 7 characters are never touched. Unmatched or ambiguous tokens stay as they were and are listed in `.git/filter-repo/suboptimal-issues`, which in practice lists every 7+ hex-looking non-commit word too (noise). Reproduced with 7-, 8- and 40-character citations. In this repo: 105 citations in commit messages resolve after the rewrite (106 before; the 1 lost cites a commit that lived only on a deleted branch). The one annotated tag message that contains a 7+ digit token is an 11-digit number, not a SHA, so no tag-callback is needed. (If one were needed: `--tag-callback` receives the metadata dict as its second parameter, reachable as `_do_not_use_this_var["commit_rename_func"]` in 2.47.0; tested.)

**Repoint algorithm (tested read-only against the rehearsal):**
1. Load `commit-map` into `{old40: new40}`; load `ref-map` into `{old_tagobj: new_tagobj}`; sorted key lists for prefix lookup (`bisect`).
2. For each tracked text file (skip files with a NUL in the first 8192 bytes), find `\b[0-9a-f]{7,40}\b` (same regex as filter-repo; lowercase only, no uppercase hex tokens exist in tracked files).
3. Token has exactly one commit-map key with that prefix: new token = `new40[:len(token)]`; check it is a unique prefix among all new commit ids plus new tag-object ids, else lengthen one character at a time. Zero or several matches in the commit-map: try the ref-map. Still nothing: leave the text alone and record a reason.
4. Substitute in a **single pass** over the original text (never iterate, so a freshly written token is never re-read).
5. Verify: every replaced token satisfies `git rev-parse --verify --quiet <tok>^{commit}` (or `^{tag}` for ref-map hits) on the rewritten repo, and no old token remains in a file except those on the recorded never-resolved list. A proof like `--verify-replacement-only` is easy: recompute the expected bytes from the pre-repoint commit with the same function and compare.

**Never-resolved reasons (counts from the simulation on the pre-rewrite tree):**
| Reason | Count |
|--------|-------|
| Commit exists only on the 2 deleted unmerged `worktree-agent-*` branches (kept in the mirror) | 7 occurrences, 2 distinct commits |
| Commit unreachable from any ref (still in the object DB, 2 tokens) | 2 tokens |
| 7/8-character token near a "commit/SHA/hash" word that matches no object at all (already dead before the rewrite) | 49 distinct tokens (224 occurrences incl. the 2 above) |
| Blob ids (content hashes, not commits; the rewrite changes some blobs) | 2 tokens, 14 occurrences |
| Not git ids at all: digit runs, 16-character fingerprints (2,034 occurrences), 40-character ids such as pinned action versions (491 distinct), etc. | untouched by design |

The resolvable set: 4,729 commit citations total (1,842+147 at 7 chars, 1,981+382 at 8, 152+223 at 40, 2 more) in 808 files, of which 783 are edited (the rest are citations of unchanged early commits). By area: 4,491 under `.planning/milestones/`, 227 other `.planning/`, 7 CLAUDE.md, 2 `docs/`, 2 under `frontend/` (two test files cite SHAs, so the frontend gate must run). Edited files include 101 `*VERIFICATION.md`, 353 `*SUMMARY.md`, 80 `*PLAN.md`: expect many verification reports to read `stale` afterwards (Phase 134 D-19 / the 2026-11-05 todo covers that; do not try to re-fingerprint them here beyond the D-16 carve-out).

### Pattern 6: Order, cleanliness and the SEED-001 archive
- `filter-repo` ends with `git reset --hard`. **Any uncommitted tracked change is destroyed.** Commit every planning file first and require `git status --porcelain` to be empty. Untracked and ignored files (`local/`, `.env.local`, `.claude/`, `node_modules`) survive (tested with an untracked file present).
- SEED-001 archive follows the SEED-002 precedent (`.planning/milestones/seeds/SEED-002-…md` has `status: resolved` and a `resolved:` block with `milestone`, `at`, `by`, `note`). The source todo `…scrub-minors-names-from-head-and-history.md` sits in `.planning/todos/pending/`, which is in `doc-links.test.sh`'s `SCAN_FILES`, so its citation must be repointed in the **same commit** as the `git mv` (close-procedure step 3). Use `--files-removed` for the old path when committing through `gsd`. The seed's identity values are already replaced by the rewrite (SEED-001 is among the 78 changed files).
- Phase 135's own CONTEXT/RESEARCH/PLAN files are committed before the rewrite and are rewritten with everything else; their SHA citations are repointed like any others.

### Anti-Patterns to Avoid
- **Appending GCP lines to `134-expressions.txt`/`134-labels.tsv`.** Breaks `134-measure.py` (`parse_label_rows` raises `labels sidecar has %d rows for %d expression lines` on a count mismatch and `unknown label` for anything outside `LABEL_ORDER`, lines 95-115). D-09's intent (one list) is kept by generating `135-expressions.txt` as the concatenation; the sources stay one each.
- **Relying on `--replace-text` while using `--file-info-callback`.** It silently stops applying (Pattern 1). The callback must apply it.
- **Running filter-repo twice without removing `.git/filter-repo/`.** See Pitfall 3.
- **Using `--prune-empty`'s default.** See Summary fact 3.
- **Using `timeout`.** There is no `timeout` binary on this macOS box (CLAUDE.md); use `run_in_background` for the 7-minute run.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Rewriting blobs, messages, tags, parents, commit-map | A script around `git fast-export`/`fast-import` or `filter-branch` | `git filter-repo` 2.47.0 | Handles parent remapping, abbreviated hashes in messages, tag objects, reflog expiry, gc, replace refs |
| Binary-blob detection | Your own sniffing | filter-repo's rule (NUL in first 8192 bytes), mirrored by `value.is_binary` and `134-measure.py` `is_binary` | One rule across rewrite and measurement means the measurement cannot disagree with the rewrite |
| Abbreviated hashes in commit messages | A second pass | filter-repo itself | Verified; only the tracked-doc repoint is custom |
| Measurement | A new scanner | `134-measure.py` with `--list-dir`/`--values` | Already self-leak scanned and proven; no code change needed |
| Restore proof | Eyeballing refs | `git for-each-ref --format='%(objectname) %(objecttype) %(refname)'` diff | Exact |

**Key insight:** the only custom code is small and lives in untracked `local/`: the callback (about 25 lines), the generators, the repoint script and a TSV assertion. Per CLAUDE.md calibration rules 1, 3 and 5, add no tracked guard or test for any of it; the measurement, the tree comparison and `doc-links.test.sh` are the checks.

## Runtime State Inventory

This is a history rewrite, so the five categories apply.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | The repo's own object database; no external datastore stores a commit id as a key (the `.planning` JSON files that hold SHAs are tracked text and are covered by the repoint inventory) | Repoint covers them; nothing else |
| Live service config | GitHub holds the old history until Phase 136 force-pushes (plus possible `refs/pull/*`, forks, caches). Not inspected here (no network) | Phase 136 (OPS-24/26); nothing in this phase |
| OS-registered state | None found. `core.hookspath` points at `.git/hooks`, which holds only `*.sample` files, so no hook runs during the rewrite | None |
| Secrets / env vars | The 3 kept labels stay as literals in the workflow and bootstrap script by design (D-01); GitHub repo variables are unchanged | None |
| Build artifacts / installed packages | `.git/` holds 90 `gsd-plan-head-before-*` pointer files with pre-rewrite SHAs as text, plus `FETCH_HEAD`. They are not refs and `git gc` does not treat them as roots, so they retain no objects. After the rewrite they point at ids that no longer exist | Leave or delete (harmless); note in SUMMARY. `.git/filter-repo/` (commit-map, ref-map) stays until Phase 136 and holds only ids, not content |

**What filter-repo does itself (verified in source and on the synthetic and rehearsal runs) and what remains for Phase 136:**
| Step | Done by filter-repo? | Evidence |
|------|----------------------|----------|
| Migrates `refs/remotes/origin/*` to `refs/heads/*` (creating local branches from remote-only refs), deletes `origin/HEAD`, then removes the `origin` remote | Yes | source lines 4389-4463; synthetic run resurrected `feature` and `unmerged` from `origin/*`. Here only `origin/main` and `origin/HEAD` exist (local `main` is ahead of `origin/main`), so nothing is resurrected |
| `git reflog expire --expire=now --all` and `git gc --prune=now` (unless `--no-gc`) | Yes | lines 3517-3545; after the run: 1 pack, 0 loose objects, empty reflog; old blob/commit ids give "could not get object info" |
| Deletes refs it exported but did not import, deletes `refs/replace/*` (default `delete-no-add`), rewrites the stash if any | Yes | lines 4474-4530; no stash here |
| Writes `.git/filter-repo/{commit-map,ref-map,changed-refs,first-changed-commits,suboptimal-issues,already_ran}` | Yes | lines 4782-4840 |
| `git reset --hard` of the working tree | Yes | `cleanup(... reset=True)` |
| Re-adds `origin`, force-pushes `main` and the 43 tags, deletes remote branches and any `refs/pull/*`, asks GitHub to expire cached views, deletes the mirror backup, verifies no local branches remain (OPS-26) | **No** | Phase 136 |

The fresh-clone sanity check fails on this repo for several reasons at once (3 packs, reflogs with more than one entry, an `origin/main` that differs from `main`), which is why `--force` is required; with `--force` it skips the check entirely, and also the untracked-file, worktree and stash checks.

## Common Pitfalls

### Pitfall 1: `--file-info-callback` silently drops `--replace-text`
**What goes wrong:** names stay in every text blob and the measurement reads high while the run "succeeds".
**Why:** `_tweak_blob` has `and not self._file_info_callback`, and fast-export runs with `--no-data`.
**How to avoid:** the callback applies `value.apply_replace_text`. **Warning sign:** NAME/TEAM/GCP blob counts unchanged after the run.

### Pitfall 2: Lockfile `integrity` lines corrupted
**What goes wrong:** the `TEAM_ABBR` regex (two letters bounded by non-letters) matches inside base64 integrity strings; a naive run turned an integrity value into a different string in the synthetic test, which breaks `npm ci`.
**How to avoid:** the per-line shield in the callback. All 12 text hits of that needle in history are `integrity` lines of `frontend/package-lock.json` (7 blobs); there is no other text hit, so the shield loses nothing. The 22 binary blobs with that needle (70 hits; 13 blobs and 38 hits after the older screenshots are substituted) are skipped by the NUL rule. **Warning sign:** the tree comparison lists `frontend/package-lock.json` among changed paths.

### Pitfall 3: Redo without deleting `.git/filter-repo/`
**What goes wrong:** filter-repo reads `already_ran`, treats the run as a continuation and updates metadata instead of rewriting it (source lines 3283-3296), so the commit-map would no longer map original history to the final one.
**How to avoid:** `rm -rf .git/filter-repo` as the first step of every restore (D-13).

### Pitfall 4: Dirty tree at `git reset --hard`
Commit first; assert a clean `git status --porcelain`. The GSD state files written during the phase must be committed before the run.

### Pitfall 5: `--prune-empty` default
A commit whose only change was a substituted image or fixture becomes empty and is dropped; later messages that cite it keep the stale id and the tag pointing at it moves to its parent. Use `never` for both prune options. Cosmetic cost: a few empty commits remain.

### Pitfall 6: Wrongly resolving a coincidental token in the repoint
Digit-only and letter-only tokens can legitimately be commit prefixes (151 digit-only and 5 letter-only resolved occurrences are real commit citations), and a non-citation can in principle share a prefix with a commit. The measured risk is tiny (no ambiguous old prefix; 7,521 non-commit occurrences untouched), but the dry run should print, as counts, the resolved occurrences with no "commit/sha/hash/`" word nearby (about 750 of 4,729: 147 at 7 characters, 382 at 8, 223 at 40) so the operator can spot-check by path.

### Pitfall 7: Measurement flags
`--expect-zero` in `134-measure.py` checks `head_files` only (line 1333: `bad = [c for c in args.expect_zero if r.cat[c]['head_files']]`), so it proves nothing about history. Use the TSV assertion below instead. In `--scope head` the history columns print `-`, which is "not measured", not zero.

### Pitfall 8: Pasting tool output
filter-repo's NOTICE prints the origin URL; the measurement is safe by construction; `git log`/`git show` of fixture files print names. Pipe anything that could carry a value through counts first (this research hit the CLAUDE.md auto-mode PII denial once when a fixture was about to be printed).

## Code Examples

### Measurement runs (no code change to Phase 134 tools)
```bash
# one-time setup, all under local/ (values never printed):
#   135-measure-cfg/134-expressions.txt + 134-labels.tsv = the Phase 134 pair minus the 2 TEAM_ABBR rows (184 left)
#   135-values-ten.txt  = seed-001-values.txt minus SQL_INSTANCE, WIF_POOL, WIF_PROVIDER
#   135-values-kept.txt = those 3 labels (the tool needs at least 2 values)
M="python3 -I local/134-measure.py --summary --format tsv --list-dir local/135-measure-cfg"
$M --values local/135-values-ten.txt  > $SCRATCH/m-ten.tsv     # session scratchpad
$M --values local/135-values-kept.txt > $SCRATCH/m-kept.tsv

# PASS condition for the ten + NAME + TEAM(FULL,W12,SLUG): every SCOPE row is numeric 0
grep '^SCOPE' m-ten.tsv | awk -F'\t' '$4 != "0" {bad++} END {exit bad ? 1 : 0}'
# the 3 kept labels are expected nonzero in head_files, blobs, commits, messages, tag_messages (reported, not asserted)
```
The TSV row shape is `SCOPE<TAB><NAME|TEAM|GCP><TAB><scope><TAB><count>`; the first rows are `META` lines including `scope all` (assert it) and `expressions 184` / `values 10`.

**Rehearsal results (scope all, 184 expressions):** ten-label run: every NAME/TEAM/GCP scope 0 including the binary columns. Kept-label run: GCP `head_files` 83, `blobs` 400, `commits` 106, `messages` 3, `tag_messages` 1, everything else 0.

**`TEAM_ABBR` residual classifier** (a scratch script that reuses `134-measure.py` as a module the way `134-apply.py` does, counts only): pass condition is "all text hits are on `integrity` lines of `frontend/package-lock.json`" with the same 7 blobs and 12 hits as the baseline, and binary blobs at most the baseline (13 blobs, 38 hits in the rehearsal). Baseline for the whole repo before the rewrite: 7 lockfile text blobs and 22 binary blobs (70 hits).

### Tree comparison (criterion 4)
```bash
# old tree comes from the mirror (the old HEAD commit is gone from the rewritten repo)
OLDHEAD=<pre-rewrite HEAD sha recorded before the run>
git -C "$BK" ls-tree -r -z "$OLDHEAD"   # (mode, blob, path)
git ls-tree -r -z HEAD
# expected: same 2,300-ish path set, no mode changes, content changes == { tracked text files that hold any of the 10 values }
```
Rehearsal: 2,300 paths on both sides, 0 only-old, 0 only-new, 78 content-changed, 0 mode changes, expected set (computed from the pre-rewrite tree: tracked text files containing at least one of the 10 values) = 78, with no difference in either direction. All 78 are under `.planning/` (74 under `.planning/milestones/`, 4 elsewhere in `.planning/`); no file under `.github/` or `scripts/` changed, so the D-01 load-bearing files keep their blob ids. The expected count will move if the planning commits made before the rewrite add or remove a file that holds a value; recompute it rather than hard-coding 78.

### Image and fixture checks
```bash
git rev-list --objects --all | awk 'NF>1' | grep -Ei '\.(png|jpe?g|gif|webp|ico)$'
# before: 24 distinct image blobs over 15 paths; after (rehearsal): 15
# per path, distinct versions after: roster 1, match-view 1, player-card 1, global-stats 1,
#   test-game.csv 1, csv-cleanup-dirty.csv 1; test-game-9v9.csv stays 2 (see verdict)
```
D-12: export the 15 blobs with `git cat-file blob <id> > $SCRATCH/img-exports/<n>.png` (scratchpad only), record path, version count and verdict, then delete.

### D-08 verdict for `test-game-9v9.csv` (count-only)
Compared the older blob (`4434be71`, 108 lines) with the HEAD blob (`a629d8ea`, 109 lines) using the Phase 134 needles and a comparison of name-like fields: the older version has **0 needle hits** (no NAME, TEAM or GCP) and all 25 of its name-like fields are also in the HEAD file; the HEAD file is the Phase 134 synthetic set. **Verdict: the older version was already fabricated; leave it out of the substitution map** (the replace pass leaves it byte-identical, rehearsal confirms 2 versions remain). By contrast the older `test-game.csv` (131 NAME hits, 1 TEAM hit, 12 distinct labels, 13 name-like fields not in HEAD) and the older `csv-cleanup-dirty.csv` (10 NAME hits, 1 TEAM hit) are real and are substituted. `test-game-9v9-1323.csv` has one version, 0 hits. No other tracked CSV, XLSX or document-type file exists in history.

## State of the Art

| Old Approach | Current Approach | Impact |
|--------------|------------------|--------|
| `git filter-branch` | `git filter-repo` | Faster, correct on tags and messages, writes a commit-map |
| `--blob-callback` for content edits | `--file-info-callback` | Path-aware, but disables the built-in `--replace-text` blob pass |
| `--replace-refs old-default` (adds `refs/replace/*`) | default `delete-no-add` | No replace refs left behind (relevant for "no ref at a pre-rewrite commit") |

**Deprecated/outdated:** the roadmap's note that "filter-repo expects a fresh clone": still true, but `--force` (D-03) is the documented override and was exercised here.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The Homebrew bottle's `git filter-repo --version` prints the same string (`a40bce548d2c`) as the PyPI 2.47.0 sdist I ran, and the bottle's script is byte-compatible with the source I read | Standard Stack | Low. If the string differs, re-read the installed script for the three code paths quoted in Pattern 1 before the run; the rehearsal numbers are for the sdist script |
| A2 | The final expressions will include the Phase 134 `TEAM_ABBR` rows and rely on the callback shield (not on removing them) | Pattern 1 | Low. Removing the two rows would give an identical result on this repo (no legitimate text hit exists), but it changes the frozen list |
| A3 | Local `main` ahead of `origin/main` is not a problem because filter-repo deletes `origin/main` after migrating (source shows a warning only in sensitive-data mode) | Runtime State | Low; the rehearsal clone had them equal, the synthetic test had them equal. Planner can confirm with the first dry look at `git for-each-ref` |
| A4 | Counts such as 78 changed files, 4,729 citations and 783 edit targets are as of HEAD `5ec5eb6d`; planning commits made before the rewrite will move them slightly | Code Examples | Low; recompute at execution |

## Open Questions

1. **Does the operator want a second plain copy of `.git` beside the mirror?**
   - Known: the mirror plus `git fetch` restore was proven and is enough for D-13.
   - Unclear: nothing technical; it is a preference (cheap: 25 MB).
   - Recommendation: skip unless the operator asks; D-05 specifies the mirror.
2. **Do the 90 `gsd-plan-head-before-*` pointer files matter to `/gsd-undo`?**
   - Known: they hold pre-rewrite SHAs and become stale; they are not refs.
   - Unclear: whether any GSD command reads them for later phases.
   - Recommendation: leave them; note in the SUMMARY that rollback of pre-rewrite phases is not supported after the rewrite (the mirror is the rollback until Phase 136).

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| git-filter-repo | the rewrite | ✗ (not installed) | 2.47.0 via `brew install git-filter-repo` | PyPI sdist script on `PATH` (tested here) |
| git | everything | ✓ | 2.54.0 (Apple Git-157) | n/a |
| python3 | filter-repo, `local/134-*` tools | ✓ | 3.12.5 | n/a |
| Homebrew | install | ✓ | 7.0.10 | pip sdist |
| Docker daemon | `mvn -B verify`, db-migration test | ✓ | server 29.9.2 | n/a (check `docker info` itself, not the SKIP banner) |
| Maven / node / yq / psql / pg_dump / perl / xmllint | gates and `scripts/__tests__` | ✓ | 3.9.9 / 24.5.0 / 4.53.6 / pg 16 / system | n/a |
| `timeout` | n/a | ✗ | n/a | use `run_in_background` |
| Free disk | backup (25 MB .git) and exports | ✓ | 438 GiB | n/a |

**Missing dependencies with no fallback:** none. **With fallback:** git-filter-repo (install step; flagged SUS by the legitimacy check, so a `checkpoint:human-verify` before the install).

## Validation Architecture

Nyquist validation is enabled (`workflow.nyquist_validation: true`). No new test framework and no tracked guard (calibration rules 1, 3, 5): the checks below are commands run during execution, with their output recorded as counts in SUMMARY/MEASUREMENT.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Existing: bash suites in `scripts/__tests__/`, `vitest` (frontend), `mvn -B verify` (backend); plus untracked `local/134-measure.py` for the rewrite checks |
| Config file | none new |
| Quick run command | `bash scripts/__tests__/doc-links.test.sh && bash scripts/__tests__/archive-policy.test.sh && bash scripts/__tests__/identity-scrub.test.sh` |
| Full suite command | `cd frontend && npm run lint && npm run test && npm run build`; `cd backend && mvn -B verify`; every `scripts/__tests__/*.test.sh`; then the measurement and the clean-checkout `doc-links` run |

### Phase Requirements → Test Map
| Req / Criterion | Behavior | Test Type | Automated Command | File Exists? |
|-----------------|----------|-----------|-------------------|-------------|
| SC1 | Mirror backup exists outside repo and restores with identical refs | command | `for-each-ref` diff (source vs mirror vs restored clone), `fsck`, `rev-list --all --count` equal | ❌ Wave 0 (inline commands) |
| SC2 / PRIV-03 | NAME and TEAM read 0 in every blob, message, tag message, path, ref name | measurement | `134-measure.py … --values local/135-values-ten.txt` TSV, awk "all SCOPE rows 0" | ✅ tool, ❌ Wave 0 (cfg dir, values files) |
| SC2 residual | `TEAM_ABBR` only in 7 lockfile blobs (12 integrity-line hits) and binary blobs | classifier script | scratch script reusing the measure module | ❌ Wave 0 |
| SC3 / PRIV-03 | 1 version each of the 4 screenshots and 2 substituted CSVs; 15 distinct image blobs | command | per-path distinct blob count; `rev-list --objects` image count | ❌ Wave 0 |
| SC3 eye check | Earliest card/stats screenshots are synthetic | manual (justified: pixels) | D-12 export of 15 blobs to scratchpad; operator verdict per blob | manual |
| SC4 / SEC-05 | 10 GCP labels read 0; 3 kept labels reported nonzero by label | measurement | ten run (awk 0) and kept run (printed) | ❌ Wave 0 |
| SC4 tree | HEAD tree differs only in files that held a ten-value | script | `ls-tree` old (from mirror) vs new; changed set == expected set; `.github/` and `scripts/` blob ids equal | ❌ Wave 0 |
| SC4 archive | SEED-001 resolved, moved, citations repointed | suite | `doc-links.test.sh`, `archive-policy.test.sh`, `grep -E '^\| \`.planning/seeds/\`' CLAUDE.md` (two rows), `git ls-files -- .planning/milestones/seeds/` | ✅ |
| SC5 / DOC-33 | Every changed token resolves; none of the old resolvable tokens remain | script | `135-repoint.py --verify`: `rev-parse --verify <tok>^{commit}` per replacement; residual old-token scan | ❌ Wave 0 |
| SC5 clean checkout | `doc-links.test.sh` passes in a clean worktree after the last commit | suite | `git worktree add --detach "$(mktemp -d)/check" HEAD`, run, `git worktree remove --force` | ✅ |
| SC5 final | Measurement still 0 after the last commit | measurement | same ten/NAME/TEAM run | ✅ |
| Regression | Product unchanged | suite | frontend gate, `mvn -B verify`, all `scripts/__tests__` | ✅ |

### Sampling Rate
- **Per task commit:** `bash local/134-value-gate.sh` (Phase 134 D-11) plus the quick run command when docs or tests changed.
- **Per wave merge:** the SC-specific commands for that wave.
- **Phase gate:** full suite, final measurement, clean-checkout `doc-links` green before `/gsd-verify-work`.

### Wave 0 Gaps
- [ ] `local/135-gen.py`, `local/135-fakes.tsv`, `local/135-expressions.txt` (generated; D-02 strings)
- [ ] `local/135-subst.tsv` generator (6 paths from `git rev-parse HEAD:<path>`; not the 9v9 CSV)
- [ ] `local/135-file-info-callback.py` (Pattern 1)
- [ ] `local/135-measure-cfg/`, `135-values-ten.txt`, `135-values-kept.txt`
- [ ] `TEAM_ABBR` residual classifier and tree-comparison script (scratch, counts only)
- [ ] `local/135-repoint.py` with `--dry-run` (counts and never-resolved list) and `--verify`
- [ ] Framework install: none

## Security Domain

The phase takes no untrusted external input and ships no new runtime code (calibration rule 4). ASVS categories V2 to V6 do not apply to a local history rewrite. The realistic failure modes are below; there is no STRIDE enumeration.

| Failure mode | Mitigation | Residual |
|--------------|-----------|----------|
| A spelling the expressions miss | Measurement reads 0 in every scope; if not, add the expression, restore, redo (D-13, ~7 minutes per attempt) | None if measurement is 0 |
| Corrupted binary or lockfile | NUL rule, per-line `integrity` shield, tree comparison, 12 binary files compared by blob id | AR-134-01 residual stays (coincidental `TEAM_ABBR` bytes in binaries and 12 integrity hits, unchanged) |
| Dangling or wrong SHA citation | Unique-prefix lookup, post-hoc `rev-parse --verify` of every new token, never-resolved list by count and reason | 7 occurrences (2 commits on deleted branches) plus dead-before-rewrite tokens, listed |
| A value leaking into a record or message | Values stay in `local/`; counts and labels only; value gate on every commit; do not paste filter-repo console output (it prints the origin URL) | One incidental view in this research session: a debugging print of the first column of `local/seed-001-values.txt` exposed its `LABEL=value` lines in tool output only. Nothing was written to a tracked file, the scratchpad or this document (compare AR-134-02) |
| Deploy file changed by the rewrite | D-01 keeps the 3 labels; tree comparison asserts `.github/` and `scripts/` blob ids unchanged | None |
| Work lost to `reset --hard` or a stale `.git/filter-repo` on redo | Clean-tree assertion; `rm -rf .git/filter-repo` in the restore recipe | None |

Packages: one SUS install (`git-filter-repo`), gated by a human-verify checkpoint. No package other than that is installed.

## Sources

### Primary (HIGH confidence)
- `git_filter_repo-2.47.0` source (`git-filter-repo`, PyPI sdist, sha256 above), read in full for: `get_replace_text` (2328), `_tweak_blob` (3811), `_tweak_commit` (3939), `_tweak_tag` (4155), `_translate_commit_hash` (3579), `sanity_check` (3394), `cleanup` (3517), `_migrate_origin_to_heads` (4389), `_ref_update` (4474), `_record_metadata` (4750), `FileInfoValueHelper` (2917), `_setup_input` (4313), `_run_sanity_checks` (3260), callback handling (3221-3258)
- Reproductions on a synthetic repo (fake names; scratchpad) for: naive vs shielded lockfile, NUL skip, callback composition, tag name/message behaviour, abbreviated hash translation (7/8/40), prune options, origin removal and branch resurrection, mirror backup, restore proof and in-place restore
- Full rehearsal on a fresh clone of this repo (scratchpad, deleted): 417.9 s, measurement, tree comparison, repoint simulation, `doc-links`, `archive-policy` and `identity-scrub` suites green on the rewritten tree
- `local/134-measure.py`, `134-apply.py`, `134-gen.py` (read; `parse_label_rows` lines 95-115, `is_binary` 323-324, `--expect-zero` 1332-1336), `.planning/phases/135-.../135-CONTEXT.md`, `134-SECURITY.md` (AR-134-01), `REQUIREMENTS.md` lines 20, 24, 28
- `brew info git-filter-repo`, `pip index versions git-filter-repo`, `gsd_run query package-legitimacy check`

### Secondary (MEDIUM confidence)
- None used.

### Tertiary (LOW confidence)
- None.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH, version and behaviour read from source and exercised; install route is the only unobserved step (A1).
- Architecture: HIGH, the full pipeline was rehearsed end to end on a clone of this repo.
- Pitfalls: HIGH, each was reproduced or read from the source.

**Research date:** 2026-11-08
**Valid until:** 2026-12-08 (filter-repo releases are infrequent; recompute the file and citation counts at execution)
