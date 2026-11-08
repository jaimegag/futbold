# Phase 135: History Rewrite & Reference Repoint - Pattern Map

**Mapped:** 2026-11-08
**Files analyzed:** 8 (no product code; labels, counts and paths only, no values)
**Analogs found:** 7 / 8

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `local/135-expressions.txt` (or reuse `134-expressions.txt` plus GCP lines) | config | transform | `local/134-expressions.txt`, built by `local/134-gen.py` (427 lines) | exact |
| `local/135-*.sh` (backup, restore-proof, filter-repo run, repoint) | utility script | batch | `local/134-measure.sh` (6-line wrapper) | role-match |
| `local/135-repoint.py` (commit-map prefix lookup over tracked files) | utility | transform/batch | `local/134-apply.py` (146 lines) | role-match |
| `local/135-value-gate.sh` (or reuse `134-value-gate.sh`) | utility | request-response | `local/134-value-gate.sh` | exact |
| `local/134-measure.py` change (`--expect-zero` per label, so the 3 D-01 labels report nonzero) | utility | batch | itself, `main()` option parsing near line 1233 | exact |
| `135-MEASUREMENT.md` | doc | record | `.planning/phases/134-head-scrub-counts-only-measurement/134-MEASUREMENT.md` | exact |
| `.planning/milestones/seeds/SEED-001-*.md` (move from `.planning/seeds/`, add `resolved:`) | doc, archive | file move | `.planning/milestones/seeds/SEED-002-global-matches-view-rework.md`, commit `6114aefe` | exact |
| `135-0N-PLAN.md` / `SUMMARY.md` | plan | none | `.planning/phases/134-head-scrub-counts-only-measurement/134-06-PLAN.md` and `134-06-SUMMARY.md` | exact |

Tracked-source gate: every tracked analog above was listed by `git ls-files` or sits under `.planning/`.
`local/` is untracked by design (`git ls-files local` prints nothing), so those analogs are
reference-only and never committed.

## Pattern Assignments

### `local/135-*.sh` (wrapper scripts)

**Analog:** `local/134-measure.sh`, all 6 lines. Copy this shape:
```bash
#!/usr/bin/env bash
set -euo pipefail
DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
exec python3 -I "$DIR/134-measure.py" "$@"
```
Header comment states "Untracked by design. Prints labels, counts and paths; never a value." Use
`python3 -I`, and exit 0 clean, 1 hit, 2 setup error (from `134-value-gate.sh`).

### `local/135-repoint.py` (commit-map repoint)

**Analog:** `local/134-apply.py`.
- Imports (lines 11-15): `difflib, importlib.util, os, subprocess, sys`. It loads the 134 engine
  as module `m134` through `importlib.util`.
- Hand-rolled argv loop in `main(argv)` (line 42). Options take a value (`--list-dir`,
  `--verify-replacement-only <rev>`); an unknown `--x` calls `die()`; bare tokens are paths.
- `die(msg)` helper (line 23). `apply_bytes(data, literals, regexes)` (line 28) works on bytes.
- Root handling: `git rev-parse --show-toplevel`, then `os.chdir`.
- Printed paths go through the engine's needle scan, so no value leaks.
- Reuse `--verify-replacement-only <old-rev> <file>` for the proof that a repoint diff changed only
  SHA tokens. Add the matching mode for the repoint: tokens in the old bytes map through
  `.git/filter-repo/commit-map` (old to new) and reproduce the new bytes exactly.
- Keep each citation's length (7 or 8). Leave non-commit SHA-shaped strings alone (digests,
  fingerprints, integrity). Print counts of resolved and unresolved with reasons.

### `local/134-measure.py` (extension)

**Analog:** itself. Option parsing lives at lines 1233-1275 (`--scope`, `--expect-zero`, `--gate`,
`--last-commit`, `--validate`, `--format`, `--jobs`). Extend `--expect-zero` to take labels, so the
GCP zero-check covers 10 labels and the 3 D-01 labels are reported nonzero on purpose. Scan
surfaces already present: `ls-tree` HEAD (408), `rev-list --objects --all` (422), `log --all`
messages (628), tag objects (647). All run against the rewritten repo as-is.

### `135-MEASUREMENT.md`

**Analog:** `134-MEASUREMENT.md`. Section order:
`## Setup` (commit, refs measured, lists, tools, re-run commands), `## Map`, `## Baseline — category x scope`,
`## Baseline — per label x form`, `## Classification`, `## HEAD worklist`, `## Cross-checks`,
`## Identity category`, `## Pre-edit test counts`, `## After`.
For 135, add: backup path and restore-proof ref comparison; the pre and post table (NAME, TEAM and
the 10 GCP labels at 0; the 3 D-01 labels nonzero, with the reason); the HEAD tree comparison; the
image-check table (path, version count, verdict); and the repoint counts and the unresolved SHA list
by count and reason. Open with the 134 header paragraph (labels, counts and paths only). When
pointing at a line, say "the literal value labelled X".

### SEED-001 archive commit

**Analog:** commit `6114aefe` (SEED-002) and `.planning/milestones/seeds/SEED-002-global-matches-view-rework.md`.
- `git mv .planning/seeds/SEED-001-gcp-identity-history-scrub.md .planning/milestones/seeds/`
  (unversioned bucket).
- Frontmatter: flip `status:` to `resolved`, and add a block in the same shape as SEED-002:
```yaml
resolved:
  milestone: v6.2
  at: 2026-11-08
  by: Phase 135 (History Rewrite & Reference Repoint), requirement SEC-05
  note: >-
    ...labels and reason only (10 rewritten, 3 kept per D-01)...
```
- Land the move and the repoint of its citations in one commit (CLAUDE.md close procedure steps 1, 3, 5).
  Extend `ALLOW_ABSENT` in `scripts/__tests__/doc-links.test.sh` first if any live doc cites the old
  path. Use `--files-removed` for the old path. Run steps 4 and 7 afterwards: doc-links in a
  throwaway worktree, and `grep -E '^\| \`.planning/seeds/\`' CLAUDE.md` still shows TWO rows.

### Plan shape

**Analog:** `134-06-PLAN.md` frontmatter: `phase, plan, type: execute, wave, depends_on, files_modified,
autonomous, requirements, estimate {tokens, raw_tokens, tasks, confidence}, must_haves {truths,
prohibitions: [{statement, status, verification}]}`. Every plan carries the prohibitions "MUST NOT
write a value into the record, SUMMARY or commit message" and "MUST NOT push". Set `autonomous: false`
on the plans holding the D-11 checkpoints. Per-commit gate: `bash local/134-value-gate.sh` before and
`--last-commit` after.

## Shared Patterns

- **Value gate:** `local/134-value-gate.sh` (which wraps `134-measure.py --gate`) before and after every commit. Same needles as the measurement, so the two cannot disagree.
- **Counts-only output:** the engine's SELF-LEAK scan guards printed output. Never print `local/seed-001-values.txt`, the map, labels data rows or the expressions.
- **Re-run, not stack (D-13):** a nonzero measurement means restore from the mirror, re-delete the branches and redo from original history. One commit-map only.
- **Scratch:** image exports and raw output go in the session scratchpad. Delete them afterwards.
- **Post-repoint gates:** `cd frontend && npm run lint && npm run test && npm run build`, `mvn -B verify`, all `scripts/__tests__/*.test.sh` including `archive-policy.test.sh`, and `doc-links.test.sh` in a clean worktree.

## No Analog Found

| File or step | Reason |
|---|---|
| `git filter-repo` invocation (`--replace-text`, `--replace-message`, `--blob-callback` or `--commit-callback` for the path-keyed image and CSV blob substitution) | The project has never run filter-repo and it is not installed. Use RESEARCH.md. Re-read `get_replace_text` in the installed source for the binary-blob question (A2, D-10). |
| Mirror backup and restore proof (`git clone --mirror`, then `git for-each-ref` comparison) | No prior backup script. Write a new one in the `134-pre-phase/refs.txt` style, which already captures refs. |

## Metadata

**Analog search scope:** `local/`, `.planning/phases/134-*`, `.planning/milestones/seeds/`, commit `6114aefe`
**Files scanned:** about 12
**Pattern extraction date:** 2026-11-08
