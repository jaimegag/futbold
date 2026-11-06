# Phase 134: HEAD Scrub & Counts-Only Measurement - Pattern Map

**Mapped:** 2026-11-05
**Files analyzed:** 11 (7 untracked under `local/`, 4 tracked: record, todo, CLAUDE.md, scrub targets)
**Analogs found:** 9 / 11 (two partial: engine and apply script have no codebase analog)

Standing rule honored: no real player, team or GCP value appears here. Real players are P01..P12, team forms are TEAM_FULL / TEAM_W12 / TEAM_ABBR / TEAM_SLUG. Analogs that carry real data (PlayerTable.test.tsx, LeagueStandingsTable.test.tsx, CLAUDE.md branding-drift bullet, archived 108/93/75 docs) are cited by path only, never excerpted.

Tracked-source gate: `local/129-value-gate.sh` and `local/seed-001-values.txt` are deliberately UNTRACKED (`git ls-files` confirms); they are structure analogs for untracked outputs only. Every tracked analog below was checked as tracked.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `local/134-value-gate.sh` (untracked) | utility (guard script) | batch / request-response (exit codes) | `local/129-value-gate.sh` | exact (extend) |
| `local/134-measure.sh` (untracked wrapper) | utility | batch | `local/129-value-gate.sh` (header, set -euo, ROOT, exit 2 setup errors) | role-match |
| `local/134-measure.py` (untracked engine) | utility | batch / streaming (cat-file) | none in repo; RESEARCH Code Example 1 | no analog |
| `local/134-apply.py` (untracked) | utility | transform | none in repo; RESEARCH Code Example 2 (filter-repo `_tweak_blob`) | no analog |
| `local/134-expressions.txt`, `134-labels.tsv`, `134-exclusions.tsv` (untracked, operator-authored) | config | file-I/O | `local/seed-001-values.txt` (LABEL=value, sidecar idea) + filter-repo syntax | partial |
| `.planning/phases/134-.../134-MEASUREMENT.md` | doc (counts-only record) | transform (script output to tables) | `.planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md` | exact |
| `.planning/todos/pending/2026-11-XX-fix-stale-archived-verification-reports.md` (D-19) | todo | CRUD (doc) | `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md` | exact |
| `CLAUDE.md` (carve-out + v4 note + branding reword) | config/doc | edit | CLAUDE.md § "Verification fingerprints" lines 520-558 | exact (self) |
| `frontend/src/features/roster/PlayerTable.test.tsx` and other live tests | test | token swap | itself (structure only) | n/a |
| `.planning/milestones/**` archived docs | doc | token swap via `134-apply.py` | n/a | n/a |
| `scripts/__tests__/archive-policy.test.sh`, `doc-links.test.sh` | test (re-run only, not edited) | gate | self | n/a |

## Pattern Assignments

### `local/134-value-gate.sh` (utility, exit-code gate)

**Analog:** `local/129-value-gate.sh` (62 lines, untracked, read in full).

**Header and setup-error pattern** (lines 1-13):
```bash
#!/usr/bin/env bash
# ... Exit 0 clean, 1 hit (paths only, never values), 2 setup error. Untracked by design (local/).
set -euo pipefail
ROOT=$(git rev-parse --show-toplevel)
cd "$ROOT"
VALUES="${1:-$ROOT/local/seed-001-values.txt}"
if [ ! -f "$VALUES" ]; then
  echo "VALUE-GATE: values file missing" >&2
  exit 2
fi
```

**Minimum-count and minimum-length refusal** (lines 21-31): fewer than 2 values exits 2; any value under 6 chars exits 2. For 134 the 6-char floor must NOT be reused for abbreviations (RESEARCH Pitfall 4): literals under 4 chars are a setup error, word-bounded `regex:` lines are allowed, empty-match regexes rejected.

**Tracked diff scan** (lines 36-44): per file `git diff -U0 HEAD -- "$f" | grep -E '^\+' | grep -vE '^\+\+\+ ' | grep -qiFf "$NEEDLES"`, files from `git diff --name-only HEAD --`.

**Untracked scan** (lines 46-55): `git ls-files --others --exclude-standard`, whole file content.

**Result output** (lines 57-62): `VALUE-GATE: clean (N values checked)` exit 0; `VALUE-GATE: $HITS file(s) add a real value:$OFFENDERS` to stderr, exit 1; paths only.

**What 134 changes (RESEARCH Pattern 4):** `-Ff` fixed-string matching cannot do regex lines, so the new gate = (1) invoke `bash local/129-value-gate.sh` unchanged for the 13 GCP values, and (2) call `python3 -I local/134-measure.py --gate [--last-commit | --msg-file F]` using the SAME compiled needles as the measure. Adds scans of added file paths (`git diff --name-only HEAD`) and the commit message; applies the D-02 exclusion list (label + path). Bash 3.2 only: no `declare -A`, no `${var,,}`, no `timeout`.

---

### `local/134-measure.sh` + `134-measure.py` (counts-only measurement)

**Wrapper analog:** `local/129-value-gate.sh` for `set -euo pipefail`, ROOT discovery, stderr diagnostics, exit 2 for setup errors. Wrapper runs `python3 -I local/134-measure.py "$@"`.

**Engine: no codebase analog.** Use RESEARCH Code Example 1 (lines 495-522) and Pattern 1 command table (lines 281-298). Key excerpts the planner should hand to the executor (structure, no values):
```python
line = line.rstrip(b'\r\n')                      # exactly filter-repo's rstrip
if line.startswith(b'#') or line != line.rstrip() or b'==>' not in line:
    raise SystemExit(2)                          # setup error, never "0"
left, repl = line.rsplit(b'==>', 1)              # filter-repo parses on the LAST '==>'
```
Fail-loud rules (D-08): empty, missing, too-short list exit 2; a label-row count differing from the expression-row count and a missing `==>` exit 2 as parse errors. Output: category x scope table, per-label x form table, HEAD paths per category, `--summary` mode, `--scope head`, `--where PATH` printing `LABEL:line` only, `--worktree` for pre-commit, and a built-in SELF-LEAK scan of its own stdout (no separate `--selfcheck-output` mode; cut 2026-11-06). Rename detection ON for the commits-adding/removing unit (matches `git log --all -S`; `--no-renames` over-counts).

---

### `local/134-apply.py` (transform, HEAD scrub)

**No codebase analog.** Mirror filter-repo (RESEARCH Code Example 2, lines 524-535): all literals first in file order, then all regexes in file order; skip blobs with NUL in first 8192 bytes; applied globally over `git ls-files -z` with NO per-path exclusions (D-02 / Pattern 5). `--verify-replacement-only <old-rev> <path>` is the D-16 mechanical proof. Boundary idiom: letter-only look-arounds `(?<![A-Za-z])X(?![A-Za-z])`, not `\b` (RESEARCH line 361). Precedence: full names, initial forms, part names, team full, then W12/abbr/slug (lines 358-361). TEAM_ABBR is case-sensitive, word-bounded (D-18).

---

### `local/134-expressions.txt` / `134-labels.tsv` / `134-exclusions.tsv` (operator-authored config)

**Analog:** `local/seed-001-values.txt` format (one `LABEL=value` per line, `#` comments) and the 129 record's label scheme. DIFFERENCE: filter-repo has no comment syntax, so the expressions file holds only `regex:...==>...` / `literal:...==>...` lines (no blank, no `#`), and labels go in `134-labels.tsv` (row N = expression line N, `LABEL<TAB>FORM`). `134-exclusions.tsv` is `LABEL<TAB>PATH`. Never printed; agents never `cat` these (Pitfall 7). The executor needs a `checkpoint:human-action` for the operator to author them. Synthetic names come from `scripts/seed-demo.sql:12-25` (ids 1-13, 13 inactive).

---

### `134-MEASUREMENT.md` (counts-only record)

**Analog:** `.planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md`.

**Preamble pattern** (lines 3-19): states the question, "Labels only, never values (D-08)" with the reason (one more place a value lives that only a history rewrite could undo), then `Measured at commit: <40-hex>`, `Measured on: <date>`, `History scope: git log --all -- <ref counts>`.

**Re-run block pattern** (lines 58-70): a fenced command block that reads `local/` files and prints label, HEAD file count, history commit count, tab-separated, never the value. For 134, replace that loop with `bash local/134-measure.sh` and paste its table output only.

Required content (D-08, D-10): before and after category x scope tables (HEAD, blobs of all refs, commit messages, plus extra scopes: paths, ref names, tag messages, stash/notes), per-label counts P01..P12 by form, TEAM_* labels, the 13 GCP labels. The after-table must show the GCP/identity rows UNCHANGED (SEC-05 is Phase 135) with a sentence saying so (RESEARCH line 318). The 13 GCP baseline numbers already exist in RESEARCH lines 300-316 and may be reused as the cross-check. Run `bash local/134-value-gate.sh` before committing it.

---

### D-19 pending todo (stale archived verification reports)

**Analog:** `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md`.

**Frontmatter pattern** (lines 1-6):
```yaml
---
created: 2026-11-05T00:00:00.000Z
title: <title>
area: ops
resolves_phase: null  # <reason / operator call>
---
```
Body sections used: `## Ask`, `## Shape of the work` (numbered), `## Depends on`. Content for D-19: phases 97, 100, 112, 124 by number and path only, all 42 fingerprinted archived reports found `stale` at `6cf2b7fc`, route is re-verify via `execute-phase`. Set `resolves_phase` to a later phase or `null` with a comment; do not tag 134. Keep the `.planning/todos/pending/` filename style `YYYY-MM-DD-slug.md`. `doc-links.test.sh` scans pending todos, so any cited path must resolve.

---

### `CLAUDE.md` § "Verification fingerprints" (carve-out, D-16 / D-19)

**Analog:** the section itself, lines 520-558. Insertion point: after the paragraph at lines 554-558 ("If a report is already stale, first run `git diff --quiet <verification-commit> HEAD -- <file>` ... Never hand-write a digest."), as a new paragraph in the same bold-lead style as line 535 ("**Upstream fixed the cause ...**").

Edits:
1. Add carve-out paragraph: an archived report may be re-fingerprinted when `git diff <verification-commit> HEAD` over its covered files shows every changed line is (a) an expressions-file replacement from the v6.2 scrub or (b) a Phase 135 filter-repo commit-map SHA repoint, proven by re-applying to old bytes (`local/134-apply.py --verify-replacement-only`), then `gsd_run query verification.fingerprint <phaseDir> <files...>` plus a `covered_files_note:` citing the phase. Otherwise re-verify. Do not mention real values.
2. Line 536 correction: text says new fingerprints are `v3:sha256:...`; installed gsd-core 1.20.0 stamps `v4:` (CRLF-normalized, `verification.cjs:612,623`).
3. Branding-drift bullet in § UI Components (RESEARCH says around line 741): reword the second mention to "the real team name" (D-15). Do not excerpt it; it carries real data.
Afterwards run `bash scripts/__tests__/archive-policy.test.sh` and, in a clean worktree, `bash scripts/__tests__/doc-links.test.sh`. The carve-out must not add or drop a repo-relative path citation.

---

### Live-test scrub targets (`PlayerTable.test.tsx`, `LeagueStandingsTable.test.tsx`)

No analog needed; structure facts only (cite path:line, do not quote). `PlayerTable.test.tsx`: ROST-11 describe at lines 474-596 holds the name-sort assertions (N14 < N16 < N17 active; N15 < N18 inactive, fixture labels from RESEARCH); 8 button-label strings embed names (`Edit/Deactivate/Get Link/Delete/Reactivate <name>`), so visible text and aria-label assertions must change in lockstep. `LeagueStandingsTable.test.tsx` carries TEAM_W12 only; the component reads `VITE_TEAM_NAME` for the our-team row (`LeagueStandingsTable.tsx:40,135`), so the swap is behavior-neutral. Not-weakened check: per-file `it(`/`test(` and `expect(` counts and vitest total unchanged (record before first edit). Name column sort uses TanStack auto picker (`basic` for <11 rows, `text` for 11+); synthetic first names are all Title Case, first-name-major order decides.

## Shared Patterns

### Counts-only, never-print-a-value
**Source:** `local/129-value-gate.sh` lines 57-62 and the 129 ASSESSMENT preamble (lines 8-11).
**Apply to:** measure, gate, apply, MEASUREMENT.md, SUMMARY, REVIEW. Output is labels, counts and paths; engine self-scans its own stdout.

### Exit-code contract
**Source:** `local/129-value-gate.sh` header. 0 clean, 1 hit (paths only), 2 setup error (missing, empty, too-short, malformed list). Never report 0 on a broken list.

### Per-commit D-11 procedure
Before `git commit`: `bash local/134-value-gate.sh`. After: `bash local/134-value-gate.sh --last-commit`; amend locally on a hit. Local procedure, not a tracked guard (calibration rules 1, 5). Commits via the normal flow; `--files-removed` for any deleted or moved paths.

### Gate list for every scrub commit
`cd frontend && npm run lint && npx vitest run --no-file-parallelism && npm run build`; `cd backend && mvn -B verify` (Docker up); every `scripts/__tests__/*.test.sh` (13 suites). Check `docker info` directly before trusting a SKIPPED banner.

### Scratch location
Scratch output only under the session scratchpad, never repo root; `local/` for untracked tools.

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `local/134-measure.py` | utility | batch/streaming | No git-object-DB scanner exists in repo; use RESEARCH Code Example 1 (validated against `git log --all -S`) |
| `local/134-apply.py` | utility | transform | No replace-text tool exists; mirror filter-repo semantics per RESEARCH Code Example 2 |
| `134-labels.tsv`, `134-exclusions.tsv` | config | file-I/O | New sidecar formats; only `seed-001-values.txt` is a loose analog |

## Metadata

**Analog search scope:** `local/`, `.planning/todos/pending/`, `.planning/milestones/v6.1-phases/129-*`, `CLAUDE.md` § Verification fingerprints, `scripts/__tests__/`
**Files scanned:** about 12 (value gate, assessment, todo, CLAUDE.md sections, test-suite list)
**Pattern extraction date:** 2026-11-05
