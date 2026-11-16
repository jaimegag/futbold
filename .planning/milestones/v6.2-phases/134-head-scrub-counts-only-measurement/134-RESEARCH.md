# Phase 134: HEAD Scrub & Counts-Only Measurement - Research

**Researched:** 2026-11-05
**Domain:** repo privacy scrub (text replacement at HEAD) plus a local, counts-only git measurement tool
**Confidence:** MEDIUM overall. HIGH on tooling, git semantics, filter-repo parsing, gates and fingerprints (all run or read this session). LOW on anything that needs the real name or abbreviation strings, which the operator has not yet written into `local/` (see Open Questions).

**Standing rule honored:** this file carries no real player name, real team string, abbreviation, custom domain or GCP value. Real players appear only as `P01..P12` (roster id order, assigned by the operator's sidecar) or as test-local fixture labels `N01..N24`. The team appears only as `TEAM_FULL`, `TEAM_W12` (first two words of TEAM_FULL), `TEAM_W1` (first word of TEAM_FULL), `TEAM_ABBR`, `TEAM_SLUG`. Synthetic Riverbend FC names from `scripts/seed-demo.sql` are written freely.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
### Name forms to match (PRIV-01, PRIV-02)
- **D-01:** Each of the 12 real players is matched in five forms, each word-bounded:
  - the **full name**, case-insensitive (this catches `first-last` slugs and test ids)
  - the **first name alone**, case-sensitive
  - the **surname alone**, case-sensitive
  - **first name + surname initial** (`Firstname L.`), case-sensitive
  - **initial + surname** (`F. Surname`), case-sensitive

  The baseline reports each form's counts separately.

  Why first names and surnames alone: the discussion-time probe at HEAD `89931271` found full names
  in 19 files but real first names in 42. Seventeen of those 42 carry two or more distinct real first
  names, and 10 of the 17 carry no full name at all. All 10 are CSV-import planning docs under
  `.planning/milestones/` (phases 04, 12, 43, 59, 96): narrated sub lines that use first names only.
  The source todo's full-names-only measurement missed them.
- **D-02:** Some part names are ordinary English words (several first names and two surnames are in
  `/usr/share/dict/words`), so part-name hits include coincidences. The baseline classifies every
  part-name-only hit (a file with a first name or surname but not the full name) as real or
  coincidental. Coincidental hits go into an exclusion list in `local/`, keyed by **label + path**,
  never by value. The measurement subtracts them. The scrub leaves them alone.

  **Constraint for Phase 135:** `git filter-repo --replace-text` applies globally and cannot honor a
  per-path exclusion. Make the expressions precise (regex context where a part name is a common
  word) so that applying them everywhere would not touch an excluded hit, and keep the exclusion list
  small. If an exclusion can't be expressed that way, record it by label + path for Phase 135 to
  handle.
- **D-03:** The team category covers three forms, each case-insensitive:
  - the **full team name**
  - **abbreviations and initials** of it
  - the **custom-domain slug**

  The club token alone (the club part without age group and color) is **not** listed (operator
  choice). The operator writes the actual strings into the `local/` expressions file. A hook blocks
  agents from reading `frontend/.env.local`, and agents must not try to work around it.
- **D-04:** None of the 13 Phase 129 identity labels is a team form or a custom domain:

  > PROJECT_ID, PROJECT_NUMBER, SA_RUNTIME, SA_DEPLOYER, SA_COMPUTE_DEFAULT, SQL_INSTANCE,
  > SQL_CONNECTION, AR_PATH, WIF_POOL, WIF_PROVIDER, RUN_HOST_BACKEND, RUN_HOST_BACKEND_PN,
  > RUN_HOST_FRONTEND_PN

  So the team category does not overlap the identity category, and the custom-domain slug is a team
  form under PRIV-01. The identity category reuses `local/seed-001-values.txt` as-is.
- **D-05:** **Researcher checks the custom-domain question** (operator not sure). Is there a real
  custom domain whose literal value sits in a live tracked file (deploy script, workflow, CORS origin,
  domain mapping, setup doc), or is it reached only through a `${{ vars.X }}` or placeholder? Check
  with counts and paths only. A literal in a live file whose behavior depends on it is replaced at the
  source with a var or placeholder in its own ordinary commit, and the deploy path is checked to
  still resolve it. A literal in prose or archived docs is swapped like any other token.

### Measurement scope & output (PRIV-02)
- **D-06:** Scopes:
  - the three PRIV-02 names: **HEAD**, **every blob of every ref** (branches and all 43 tags) and
    **every commit message**
  - **extra scopes:** **file paths** ever committed, **ref names**, **annotated-tag messages** (40
    of the 43 tags are annotated), and **stash and notes refs**

  The probe found 0 name-part hits in paths, ref names and tag messages today. That is still a
  recorded result, and Phase 135 needs different filter-repo options if one ever turns nonzero.
- **D-07:** History is counted in two units. **Distinct blob objects** reachable from any ref that
  contain the label, plus **commits whose diff adds or removes it** (`git log --all -S`). The second
  is the same unit as SEED-001's 97/23 baseline and the source todo's "19 commits", so the numbers
  are comparable.
- **D-08:** Each run prints:
  - a **category × scope** summary table
  - a **per-label** breakdown: P01…P12 by form, TEAM_* labels, the 13 GCP labels
  - **HEAD file paths** per category, which is the scrub's worklist and shows a 0 can be checked

  A summary-only mode prints just the table. An empty, missing or too-short expressions list fails
  (nonzero exit, setup-error class) instead of reporting 0, the same shape as
  `local/129-value-gate.sh` (exit 2, minimum value length).
- **D-09:** The expressions file uses **filter-repo `--replace-text` syntax** (`literal:REAL==>SYNTH`
  / `regex:…==>…`), with each line's label in a sidecar or trailing comment that the parser
  understands. The measurement parses the left side. Phase 135 feeds the same file to
  `--replace-text` (and its message form to `--replace-message`), so HEAD and history carry identical
  replacements. Neither the file, the script nor the exclusion list is tracked, and `git ls-files`
  must show none of them.
- **D-10:** Before and after results are recorded in a **committed counts-only record in the phase
  directory** (e.g. `134-MEASUREMENT.md`): the category × scope tables and the per-label counts,
  labels only, written from the script's output. Raw output stays in the session scratchpad. This
  follows the Phase 129 D-08 labels-only pattern.
- **D-11:** **Nothing scrubbed gets committed (operator condition on D-10).** Enforced three ways:
  - **By construction:** the script never prints a value, and the record is built from its output.
  - **Before every commit in this phase:** run a local value gate over the pending diff and the
    untracked files. Extend `local/129-value-gate.sh`, or add a sibling in `local/`, to read the new
    expressions file as well as `seed-001-values.txt`. It exits 1 on any hit and prints paths only.
    This covers the measurement record, plans, summaries and reviews, not only the scrub edits.
  - **After each commit:** the new commit message is checked against the same list. Commits stay
    local until Phase 136, so a hit is fixed by amending before anything else builds on it.

  This is a local procedure step, not a tracked guard (calibration rules 1 and 5).

### Real→synthetic mapping (PRIV-01)
- **D-12:** **One fixed map, order-preserving.** Each real player maps to exactly one synthetic
  player from `scripts/seed-demo.sql`, and that map is used everywhere: HEAD now, history in Phase
  135. Name parts follow the person: first name → that synthetic first name, surname → that synthetic
  surname, initials derived from the synthetic name.

  Pairs are chosen so that alphabetical order by full name, by first name and by surname matches the
  real order wherever a test or doc compares them. `PlayerTable.test.tsx` (1,139 lines) has
  name-header sort tests. If no single map satisfies every order a test asserts, change the map,
  **never the assertion**. Each edited test must assert the same behavior on synthetic data
  (success criterion 3). The pool has 13 synthetic players (12 active plus one inactive); which ones
  are used is the planner's call.

  **Reversibility:** costly. Phase 135's rewrite applies the same map to every historical blob, so
  changing it after Phase 135 means a second rewrite.
- **D-13:** **Team forms map to the Riverbend FC family:**
  - full team name → `Riverbend FC` (the seed's existing identity, already used in the Phase 73
    screenshots and the v5.0 PNGs)
  - abbreviations and initials → `RFC`
  - domain slug → `riverbend-fc`, or a length- or shape-matched form where a test depends on it
- **D-14:** **Real opponent club names are out of scope.** PRIV-01 covers our players and our team
  only. Opponent clubs are adult organizations with public fixture lists, not minors' data, and
  adding them widens the list and its false positives for no privacy gain. This is an explicit
  non-goal, not an oversight.

### Archived docs & verification fingerprints
- **D-15:** **Edit style.** Archived planning docs under `.planning/milestones/` get **token swaps
  only**: exactly the expressions-file replacements, the same bytes Phase 135 produces in history for
  those files. Live docs and comments (CLAUDE.md, README, the live tests' comments) may be
  **reworded** where a token swap would leave a false or self-contradictory sentence. Each reword is
  listed (by path and line) in the SUMMARY.

  Known case: CLAUDE.md § UI Components, the branding-drift note. It contrasts "Riverbend FC" with the
  real team name, so a swap would read "showed Riverbend FC while `.env.local` said Riverbend FC".
  Reword it to say "the real team name" (or similar) for the second mention, so the lesson survives.
- **D-16:** **Add a narrow CLAUDE.md carve-out, then re-fingerprint.** The probe found
  fingerprinted VERIFICATION reports whose digests cover the edited files in four archived phases:
  97 (v1), 100 (v1), 112 (v2) and 124 (v3). Team-name and part-name files may add more, so
  re-derive the list. The current CLAUDE.md § "Verification fingerprints" allows re-fingerprinting
  only when a milestone-wide planning file is the sole change, and otherwise says re-verify, which
  makes no sense for a privacy token swap in an archived phase.

  New rule, scoped to **proven mechanical edits only**. An archived report may be re-fingerprinted
  when `git diff <verification-commit> HEAD` over its covered files shows that every changed line is
  one of these:
  - (a) an expressions-file replacement from the v6.2 scrub, or
  - (b) a SHA repoint from filter-repo's commit-map (Phase 135, DOC-33).

  The proof is mechanical: re-applying the replacements or repoints to the old bytes reproduces the
  new bytes, an empty diff. Re-fingerprint with `gsd_run query verification.fingerprint <phaseDir>
  <files...>` and add a `covered_files_note:` citing the phase. Any other change still means
  re-verify, and a digest is never hand-written. This one rule also covers Phase 135's repoint, so
  no second carve-out is needed. The carve-out edits CLAUDE.md, so re-run
  `bash scripts/__tests__/archive-policy.test.sh` and `doc-links.test.sh` after it.

  **Order note for the planner:** CLAUDE.md is itself a scrub target (D-15), so the carve-out, the
  branding reword and the token swaps there can share a commit or follow one another. Each commit
  passes the D-11 gate either way.

### Claude's Discretion
- Script name, language and location under `local/`, e.g. `local/134-measure.sh`, bash, following
  `129-value-gate.sh`.
- Commit granularity and the order of edits, after the baseline is committed. For example: live
  tests plus gates in one commit, archived docs in another, CLAUDE.md with the carve-out in a third.
  Every commit must keep the gates green and pass the D-11 gate.
- Exact layout of `134-MEASUREMENT.md` and the label scheme (P01…P12 by roster id order is fine).
- Which synthetic players fill the map, within D-12's order rule.
- The failure-mode register stays short (calibration rule 4). The phase takes no untrusted external
  input. Realistic failure modes: a missed spelling or form, an over-broad expression that rewrites
  a coincidental word, a value leaking into a record or message, and a test weakened to go green.

### Deferred Ideas (OUT OF SCOPE)
- Scrubbing real opponent club names: considered and rejected as a non-goal (D-14), not deferred.
  A future decision would need a REQUIREMENTS edit.

### Reviewed Todos (not folded)
- `2026-11-03-scrub-minors-names-from-head-and-history.md`: the milestone's source todo. Its
  `resolves_phase: 136` closes it at Phase 136 (DOC-34), so it is not folded here.
- `2026-11-05-make-repo-public-with-license.md`: Future Requirement, later milestone.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: standing upstream monitor
  (D-10 of Phase 133). A keyword match only.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PRIV-01 | No real player name and no real team name (incl. abbreviations and derived forms such as the custom-domain slug, where SEC-05 does not already cover them) at HEAD; replaced with the synthetic Riverbend FC set; frontend gate, `mvn -B verify` and every `scripts/__tests__` suite stay green | Expression-file design with filter-repo-identical apply script (Code Examples 2-3); order-preserving map method and the LIS/LDS bound (Pattern 3); D-05 finding (no custom-domain literal in live config); gate list (Validation Architecture); D-16 reality check |
| PRIV-02 | Re-runnable counts-only measurement from `local/`, by category across HEAD, every blob of every ref, every commit message; no value printed; neither it nor its list is tracked | Engine design validated against `git log --all -S` (Code Example 1); scope commands and timings (Pattern 1); sidecar label format (Pattern 2); fail-loud rules; leak self-check |
</phase_requirements>

## Summary

The measurement is best built as **one Python 3 engine (`python3 -I`) behind a thin bash wrapper**, both in `local/`. Python is chosen because it is the same regex engine filter-repo uses (`re` on bytes), so "the measurement and Phase 135's rewrite are identical" holds by construction rather than by careful dialect matching with `git grep -P` or perl. A prototype of the engine was run against this repo (7,034 reachable blobs, 147 MB) and its "commits adding/removing" unit was validated equal to `git log --all -S` for six needles (104=104, 27=27, 17=17, 16=16, 3=3, 15=15). Full run takes about 45 s; a HEAD-only run takes seconds.

Three findings change the plan's shape. (1) **filter-repo's expressions file has no comment syntax** (every line, including one starting `#`, is an expression, and a trailing comment would become part of the replacement), so labels MUST live in a sidecar file keyed by line number. (2) **All 42 fingerprinted archived VERIFICATION reports are already `stale`** at HEAD `6cb829a5`, each for non-mechanical reasons from later phases, so D-16's re-fingerprint step has nothing it may legitimately rescue today; the carve-out text is still worth adding for Phases 134-136's own reports. (3) **D-05 resolves cleanly:** no live tracked file carries a custom-domain literal; CORS, the frontend API URL and the team name all arrive through variables (`ALLOWED_ORIGIN`, `vars.VITE_API_URL`, `vars.VITE_TEAM_NAME`).

The agent could not read the real roster (the PII classifier denied `local/roster_export.sql` and a local DB query, and no workaround was attempted), so name counts at HEAD, the concrete real-to-synthetic map and the per-test name classification are specified as **procedures with exact commands** for the plan to run once the operator writes `local/134-expressions.txt`. Everything not needing a real name was measured here.

**Primary recommendation:** Wave 0 = operator checkpoint (writes expressions file + label sidecar) then build `local/134-measure.py` (+ `.sh` wrapper), `local/134-apply.py`, extend the value gate; baseline and commit `134-MEASUREMENT.md`; then scrub with `134-apply.py` (global, filter-repo semantics) plus listed hand rewords; re-measure; run all gates.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Counts-only measurement | Operator workstation (`local/`, untracked) | git object DB | Needs values; must never be tracked |
| Expressions file + label sidecar + exclusion list | Operator workstation (`local/`) | Phase 135 `--replace-text` input | Same bytes feed HEAD scrub and history rewrite |
| HEAD scrub of tracked text | Repo working tree (ordinary commits) | `134-apply.py` | Replacements must equal what filter-repo will produce |
| Per-commit value gate | Operator workstation (`local/`) | git diff / untracked files / commit message | Local procedure, not a tracked guard (rules 1, 5) |
| Gate suite (lint/test/build/verify/scripts) | Frontend, backend, `scripts/__tests__` | CI mirror | Existing gates; unchanged |
| Counts-only record `134-MEASUREMENT.md` | Tracked planning doc | built from script output | Labels and counts only (Phase 129 D-08 pattern) |

## Standard Stack

### Core (all already present; nothing is installed in this phase)
| Tool | Version | Purpose | Why |
|------|---------|---------|-----|
| python3 | 3.12.5 [VERIFIED: `python3 --version`] | Measurement engine, apply script, extended gate | Same `re` bytes semantics as filter-repo; stdlib only |
| git | 2.54.0 (Apple Git-157) [VERIFIED: `git --version`] | `rev-list --objects --all`, `cat-file --batch`, `log --all -S` | Every scope in D-06/D-07 |
| bash | 3.2 (macOS) | Thin wrappers | `declare -A` is NOT available; zsh `read -a` is not bash. Use `bash script.sh`, no assoc arrays |
| node + gsd-tools | node v24.5.0, gsd-core 1.20.0 [VERIFIED] | `verification.status` / `verification.fingerprint` | D-16 |
| mvn 3.9.9, Docker daemon (Server 29.8.2) [VERIFIED] | `mvn -B verify` | Success criterion 3 | Docker daemon is up now |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Python engine | `git grep -P` / perl | PCRE and perl differ from Python `re` (named groups, `\b` on bytes, inline flags); the measurement could disagree with Phase 135. Use `git grep` only as a cross-check on literal lines |
| Python `git log` parsing | `git log --all -S<needle>` per label | `-S` is literal only, 14+ labels x ~5 s each; `-G` is POSIX ERE, not Python. Engine matches `-S` exactly for literals (validated) and extends to regex lines |

**Installation:** none. `git-filter-repo` is NOT installed and is Phase 135's concern (`brew install git-filter-repo` is the todo's stated route [CITED: source todo]; not run or vetted here).

## Package Legitimacy Audit

This phase installs no external packages. Phase 135 will need `git-filter-repo`; vet it there (it was not installed or verified this session). `Packages removed due to [SLOP]: none`. `Packages flagged [SUS]: none`.

## Architecture Patterns

### System Architecture Diagram

```
operator writes (once, untracked):
  local/134-expressions.txt   filter-repo syntax, ONLY expression lines (no # lines, no blanks, every line has ==>)
  local/134-labels.tsv        row N  <->  expression line N :  LABEL <TAB> FORM
  local/134-exclusions.tsv    LABEL <TAB> PATH   (D-02 coincidental hits; by label+path, never value)
  local/seed-001-values.txt   (existing) 13 GCP LABEL=value lines
        |
        v
  local/134-measure.sh --> python3 -I local/134-measure.py [--summary] [--scope S] [--where PATH]
        |  validate: files exist, >=1 expr, every line has '==>', regexes compile, label rows == expr rows,
        |            no lone short literal, replacement strings do not re-match any needle   --> exit 2 on any failure
        |
        +--HEAD tree: git ls-tree -r -z HEAD -> blob ids ------------------+
        +--all refs : git rev-list --objects --all -> distinct blob ids ----+--> git cat-file --batch (stream)
        +--commits  : git log --all -r --raw -z (rename detection ON) ------+      per-blob match counts per label (cached)
        +--messages : git log --all --format=%B ; annotated tag objects ----+
        +--names    : git for-each-ref (refs) ; git log --all --name-only (paths) ; refs/stash, refs/notes
        v
  category x scope table | per-label x form table | HEAD paths per category (worklist)
  self-leak check: scan own stdout with every needle; any hit -> exit 2 (output discarded)

scrub:  local/134-apply.py  (bytes; literals first then regexes in file order; skip NUL-in-first-8KiB blobs)
          over `git ls-files`  --> working tree  --> gate --> ordinary commit --> gate on message
```

### Recommended layout (all untracked, under `local/`)
```
local/134-measure.sh        wrapper: bash 3.2 safe, exports nothing, calls python3 -I
local/134-measure.py        engine (Code Example 1)
local/134-apply.py          HEAD scrub + --verify-replacement-only proof (Code Example 2)
local/134-value-gate.sh     D-11 gate (Pattern 4); delegates to 129-value-gate.sh for the 13 GCP values
local/134-expressions.txt   operator-authored
local/134-labels.tsv        operator-authored sidecar
local/134-exclusions.tsv    filled during baseline classification (D-02)
```
Tracked in the phase dir only: `134-MEASUREMENT.md` (labels + counts), plans, summaries.

### Pattern 1: Measurement scopes, exact commands, and sizes
Repo size: 25,157 packed + 408 loose objects, pack 19.64 MiB [VERIFIED: `git count-objects -vH`]. 3,676 commits reachable (37 merges, 1 root), 67 refs: 22 heads, 2 remotes (`origin/main`, `origin/HEAD`), 43 tags (40 annotated, 3 lightweight), 0 stash, 0 notes [VERIFIED: `git for-each-ref`]. Reachable objects: 7,034 blobs, 14,596 trees, 3,676 commits, 40 tag objects. Whole ODB: 7,055 blobs, 3,763 commits, so 21 blobs and 87 commits are unreachable; `--reflog` adds back only 6 blobs and 22 commits, leaving 15 blobs / 65 commits prunable-only [VERIFIED]. 24 reachable blobs are NUL-binary (filter-repo's own skip rule), 20 distinct image paths were ever committed.

| Scope (D-06) | Command | Unit |
|--------------|---------|------|
| HEAD | `git ls-tree -r -z HEAD` then blob ids via `git cat-file --batch` (committed state; add `--worktree` mode reading `git ls-files` from disk for pre-commit checks) | files, with paths |
| Every blob of every ref | `git rev-list --objects --all` (includes tags peeled, stash, notes, remotes) then `git cat-file --batch-check` to keep `blob` | distinct blob objects (D-07 unit 1) |
| Commits adding/removing | `git log --all -r --raw --no-abbrev -z --format=%x01%H` with rename detection ON (default). Per changed path compare per-blob match count old vs new; any difference marks the commit | commits (D-07 unit 2; equals `git log --all -S`) |
| Commit messages | `git log --all --format=%B%x00` split on NUL | commits |
| Annotated-tag messages | for each `refs/tags` with objecttype `tag`: `git cat-file tag <sha>` | tags |
| Ref names | `git for-each-ref --format=%(refname)` | refs |
| Paths ever committed | `git log --all --name-only --format= -z` de-duplicated | paths |
| Stash / notes | counted from `for-each-ref` by namespace (both 0 today); covered by `--all` | refs |
| Unreachable (informational) | `git cat-file --batch-all-objects` minus reachable set | blobs/commits (Phase 135 must expire reflog + `gc --prune=now`) |

**Rename detection must stay ON** in the commit scope: with `--no-renames` the prototype over-counted (110 vs 104) because archive `git mv`s read as delete+add. With default rename detection it matched `git log --all -S` exactly. Report NUL-binary blobs in a separate row so a short abbreviation matching random image bytes is not mistaken for text exposure.

Prototype timings [VERIFIED, this repo]: blob streaming 7,034 blobs / 147 MB under 1 s; the rename-aware `git log --raw` over 3,676 commits dominates, total about 45 s. Offer `--scope head` (seconds) as the per-commit quick mode and the full run only at baseline, after scrub, and at wave ends.

Baseline already measurable without any name (counts only; for the 13 GCP labels the HEAD column is files, "blobs" is distinct reachable blobs, "commits" is `-S` count with renames on):

| Label | HEAD files | blobs | commits (-S) | commit msgs | tag msgs |
|-------|-----------:|------:|-------------:|------------:|---------:|
| PROJECT_ID | 77 | 434 | 104 | 3 | 0 |
| PROJECT_NUMBER | 19 | 69 | 27 | 0 | 0 |
| SA_RUNTIME | 11 | 39 | 17 | 0 | 0 |
| SA_DEPLOYER | 10 | 30 | 16 | 0 | 0 |
| SA_COMPUTE_DEFAULT | 1 | 2 | 3 | 0 | 0 |
| SQL_INSTANCE | 81 | 377 | 101 | 3 | 1 |
| SQL_CONNECTION | 32 | 219 | 47 | 0 | 0 |
| AR_PATH | 13 | 159 | 18 | 0 | 0 |
| WIF_POOL | 16 | 94 | 26 | 1 | 0 |
| WIF_PROVIDER | 16 | 93 | 24 | 1 | 0 |
| RUN_HOST_BACKEND | 1 | 1 | 3 | 0 | 0 |
| RUN_HOST_BACKEND_PN | 2 | 3 | 4 | 0 | 0 |
| RUN_HOST_FRONTEND_PN | 2 | 3 | 4 | 0 | 0 |

(ref names and paths ever committed: 0 for every label above.) These are HEAD-resident by design (SEC-05 / Phase 135 scrubs them, not this phase), so the identity category is expected to stay nonzero after Phase 134. The success-criterion-2 "reads 0" applies to the name and team categories only. Make the `134-MEASUREMENT.md` after-table show identity unchanged so a reader does not mistake it for a failure.

Team category, derivable now from the one place TEAM_FULL is legitimately readable (CLAUDE.md branding-drift note), measured case-insensitively:

| Form (label) | HEAD files | blobs | commits (-S) | commit msgs | Where at HEAD |
|--------------|-----------:|------:|-------------:|------------:|---------------|
| TEAM_FULL | 6 | 107 | 15 | 0 | 5 archived milestone docs (v4.1 phase 75, v5.0 phase 93, v5.5 phase 108 x3) + CLAUDE.md |
| TEAM_W12 (first two words) | 7 | 112 | 18 | 1 | the 6 above + `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` |
| TEAM_W1 (first word) | 8 | 113 | 19 | 1 | the 7 above + 2 archived phase-108 docs also hold a concatenated no-space form (`-F` hit, 0 word-bounded) |
| TEAM_SLUG hyphen/underscore of TEAM_FULL or TEAM_W12 | 0 | not run | | | no tracked file carries that slug shape |
| concatenated TEAM_W12 (no separator) | 2 (archived 108-REVIEW, 108-VERIFICATION) | | | | `-F` only |

No backend, scripts, docs, README or `.github` file carries any TEAM_FULL/W12/W1 form [VERIFIED: `git grep -l -i -F` grouped by path]. The source todo says 8 HEAD files; that number equals TEAM_W1, and its "1 commit message with the team name" equals TEAM_W12/W1, not TEAM_FULL. See Open Question 1.

### Pattern 2: Expressions file and sidecar (filter-repo parsing, verified from source)
`FilteringOptions.get_replace_text` [VERIFIED: git-filter-repo `main`, lines 2355-2380, downloaded and read this session]:

```python
line = line.rstrip(b'\r\n')
replacement = FilteringOptions.default_replace_text      # b'***REMOVED***'
if b'==>' in line:
    line, replacement = line.rsplit(b'==>', 1)
regex = None
if line.startswith(b'regex:'):  regex = line[6:]
elif line.startswith(b'glob:'): regex = glob_to_regex(line[5:])
if regex: replace_regexes.append((re.compile(regex), replacement))
else:
    if line.startswith(b'literal:'): line = line[8:]
    if not line: continue
    replace_literals.append((line, replacement))
```
Consequences the plan must encode (each is a place Phase 135 would silently break):
1. **No comments.** A `# P01 full name` line is a *literal expression* replaced by `***REMOVED***`; a trailing `  # P01` is absorbed into the replacement text (split is `rsplit` on the LAST `==>`). Therefore labels go in the sidecar `134-labels.tsv`, one row per expression line, same order, no blank lines. Validator fails (exit 2) if row counts differ.
2. **Trailing whitespace and CR matter** (only `\r\n` are stripped). Validator rejects any line ending in space/tab.
3. **A line without `==>` writes `***REMOVED***`.** Validator rejects it.
4. **Application order** [VERIFIED lines 2991-2997 and 3847-3857]: ALL literals first (file order), then ALL regexes (file order). `regex.sub` replacement is a Python replacement template, so `\1` back-references work and a literal backslash must be doubled. Literals are plain substring (`bytes.replace`) and case-sensitive.
5. **Only text blobs.** Blobs with a NUL in the first 8,192 bytes are skipped [VERIFIED line 3847-3850]: PNG/images are never changed by `--replace-text` (the todo's old screenshots/CSVs need blob removal, Phase 135).
6. `--replace-message` takes the same syntax and is applied to commit messages and annotated-tag messages [VERIFIED lines 3969-3973, 4186-4190]. Paths, ref names, tag names and author idents are NOT touched by either flag.
7. Regex flags are not offered; use scoped inline flags `(?i:...)` inside the pattern. Bytes patterns fold ASCII case only [VERIFIED by running Python 3.12]: `(?i:é)` does not match `É` as UTF-8 bytes, so any real name with a non-ASCII letter needs explicit alternatives.

**Make every expression a `regex:` line** (word-bounded forms need it anyway) and put the whole file in this precedence, because earlier regexes consume text before later ones see it:
1. full-name shapes (per player, longest first), 2. initial forms, 3. part names, 4. team full, 5. team W12/W1/abbr/slug.

Boundary idiom: use letter-only look-arounds, not `\b`: `(?<![A-Za-z])X(?![A-Za-z])`. `\b` treats `_` as a word character, so `player_first_last_1` would escape `\bfirst_last\b`; the look-around idiom matches it [VERIFIED by running: `x_ANN-lee_y` matches, `Joanna lee` does not].

D-01 forms as expression templates (per player; `SYN_*` from the map; `F`, `L` real initials; `SF`, `SL` synthetic initials):

| Form (sidecar FORM) | Left side (`regex:`) | Right side |
|---|---|---|
| FULL (Title) | `(?<![A-Za-z])First Last(?![A-Za-z])` | `Syn First Syn Last` |
| FULL (UPPER) | `(?<![A-Za-z])FIRST LAST(?![A-Za-z])` | uppercased synthetic |
| FULL (slug, lower) | `(?<![A-Za-z])first([-_. ]?)last(?![A-Za-z])` | `synfirst\1synlast` (keeps the separator) |
| FULL (slug, Title) | `(?<![A-Za-z])First([-_.])Last(?![A-Za-z])` | `SynFirst\1SynLast` |
| FULL (Last, First) | `(?<![A-Za-z])Last, First(?![A-Za-z])` | `SynLast, SynFirst` |
| FULL catch-all | `(?<![A-Za-z])(?i:first[-_. ]?last)(?![A-Za-z])` placed LAST among FULL lines | Title-case synthetic (fires only on residual odd-case shapes) |
| FIRST_LINIT | `(?<![A-Za-z])First L\.` | `SynFirst SL.` |
| FINIT_LAST | `(?<![A-Za-z])F\. Last(?![A-Za-z])` | `SF. SynLast` |
| FIRST | `(?<![A-Za-z])First(?![A-Za-z])` (case-sensitive per D-01) | `SynFirst` |
| LAST | `(?<![A-Za-z])Last(?![A-Za-z])` (case-sensitive per D-01) | `SynLast` |

Why several FULL lines: D-01 says the full name is matched case-insensitively (to catch `first-last` slugs and test ids). A single fixed replacement cannot preserve shape, so a case-insensitive *measurement* needs shape-specific *replacement* lines plus a trailing catch-all so the left sides jointly cover everything the case-insensitive measure sees. The measure for a label is the union over that label's lines, so after the scrub the residual is 0 by construction only if the shape lines + catch-all ran.

Validator checks that stop Phase 135 surprises (all print labels/counts only):
- every replacement string, applied through the whole file, produces no match (the synthetic set must be disjoint from every real part, case-insensitively; chained rewrites are the classic filter-repo trap);
- the whole file applied twice equals applied once on the full HEAD corpus (idempotent);
- each synthetic replacement token appears in `scripts/seed-demo.sql` (success criterion 2: "every replacement comes from the synthetic set");
- no literal shorter than 4 characters (short tokens must be word-bounded `regex:`); no regex that matches the empty string.

### Pattern 3: Order-preserving map (D-12) and the sort facts that decide it
**What the tests actually compare.** The Name column has no explicit `sortingFn` (`columns.tsx:94-95`, only `accessorKey: 'name'`, `header: 'Name'`), so TanStack's auto picker decides [VERIFIED: `frontend/node_modules/@tanstack/table-core/build/lib/features/RowSorting.js:41,55-58`]:
```
const firstRows = table.getFilteredRowModel().flatRows.slice(10);
...
if (isString) {
  return sortingFns.sortingFns.text;
}
return sortingFns.sortingFns.basic;
```
Quirk: `slice(10)` skips the first ten rows, so with the test fixtures (5 rows) `firstRows` is empty and the comparator is `basic` (raw `a > b`, case-SENSITIVE, UTF-16 code-unit order; space sorts before every letter). With 11 or more rows (the real roster has 12) it is `text` = `compareBasic` on `toString(...).toLowerCase()` [VERIFIED: sortingFns.js:14-24, 47-49]. Synthetic names are all Title Case, so both agree; the practical rule is: **full-name order = order of the whole string, first-name major.** Surname only breaks ties between identical first names, and the synthetic pool has no repeated first name and no first name that is a prefix of another [VERIFIED: ran against `seed-demo.sql`], so only first-name order matters for full-name sorts.

**Name-order assertions found in live tests** (names shown as `N##` fixture labels; the 24 distinct `name:`-keyed strings in `PlayerTable.test.tsx` are numbered by first appearance):
- `PlayerTable.test.tsx`, describe 'ROST-11' (lines 474-596): input array `[N14, N15(inactive), N16, N17, N18(inactive)]`. Name-ascending click asserts `[N14, N16, N17, N15, N18]`; name-descending asserts `[N17, N16, N14, N18, N15]`. Net name-order constraints: **N14 < N16 < N17** and **N15 < N18** (active group and inactive group sorted separately). Third-click test asserts INPUT order, not sort order (no constraint).
- Jersey, 'Last appeared' and 'Joined' tests (lines 108, 474-760) order by number/date; names only identify rows (`N20`, `N21`, `N22` are tie-break by jersey, not name). No name-order constraint.
- Button names such as `Edit N03` are accessible-name strings built from a player name: 8 of the 24 extracted strings (N03-N06, N08, N09, N23, N24) are `Edit/Deactivate/Get Link/Delete/Reactivate <name>` labels, so the scrub must change the embedded name, and the visible text AND aria-label assertions stay in lockstep.
- Other name-order sensitivity: `frontend/src/features/stats/TopPerformersTable.tsx:44` sorts ties by `playerName.localeCompare`, asserted in `TopPerformersTable.test.tsx` lines 77 and 258 (those fixtures use short generic placeholder names, e.g. the three-name array at line 355, which are not roster names). Backend `PlayerMatchStatRepository.java:37,81` use `ORDER BY ... player.name ASC` as a tie-break; ITs that insert names and assert tie order would depend on Postgres collation of the synthetic names.
- Initials: `PlayerAvatar.test.ts` (2 matches) and any card test asserting initials derive from the name; if the avatar initials assertion hard-codes letters, recompute them from the synthetic name (same behavior, new literal).
- No test found that depends on name LENGTH or truncation of a player name (searched `.repeat(`, `truncate`, `overflow`, long-name titles): the long-string tests use tournament/opponent/guest names, not roster names. TEAM_FULL-length dependence: none found.

**IMPORTANT unverified premise.** A glance at `PlayerTable.test.tsx` shows its fixtures read like generic placeholder first-name/surname pairs (a comment at the third-click test lists five first names as the fixture), and the 24 strings include 8 button labels. The CONTEXT's probe counted this file because it contains full names or two or more real first names, which may be coincidental first-name matches (D-02), not real roster players. The plan must not assume the sort fixtures are real: its first scrub task is `134-measure.py --where frontend/src/features/roster/PlayerTable.test.tsx`, which prints `LABEL:line` pairs (line numbers only) so the planner sees exactly which lines hold P-labelled hits. Only lines carrying a real label need the map; generic fixtures stay (D-02 exclusion list, key `LABEL + path`).

**Method for the concrete map** (cannot be filled in without the real list):
1. Constraint set C = every order the tests above assert among players that are REAL (label-carrying). Today that is at most the N14<N16<N17 and N15<N18 chains if those turn out to be real.
2. Synthetic pool rank table (first-name rank, surname rank) [VERIFIED: computed from `scripts/seed-demo.sql`], listed in first-name order as `id:(firstRank,surnameRank)`: 3:(1,12) 5:(2,10) 13:(3,13) 8:(4,11) 11:(5,1) 10:(6,9) 4:(7,4) 9:(8,3) 12:(9,5) 1:(10,6) 7:(11,8) 6:(12,7) 2:(13,2). Names by id: 1 Owen Marsh, 2 Theo Blackwood, 3 Adrian Vale, 4 Milo Hartley, 5 Caspian Reeve, 6 Silas Orwin, 7 Rowan Pike, 8 Elias Thorn, 9 Nico Brandt, 10 Jasper Quinn, 11 Felix Amory, 12 Otto Lindqvist, 13 Dorian Wells (inactive) [VERIFIED: `scripts/seed-demo.sql:12-25`].
3. **Global order preservation is impossible in general.** The surname ranks read in first-name order are `[12,10,13,11,1,9,4,3,5,6,8,7,2]`; its longest increasing run is 5 and longest decreasing run is 6 [VERIFIED: computed]. So at most 5 real players can agree on first-name order and surname order simultaneously, and at most 6 can disagree consistently. D-12 therefore (correctly) limits itself to "wherever a test or doc compares them": solve only for C by a tiny backtracking assignment (12 of 13 pool players), then fill the remaining real players from the unused pool, preferring pairs that keep first-name order among all 12 (full-name sorts are first-name major, and the real app sorts the whole 12-row roster by full name).
4. Initials: first-name initial collisions in the pool (`O`: Owen, Otto; surname initial `B`: Blackwood, Brandt) only matter if a test compares initials; check C for them.
5. Reversibility is costly (D-12): freeze the map in `134-expressions.txt` before any scrub edit and record only labels in `134-MEASUREMENT.md` (e.g. "P03 -> pool id 5").
A 20-line checker belongs in `local/134-measure.py --validate`: for each constraint pair (labelled), assert real order == synthetic order under the comparator above. That makes "preserves every asserted order" machine-checked.

### Pattern 4: D-11 per-commit value gate
Base: `local/129-value-gate.sh` [VERIFIED: read in full; 62 lines]. Its shape: exit 0 clean / 1 hit (paths only) / 2 setup error; reads `LABEL=value`; requires at least 2 values and each at least 6 chars; checks `git diff -U0 HEAD` added lines per tracked file (`grep -qiFf`) and whole content of `git ls-files --others --exclude-standard`. It cannot be reused unchanged for the new list because: regex lines are not fixed strings; abbreviations are shorter than its 6-character floor; and it never inspects commit messages or new file paths.

Recommended: `local/134-value-gate.sh` = (1) run `129-value-gate.sh` unchanged for the 13 GCP values (keeps Phase 129 behavior), and (2) run `python3 -I local/134-measure.py --gate [--msg-file F | --last-commit]`, which uses the SAME compiled needles as the measure and checks: added lines of `git diff -U0 HEAD` (covers staged and unstaged tracked changes), added/renamed file paths from `git diff --name-only HEAD`, whole content of untracked non-ignored files (this phase's own PLAN/SUMMARY/REVIEW/RESEARCH included), and the commit message text. Output: path list only; exit 1 on any hit, 2 on setup error. Apply the D-02 exclusion list (label+path) so editing a line near a coincidental common word does not trip it. Minimum-length rule for the new engine: literals under 4 characters are a setup error (use word-bounded regex); regex lines are validated not to match the empty string. Run `--gate` before every `git commit` and `--gate --last-commit` after, and amend if it trips (commits are local until Phase 136).

### Pattern 5: Scrub commits and mechanical proof
Because filter-repo cannot honor per-path exclusions, **`134-apply.py` must apply the file globally** (all tracked text files, no exclusion handling) so HEAD ends byte-identical to what Phase 135 will produce for those blobs. After applying, check the D-02 excluded (label, path) lines are unchanged; if one changed, the expression is too broad: fix the regex (add context/negative look-ahead), do not special-case the path. An exclusion that cannot be expressed in a regex is hand-handled at HEAD and recorded by label+path for Phase 135 (then that file is not "replacement-only" for D-16).

Proof of replacement-only (D-16): `134-apply.py --verify-replacement-only <old-rev> <path>` reads the file's bytes at `<old-rev>`, applies the expressions, and compares to the file at HEAD; empty diff = proof. This is also the Phase 135 DOC-33 check once a SHA-repoint step is added.

Reworded (not swapped) live text per D-15: CLAUDE.md branding-drift bullet (UI Components, around line 741, the sentence that contrasts the Riverbend FC name with the real one) and the stale first-name comment in `PlayerTable.test.tsx` (third-click test) if those names are real. List each by path:line in the SUMMARY.

### Anti-Patterns to Avoid
- **Comments or blank-line separators in `134-expressions.txt`:** become expressions (see Pattern 2).
- **Printing a match to debug:** use counts, `LABEL:line`, or `--where PATH`. Never `grep -n` a needle, never `git diff` a scrub commit into the session without redacting.
- **`git grep -P` as the measurement of record:** PCRE != Python `re`.
- **`--no-renames` in the commit scope:** inflates every archived-doc label.
- **bash 4 syntax** (`declare -A`, `read -a` under zsh, `${var,,}`): the shell is zsh, `bash` is 3.2; wrap in `bash script`, no `timeout` binary exists on this box.
- **Part-name replacement before full-name replacement:** destroys the shape the full-name line needed.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Counting commits that add/remove a string | A custom diff walker | `git log --all -r --raw` + per-blob counts (validated == `git log -S`) | Rename semantics are subtle; `-S` parity proven |
| Reading object contents | `git show` per blob | one `git cat-file --batch` stream | 7,034 blobs in under 1 s |
| Expression parsing | A new format | filter-repo's own (`regex:`/`literal:`/`==>`) parsed as it does | Phase 135 reuses the file verbatim |
| Fingerprints | Hand-written digests | `node ~/.claude/gsd-core/bin/gsd-tools.cjs query verification.fingerprint <phaseDir> <files...>` | CLAUDE.md: never hand-write a digest |
| History scope for tags/refs | Custom ref walkers | `git rev-list --objects --all` | Covers tags, remotes, stash, notes |

**Key insight:** every dangerous divergence in this phase (HEAD != history, measure != rewrite) comes from using two regex dialects; one Python engine reading the one file removes the class.

## Runtime State Inventory

> This is a content-scrub phase (a rename/refactor class of work), so the 5 categories are answered explicitly.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | Local dev DB `futbold` holds the real 12-player roster (source of the todo's measurement; the agent was denied access). `local/roster_export.sql`, `local/*.csv` (SubTime exports) and `local/cloudsql-export-*.sql` hold real names. All under gitignored `local/` | None for tracked scrub. Operator must not paste any of it into tracked files. Not scrubbed by this phase |
| Live service config | GitHub repo variable `VITE_TEAM_NAME` (and `VITE_TEAM_LOGO_URL`) carries the real team name; ci-cloudrun.yml reads `${{ vars.VITE_TEAM_NAME }}` (lines 168, 221). Cloud Run `ALLOWED_ORIGIN` and domain mappings live in Secret Manager / Cloud Run, resolved at deploy by `gcloud beta run domain-mappings list` (`scripts/ci-verify-backend-origin.sh:77`). Live site shows the team name publicly | None: the TODO states the live site shows the name anyway; these are not tracked files. Do NOT rewrite the variable |
| OS-registered state | None found: no cron/launchd/pm2 entries reference names or team (repo has no such registration) | None |
| Secrets/env vars | `frontend/.env.local` (hook-blocked; do not read) holds `VITE_TEAM_NAME`; the shell env can override it. Tests that read `import.meta.env.VITE_TEAM_NAME` fall back to `'My Team'` | None. After the scrub confirm no frontend test depends on the real value: `LeagueStandingsTable.test.tsx` passes the team name as plain row data and the component renders `VITE_TEAM_NAME` for the our-team row (`LeagueStandingsTable.tsx:40,135`), so the swap is behavior-neutral |
| Build artifacts / installed packages | `frontend/dist`, `backend/target` may embed old text; untracked and rebuilt by the gates | None |

**Nothing found in OS-registered state:** verified by absence of any scheduler/registration config in tracked files (`git ls-files` shows no plist/cron/pm2 config).

## Common Pitfalls

### Pitfall 1: A label stored as a trailing comment
**What goes wrong:** Phase 135 feeds the file to `--replace-text`; the comment becomes part of the replacement and writes the label text into every blob.
**Why:** filter-repo has no comment syntax in expressions (Pattern 2).
**Avoid:** sidecar `134-labels.tsv`; validator rejects `#` lines and trailing whitespace.
**Warning signs:** a `Riverbend ... # P03`-shaped string appears in scrubbed files.

### Pitfall 2: Archived reports are already stale (D-16 premise)
**What goes wrong:** the plan schedules re-fingerprinting 97/100/112/124 and finds it illegitimate.
**Evidence:** `verification.status` over all 42 fingerprinted VERIFICATION reports (18 v1, 6 v2, 18 v3 by stored prefix) returns `stale` for all 42 at `6cb829a5` [VERIFIED: ran for every report]. Reports 97, 100, 112 and 124 are stale because of later non-scrub edits (97: 4 moved files incl. `CsvImportServiceTest.java`; 100: 10; 112: 4; 124: 1, `GetLinkDialog.test.tsx`, changed by commit `4343ef64` in Phase 133). Dropping the shared planning docs (`REQUIREMENTS.md`, `ROADMAP.md`, `STATE.md`), 5 reports have an empty remainder; 4 more (107, 118, 132, 133) are stale only through `CLAUDE.md` edits, which were authored work, not token swaps.
**Consequence:** the scrub cannot newly stale any archived report and cannot be the "only change" for any of them; the D-16 rule as written (every changed line is a scrub replacement) is satisfiable for none. The carve-out text is still valuable for Phase 134/135/136's own reports (their `covered_files` will include CLAUDE.md, `PlayerTable.test.tsx` etc., and Phase 135 repoints SHAs). Installed gsd-core is 1.20.0 and stamps `v4:sha256:` (v3 plus CRLF normalization, `verification.cjs:612,623`), so CLAUDE.md's "new fingerprints are v3" is a version behind.
**How to avoid:** make the D-16 task = (a) write the carve-out wording, (b) run the per-report check below and record "0 eligible", (c) re-run `bash scripts/__tests__/archive-policy.test.sh` and `doc-links.test.sh`. Re-fingerprint only a report that passes the mechanical proof. Ask the operator (Open Question 3) whether the four named archived reports should be re-verified instead; the rule says re-verify, which is out of scope here.

### Pitfall 3: Synthetic names re-matching real expressions
**What goes wrong:** a pool surname equals some real first or last part, so a later regex rewrites an earlier replacement.
**Avoid:** validator step "replacements do not match any needle" + idempotence check; pick pairs to be disjoint.

### Pitfall 4: Short abbreviations and the 6-character gate
**What goes wrong:** the TEAM_ABBR needle (2-4 letters) is rejected by a 6-char floor, or case-insensitively matches common words (a 2-letter case-insensitive word-bounded probe of the first-two-words initials hit 13 HEAD files while the same letters unbounded hit 1,039).
**Avoid:** TEAM_ABBR lines are word-bounded regex with the case policy decided by looking at the coincidence count; give each a per-line exclusion by label+path if needed; D-03 asks case-insensitive, which this evidence says is noisy for the 2-letter form: flag to operator (Open Question 2).

### Pitfall 5: Coincidental English words (D-02)
Part names that are dictionary words (several first names and two surnames per CONTEXT) match ordinary prose. Case-sensitive + letter-boundary look-arounds remove the lowercase hits; remaining capitalised coincidences (sentence starts, proper nouns such as place names) need a context regex or a (label, path) exclusion. Keep the list small and classify real/coincidental from `--where PATH` line numbers, never by reading matched text into a record.

### Pitfall 6: Measuring only `.md` or only HEAD
The 10 CSV-import docs with first names only (CONTEXT) and the `frontend` test files show why part forms matter; the engine scans every text blob, so no extension filter.

### Pitfall 7: Auto-mode PII classifier
The agent harness here blocked reads of `local/roster_export.sql` and a query of the local `players` table. The executing agent may be blocked from `cat`-ing the expressions file too. Design so the agent never needs to: the script never prints needles; the operator authors the three `local/` files at a `checkpoint:human-action`; run scripts via `bash local/134-measure.sh`, never view `local/134-*.txt|tsv`.

## Code Examples

### 1. Measurement engine core (validated; reads needles from files; prints nothing but counts)
```python
# local/134-measure.py (outline of the validated prototype; python3 -I)
import re, subprocess, threading
def git(*a): return subprocess.run(['git', *a], stdout=subprocess.PIPE, check=True).stdout

def load_expressions(path, labels_path):
    exprs = []
    rows = [l.rstrip('\n').split('\t') for l in open(labels_path, encoding='utf-8')]
    for i, line in enumerate(open(path, 'rb')):
        line = line.rstrip(b'\r\n')                       # exactly filter-repo's rstrip
        if line.startswith(b'#') or line != line.rstrip() or b'==>' not in line:
            raise SystemExit(2)                           # setup error, never "0"
        left, repl = line.rsplit(b'==>', 1)
        if left.startswith(b'regex:'): rx = re.compile(left[6:])
        else: rx = re.compile(re.escape(left[8:] if left.startswith(b'literal:') else left))
        exprs.append((rows[i][0], rows[i][1], rx, repl))   # LABEL, FORM, compiled, replacement
    if len(rows) != len(exprs) or not exprs: raise SystemExit(2)
    return exprs

# reachable distinct blobs + per-blob counts (one cat-file stream)
ids = [o.split(b' ', 1)[0] for o in git('rev-list', '--objects', '--all').split(b'\n') if o]
# ... keep objecttype == blob, stream with: git cat-file --batch  (header "<sha> blob <size>", then <size> bytes + LF)
# count[blob][label] = sum(len(rx.findall(data)) for each expression of that label)
# commits adding/removing: parse `git log --all -r --raw --no-abbrev -z --format=%x01%H` (rename detection ON);
#   record ":oldmode newmode oldsha newsha status" then path; mark the commit when count[old][label] != count[new][label]
```
Skip-binary rule for the text rows: `b'\0' in data[:8192]` (same as filter-repo); count those blobs separately.

### 2. HEAD apply, byte-for-byte what `_tweak_blob` does
```python
# local/134-apply.py   (mirrors git-filter-repo _tweak_blob / apply_replace_text)
def apply(data, literals, regexes):
    for lit, rep in literals: data = data.replace(lit, rep)
    for rx, rep in regexes:   data = rx.sub(rep, data)
    return data
# for path in `git ls-files -z`: data = open(path,'rb').read()
#   if b'\0' in data[:8192]: continue            # binary: filter-repo skips it too
#   new = apply(data, ...); if new != data: write it
# --verify-replacement-only REV PATH: apply(git show REV:PATH) == working file bytes
```

### 3. Per-report D-16 check (counts only)
```bash
GT="$HOME/.claude/gsd-core/bin/gsd-tools.cjs"
node "$GT" query verification.status <phaseDir>             # -> {status, moved_files[]}
node "$GT" query verification.fingerprint <phaseDir> <files...>   # -> {covered_files, covered_digest: "v4:sha256:..."}
# eligible only if: apply(old bytes of every moved file at the report's verified commit) == HEAD bytes, for ALL of moved_files
```
Both verbs take the phase directory first; archived directories work (verified with `.planning/milestones/v5.0-phases/92-...` and `v6.0-phases/124-roster-rework`). `verification.fingerprint` prints a digest; it does not edit the report. The report's `covered_digest:` and a `covered_files_note:` are updated from that output.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Full-names-only measurement (source todo) | Five forms per player + part names | D-01 | The todo's 9-of-12 / 18-file figure missed first-name-only docs |
| `git filter-repo --replace-text` with commented lines | Sidecar labels | n/a (never supported) | Pitfall 1 |
| Fingerprint v3 (CLAUDE.md text) | v4 (CRLF-normalized) on gsd-core 1.20.0 | 1.20.0 | New reports and any re-fingerprint carry `v4:` |

**Deprecated/outdated:** CLAUDE.md "Verification fingerprints" names v3 as the current stamp; re-read against 1.20.0 source (`verification.cjs:612,623`). Mention when editing that section in D-16, keeping to the narrow carve-out.

## D-05 answer: custom domain

**Finding: no live tracked file carries a literal custom domain.** [VERIFIED by scanning all tracked non-`.planning` files, 123 `http(s)://` hosts, and a TLD-pattern scan of `.github`, `scripts`, `backend/src/main`, `docs`, README, nginx and Docker files.]
- Hostnames in live files are all public/third-party/placeholder: `example.com` family, `localhost`, `googleapis.com`, `run.app`, `pkg.dev`, `railway.app`, `r2.dev`, `github.com`, `shields.io`, `subtimeapp.com` (README, third-party product link), plus placeholders `<your-frontend-domain>`, `api.<yourdomain>`, `futbold.example.com`, `media.futbold.example.com`.
- Mechanism: backend CORS reads `app.allowed-origin`; `application-local.yml:8` is `http://localhost:5173,http://localhost` and `application-prod.yml:14` is `${ALLOWED_ORIGIN}` (Secret Manager at deploy, `ci-cloudrun.yml:238` `--set-secrets=...ALLOWED_ORIGIN=ALLOWED_ORIGIN:latest`). Frontend API URL is `${{ vars.VITE_API_URL }}` (lines 151, 167, 220). nginx.conf has no `server_name` or proxy host. The deploy gate resolves the real hostname at run time from `gcloud beta run domain-mappings list` (`scripts/ci-verify-backend-origin.sh:77`). `scripts/__tests__/identity-scrub.test.sh:41-48` records this as a Phase 79 decision: hostnames resolve from `vars.VITE_API_URL` / operator-supplied `BACKEND_URL`/`FRONTEND_URL` and are deliberately not pattern-guarded.
- Consequence: **no behavior-bearing file needs a var/placeholder edit for the domain.** If the operator's TEAM_SLUG measures nonzero anywhere at HEAD, it will be in prose or archived docs and is swapped like any other token (D-05 second sentence). The plan must still measure TEAM_SLUG with the real string once it exists (I could not: it is operator-supplied).
- Adjacent, out of PRIV-01/SEC-05 scope but worth an operator glance: one operator personal email literal at `docs/DB-MIGRATION.md:368` (and `gmail.com` in three archived planning artifacts). It is not one of the 13 labels, not a minor's data, not a team form. Record, don't scrub, unless the operator says so.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The fixtures in `PlayerTable.test.tsx` (N14-N18, N20-N22) may be generic placeholders rather than real roster names; D-02 coincidental first-name matches explain the probe count [ASSUMED from reading the file masked; the real list was not available] | Pattern 3 | If they ARE real, the N14<N16<N17 and N15<N18 constraints bind the map; the method handles both |
| A2 | git-filter-repo behavior at Phase 135 time equals the `main`-branch source read here (installed release not known) | Pattern 2 | A release could differ; re-read `get_replace_text` in the installed `git-filter-repo` when Phase 135 installs it |
| A3 | `brew install git-filter-repo` is the right install path and the package is legitimate | Package Legitimacy | Phase 135 must vet; not done here |
| A4 | The operator's abbreviations include a 2-4 letter form (TEAM_ABBR) | Pitfall 4 | If none, the gate's min-length concerns vanish |
| A5 | The 5-form real-name probe totals in CONTEXT (29 files; 19 with full names; 42 with first names) are still current at `6cb829a5` | Surface | Re-derived by the baseline; cited, not recomputed |

## Open Questions

1. **Is "the club part without age group and color" a team form?**
   - Known: D-03 lists full name, abbreviations/initials and the domain slug, and excludes the club token alone. At HEAD TEAM_FULL occupies 6 files, but `LeagueStandingsTable.test.tsx` and the one team-bearing commit message carry only TEAM_W12 (first two words), and the todo's "8 HEAD files" equals TEAM_W1.
   - Unclear: whether TEAM_W12 counts as the excluded "club token alone" or as the "full team name" form. If excluded, the file CONTEXT names as a team-name carrier (`LeagueStandingsTable.test.tsx`) stays unscrubbed and the 7-vs-6 gap remains in the after-table.
   - Recommendation: add `TEAM_W12` (case-insensitive, letter-bounded) mapped to `Riverbend FC`; it is behavior-neutral in the test (verified) and zero-collision at HEAD (its word-bounded count equals TEAM_W1's, 7). Operator confirmation needed before the expressions file is frozen.
2. **Case policy for TEAM_ABBR.** D-03 says case-insensitive; a 2-letter word-bounded case-insensitive probe already hits 13 HEAD files. Recommendation: case-sensitive unless the operator's abbreviation is 3+ letters.
3. **D-16 versus reality.** All 42 archived reports are stale from earlier non-mechanical work; none can be rescued by the carve-out. Confirm the intended outcome: add the carve-out text, record "0 eligible", leave the four named reports stale (recommended), or schedule a re-verify (out of scope).
4. **Executor access.** Will the executing agent be allowed to run `bash local/134-measure.sh` and `local/134-apply.py` (they only emit counts)? If the harness denies, the operator runs the scripts and pastes the counts-only output.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| git | all scopes | yes | 2.54.0 | none needed |
| python3 | engine, apply, gate | yes | 3.12.5 | perl (not recommended, dialect drift) |
| node + gsd-core | D-16 | yes | v24.5.0 / 1.20.0 | none |
| mvn + Docker daemon | `mvn -B verify` | yes | 3.9.9 / Server 29.8.2 | `mvn -B test` is only the unit subset |
| yq (mikefarah), perl, jq | `scripts/__tests__` suites | yes | `/opt/homebrew/bin/yq`, `/usr/bin/perl`, jq | none |
| psql / pg_dump + Docker | `db-migration.integration.test.sh` | psql yes; Docker up | | the suite SKIPs locally if Docker is down; check `docker info` directly |
| git-filter-repo | Phase 135 only | NO | | `brew install git-filter-repo` in Phase 135 |
| `timeout`/`gtimeout` | not needed | NO | | do not wrap commands in `timeout` on this macOS box |

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Frontend | vitest (`npm run test` = `vitest run`); eslint; `tsc -b` via `npm run build` |
| Backend | `mvn -B verify` (JUnit + Failsafe ITs, Testcontainers, Docker required) |
| Scripts | `bash scripts/__tests__/<name>.test.sh` (bash, yq, perl) |
| Quick run | `python3 -I local/134-measure.py --scope head --summary` (seconds); `bash local/134-value-gate.sh` |
| Full suite | below, in order |

Gate commands (CLAUDE.md § Testing & Verification): `cd frontend && npm run lint && npm run test && npm run build` (use `npx vitest run --no-file-parallelism` for the true result; the default run is flaky on this box); `cd backend && mvn -B verify`; and every suite in `scripts/__tests__/`: `archive-policy`, `ci-classify-backend-failure`, `ci-verify-backend-origin`, `ci-wiring`, `confirm-target`, `csv-cleanup`, `db-import-local`, `db-migration.integration`, `deploy-cloudrun-resolution`, `doc-links`, `failsafe-binding`, `identity-scrub`, `seed-demo` (13 suites, all wired into `test-scripts` in `ci-cloudrun.yml` lines 93-117). Only `db-migration.integration.test.sh` needs Docker (it SKIPs locally when Docker is absent and hard-fails under `CI=true`).

Suites with content that the scrub can disturb:
- `doc-links.test.sh`: checks repo-relative paths cited by CLAUDE.md, README, docs/, ROADMAP, STATE, pending todos, seeds. A token swap does not change paths; a reworded CLAUDE.md citation must not drop or add a path. Run in a clean checkout per CLAUDE.md before any commit that edits CLAUDE.md.
- `archive-policy.test.sh`: pins the `## Planning Directory Archive Policy` heading, the closed enumeration of `.planning/` entries, and the `.planning/seeds/` two-row rule; the D-16 carve-out edits a different section but re-run it (CONTEXT requires it).
- `seed-demo.test.sh`: asserts the synthetic roster and that README images exist; do not edit `scripts/seed-demo.sql`.
- `identity-scrub.test.sh`: shape patterns for GCP identity over nine deployment-facing files; no name or team data in scope, but those nine files must keep passing if touched.
- `failsafe-binding.test.sh` (and the TEST-08 corpus), `ci-wiring`, `confirm-target`, `csv-cleanup`, `db-import-local`, `deploy-cloudrun-resolution`, `ci-verify-backend-origin`: no content link to names; run as-is.

### Phase Requirements to Test Map
| Success criterion | Behavior | Test type | Automated command | File exists? |
|-------------------|----------|-----------|-------------------|--------------|
| SC1 counts-only, per category/scope | prints table, no needle in output | smoke | `bash local/134-measure.sh \| tee <scratch>/out.txt; python3 -I local/134-measure.py --selfcheck-output <scratch>/out.txt` (exit 0) | Wave 0 (create) |
| SC1 nonzero baseline | GCP labels and TEAM_FULL nonzero as in the tables above; names nonzero per CONTEXT probe | smoke | compare baseline table to this file's figures | Wave 0 |
| SC1 fail-loud | empty, missing, too-short, label-mismatch, comment-line lists exit 2 | negative | run measure against five scratch files in the scratchpad; assert `$? -eq 2` | Wave 0 |
| SC1 untracked | no script/list tracked; `local/` ignored | smoke | `git ls-files local \| wc -l` = 0; `git check-ignore -q local/134-measure.py local/134-expressions.txt` | n/a |
| SC2 HEAD reads 0 (names, team forms) | all name/team rows 0 at HEAD, including this phase's own artifacts | smoke | `python3 -I local/134-measure.py --scope head --summary` (and `--worktree` before committing); identity rows may stay nonzero | Wave 0 |
| SC2 replacements from synthetic set | every replacement token is in `seed-demo.sql` | smoke | `python3 -I local/134-measure.py --validate` | Wave 0 |
| SC2 order preserved | N-chains hold under the comparator | unit | `--validate` order-check section | Wave 0 |
| SC3 frontend | lint, tests, build pass, same test count as before | integration | `cd frontend && npm run lint && npx vitest run --no-file-parallelism && npm run build` | exists |
| SC3 backend | verify passes | integration | `cd backend && mvn -B verify` | exists |
| SC3 scripts | every suite passes | integration | `for t in scripts/__tests__/*.test.sh; do bash "$t" \|\| echo "RED $t"; done` | exists |
| SC3 not weakened | per edited test file: `it(`/`test(` count and `expect(` count unchanged; vitest "Tests N passed" total unchanged vs pre-phase record | diff check | `git grep -c -E '^\s*(it\|test)\(' HEAD~k -- <file>` vs HEAD; record vitest totals before the first edit | Wave 0 (record baseline totals) |
| SC4 ordinary commits | every pre-phase commit keeps its hash | smoke | `git merge-base --is-ancestor 6cb829a5 HEAD && git rev-parse 6cb829a5^{commit}` and `git rev-list 6cb829a5..HEAD` contains only new commits | exists |
| SC4 commit messages | new messages measure 0 | smoke | `bash local/134-value-gate.sh --last-commit` after every commit | Wave 0 |

### Sampling Rate
- **Per task commit:** `bash local/134-value-gate.sh` before commit, `--last-commit` after, plus the touched area's tests.
- **Per wave merge:** frontend triple + the scripts suites; full measure at baseline, after scrub, and at phase end.
- **Phase gate:** full suite green (frontend, `mvn -B verify`, 13 script suites) and the after-table written to `134-MEASUREMENT.md`.

### Wave 0 Gaps
- [ ] `local/134-expressions.txt`, `local/134-labels.tsv`, `local/134-exclusions.tsv` (operator-authored, human-action checkpoint)
- [ ] `local/134-measure.sh|.py`, `local/134-apply.py`, `local/134-value-gate.sh` (create; untracked)
- [ ] Pre-edit record of vitest total test count and per-file `it(`/`expect(` counts for every file the scrub will edit
- [ ] Baseline run committed as `134-MEASUREMENT.md` (labels and counts only) before the first edit

## Security Domain

`security_enforcement` is not set to false (absent means enabled). The phase takes no untrusted external input and installs nothing; a short register fits (calibration rule 4).

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V2/V3/V4 auth, session, access | no | untouched |
| V5 Input validation | partial | expressions validator rejects malformed/short/ambiguous lines (setup error, exit 2) |
| V6 Cryptography | no | none; fingerprints come from the CLI |
| V8 Data protection (minors' data) | yes | counts-only output, values only in `local/`, per-commit gate, self-leak check |
| V14 Configuration | yes | no tracked guard; `local/` gitignored (`.gitignore:31`) |

### Known Threat Patterns (realistic failure modes only)
| Pattern | STRIDE | Mitigation |
|---------|--------|------------|
| A value leaks into a record, plan, summary or commit message | Information disclosure | script never prints needles; output self-check; gate over diff, untracked files and message; amend locally before any push |
| A missed spelling or form survives | Information disclosure | five forms plus catch-all; post-scrub measure across all text blobs; idempotence check |
| Over-broad expression rewrites a coincidental word | Tampering | case-sensitive parts with look-arounds; exclusion list by label+path; global-apply check on excluded hits |
| A test is weakened to go green | Repudiation | same `it`/`expect` counts and vitest totals; edits are token swaps only |
| Agent output exposes a name from a harness read | Information disclosure | run scripts, never `cat` the lists (Pitfall 7) |

## Sources

### Primary (HIGH)
- `git-filter-repo` source `main` (downloaded to the session scratchpad, read lines 2355-2380, 2988-2997, 3247-3248, 3847-3857, 3962-3973, 4180-4192): replace-text/replace-message parsing and application.
- `frontend/node_modules/@tanstack/table-core/build/lib/features/RowSorting.js:40-59` and `sortingFns.js:14-24, 47-49`: auto sorting fn and comparators.
- `~/.claude/gsd-core/bin/lib/verification.cjs:612,623`: fingerprint v4.
- `scripts/seed-demo.sql:12-25`: pool names. `local/129-value-gate.sh` (read in full). `scripts/__tests__/*.test.sh` headers. `.github/workflows/ci-cloudrun.yml` lines 93-117, 145-238.
- Runs this session: `git rev-list/cat-file/count-objects`, prototype engine vs `git log --all -S`, `verification.status` over 42 reports, `git grep` forms, Python bytes-regex probes.

### Secondary (MEDIUM)
- git-filter-repo manual page (WebFetch summary) for `--replace-message`, commit-map, ref-map.

### Tertiary (LOW)
- None used for claims; all LOW items are in the Assumptions Log.

## Metadata

**Confidence breakdown:**
- Standard stack / measurement design: HIGH, prototype validated against `git log -S`
- filter-repo semantics: HIGH for `main`; installed release unchecked (A2)
- Surface counts for names and the concrete map: LOW until the operator's list exists (procedures given)
- Pitfalls: HIGH where measured, MEDIUM where inferred

**Research date:** 2026-11-05
**Valid until:** 2026-12-05 (git-filter-repo and gsd-core drift slowly; counts are pinned to HEAD `6cb829a5`)
