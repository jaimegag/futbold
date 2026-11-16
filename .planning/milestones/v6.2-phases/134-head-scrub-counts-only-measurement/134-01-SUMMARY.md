---
phase: 134-head-scrub-counts-only-measurement
plan: 01
subsystem: privacy-tooling
tags: [python3, git, filter-repo-semantics, counts-only, value-gate, local-untracked]

requires:
  - phase: 129
    provides: local/129-value-gate.sh shape and local/seed-001-values.txt (13 GCP identity labels)
provides:
  - "local/134-measure.py + 134-measure.sh: counts-only engine behind the one command (PRIV-02, D-06/D-07/D-08)"
  - "local/134-apply.py: HEAD scrub with filter-repo apply order and --verify-replacement-only (PRIV-01)"
  - "local/134-value-gate.sh: D-11 per-commit gate over the engine's own needles"
  - "local/134-pre-phase/{head,revs,refs}.txt: SC4 baseline for Plan 06"
affects: [134-02, 134-03, 134-04, 134-05, 134-06, 135]

actuals:
  tokens: 10508
  tasks: 2
  commits: 0
plan_head_before: 221bc33f6003e4541b01bdedf4531863c9b703a0
plan_head_after: 221bc33f6003e4541b01bdedf4531863c9b703a0

tech-stack:
  added: []
  patterns:
    - "One Python re bytes engine reads the one filter-repo-syntax list; measure, apply and gate cannot disagree"
    - "Buffer stdout, scan with every needle before printing; a hit prints only SELF-LEAK and exits 2"

key-files:
  created:
    - local/134-measure.py
    - local/134-measure.sh
    - local/134-apply.py
    - local/134-value-gate.sh
    - local/134-pre-phase/head.txt
    - local/134-pre-phase/revs.txt
    - local/134-pre-phase/refs.txt
  modified: []

key-decisions:
  - "The gate counts every needle and value per file against the HEAD version instead of grepping added lines, so a token swap on a line that also holds an unchanged GCP value cannot trip it"
  - "--last-commit checks only the HEAD commit (message plus the files it changed against its parent); the pending-diff scan is the default mode"
  - "PATH records and the worklist list text files only; NUL-binary HEAD hits are counted in head_binary_files because filter-repo skips such blobs too"
  - "A path whose own name holds a needle is printed as a withheld marker by the gate, never echoed"

patterns-established:
  - "Commits adding/removing = per-path old/new blob match counts with rename detection ON (equals git log --all -S)"
  - "Fixture applies run only in throwaway worktrees under the scratchpad, removed by the verify"

requirements-completed: [PRIV-02, PRIV-01]

coverage:
  - id: D1
    description: "Counts-only measurement engine with every D-06 scope and both D-07 units, deterministic output, D-08 refusals and SELF-LEAK suppression"
    requirement: PRIV-02
    verification:
      - kind: other
        ref: "Task 2 automated verify 1 and 2 (HISTORY-GCP-OK, OUTPUT-OK)"
        status: pass
    human_judgment: false
  - id: D2
    description: "filter-repo-identical HEAD apply with replacement-only proof, and the D-11 gate, proven end to end on a synthetic fixture"
    requirement: PRIV-01
    verification:
      - kind: other
        ref: "Task 1 automated verify 1 and 2 (T1-SETUP-OK, TRACER-OK)"
        status: pass
    human_judgment: false
  - id: D3
    description: "SC4 pre-phase snapshot (head, rev-list --all, for-each-ref) under local/134-pre-phase/"
    requirement: PRIV-02
    verification:
      - kind: other
        ref: "Task 2 automated verify 1 (snapshot files non-empty and gitignored)"
        status: pass
    human_judgment: false
---

# Phase 134 Plan 01: Counts-only measurement, apply and value gate Summary

**One Python `re` bytes engine in untracked `local/` that counts name, team and GCP-identity needles across HEAD, every blob of every ref, every commit message and the D-06 extra scopes (agreeing with the Phase 129 baseline in the `git log --all -S` unit on all 13 rows), plus a filter-repo-identical apply script and a D-11 value gate, all proven on synthetic fixtures with no value ever printed.**

Duration: one session. Tasks: 2 of 2. Files: 7 untracked under `local/` (none tracked).

## Accomplishments

- `local/134-measure.py` (993 lines) and `local/134-measure.sh` (6 lines): parse the expressions list the way git-filter-repo's `get_replace_text` does, validate it, and report. Every D-06 scope is an explicit row even at 0: HEAD files (text and NUL-binary separate), distinct blobs reachable from every ref (text and binary separate), commits adding or removing a match (rename detection on), commit messages, annotated-tag messages, ref names, paths ever committed, stash and notes refs. Output is a category x scope table, a label x form table (FULL_* shapes also folded into one FULL row) and the HEAD path worklist; `--summary`, `--format tsv`, `--scope head|worktree|all`, `--where`, `--expect-zero` and `--test-counts` are in. Two runs at one HEAD are byte-identical.
- `local/134-apply.py` (146 lines): literals first, then regexes, each in file order; skips NUL-in-first-8192-bytes files, symlinks and submodules; writes only changed files; never stages. `--verify-replacement-only REV PATH...` names working-file line numbers of each differing block, never their text.
- `local/134-value-gate.sh` (7 lines, runs the engine's `--gate`): default mode checks every tracked file's index and working version against its HEAD version, plus untracked non-ignored files and new paths; `--last-commit` checks the HEAD message and the files that commit changed; `--values-only` runs the GCP checks alone.
- SC4 snapshot taken before any fixture work (see below).

## Verification (token lines)

| Verify | Token | Result |
|---|---|---|
| Task 1 setup (tools exist, gitignored, `git ls-files local` empty, missing list exits 2) | `T1-SETUP-OK` | printed |
| Task 1 tracer (measure, apply in a throwaway worktree, re-measure at 0, gate trips on a planted untracked file and on a needle-bearing message, clears after amend, main status unchanged) | `TRACER-OK` | printed; `git worktree list` shows only the main checkout |
| Task 2 history and GCP parity | `HISTORY-GCP-OK` | printed; all 13 GCP rows (HEAD files, blobs, `-S` commits, messages, tag messages) equal the RESEARCH Pattern 1 table on the first run, no table correction needed |
| Task 2 output, refusals, determinism, self-leak | `OUTPUT-OK` | printed |

Extra spot checks (not part of the plan's verifies, counts only): no `==>`, uncompilable regex, empty-matching regex, `glob:` line, sidecar row-count mismatch, missing sidecar and unknown label each exit 2 with a line-number-only message; a values file with fewer than 2 values or one under 6 characters exits 2; a literal-then-regex fixture applies the literal first; `--verify-replacement-only` reports `ok`, and `lines=3` after a hand edit on line 3; two full runs are byte-identical.

## SC4 pre-phase snapshot (local/134-pre-phase/, untracked, gitignored)

Taken at the start of this plan, before any fixture commit, with HEAD `221bc33f6003e4541b01bdedf4531863c9b703a0`. Three more doc commits sit between the plan's 3,676-commit figure and now, so the counts differ from the planning-time facts.

| File | Lines | sha256 |
|---|---:|---|
| head.txt | 1 | `3052a3aefb5d013be27117f0e2b07dbca42a7dc97234a52466937036ff4fec70` |
| revs.txt | 3679 | `a76029396cb3b5c5f7c0ccb23d7299c113d2e7f9656752de6aafae58963a67b3` |
| refs.txt | 67 | `76b22c63728295d8cb1da07eb7f181125fb105db264eac7b034a50615d5a6d8a` |

## Timings

- Full run (3 fixture expressions plus the 13 GCP values, all scopes): about 0.9 s wall.
- Full run on a synthetic 84-line regex list (12 pool players x 7 shapes, lookbehind-led): about 33 s wall, 8 forked workers. The real list will be of the same order.
- `--scope head`: under 1 s.

## Task Commits

None. This plan commits nothing to the repo except this SUMMARY and the STATE and ROADMAP updates; every tool lives under gitignored `local/` and `git ls-files local` prints nothing. `actuals.commits` is 0 because it is measured over the tooling (all untracked); the SUMMARY commit itself is the only commit this plan makes.

## Decisions Made

- The engine's `--last-commit` mode checks the commit only, not the pending working-tree diff. The default mode checks the pending diff and untracked files. The plan's D-11 procedure runs them at different moments, and a pre-existing dirty `.planning/STATE.md` must not turn a post-commit check red.
- Binary HEAD hits stay out of the PATH worklist. They are counted in the `head_binary_files` row and the `blobs_binary` column, matching filter-repo skipping such blobs.
- The gate does not delegate to `129-value-gate.sh`. The engine counts the same 13 values per file against HEAD, so one command covers both lists (the plan's own action text asks for this).
- Java assertion rule for `--test-counts`: `assert[A-Z][A-Za-z]*(` is counted once. `assertThat(` already matches it, so adding it again would double count; the plan text read "plus", the intent is one fixed rule per file type that Plans 03-06 compare byte for byte.
- `--test-counts` needs no lists, so it runs before Plan 03 writes them.

## Deviations from Plan

None - plan executed exactly as written. Two ordering notes, neither a deviation: the SC4 snapshot (Task 2 step 1) was taken before Task 1 so it precedes even the unreachable fixture commits the Task 1 tracer makes in its throwaway worktree (they are not reachable from any ref and do not appear in `rev-list --all`); and the plan's "3,676 commits / 7,034 blobs" planning-time figures differ by the three doc commits made since.

## Issues Encountered

None.

## Known Stubs

None.

## Threat Flags

None. The tooling reads only the repo and `local/`, takes no external input and adds no network surface. T-134-01 (output leak) is mitigated by the SELF-LEAK scan and proven by the path-fragment fixture; T-134-02 by the gitignore plus `git ls-files local` = 0 checks in each verify; T-134-03 by the 13-row `-S` parity; T-134-04 by the worktree-only fixture applies and the unchanged `git status --porcelain`.

## Next Phase Readiness

Ready for Plan 02 (generator and the D-02 classification modes build on this engine's interface: `--broad`, `--classify`, `--write-exclusions`, `--validate`). Assumption A2 still stands: Phase 135 re-reads `get_replace_text` in the installed git-filter-repo release before feeding it the list.

## Self-Check: PASSED

- All seven `local/` artifacts exist, are gitignored, and `git ls-files local` is empty.
- Verify tokens `T1-SETUP-OK`, `TRACER-OK`, `HISTORY-GCP-OK`, `OUTPUT-OK` were printed.
- `bash local/129-value-gate.sh` exited 0 before this commit.
