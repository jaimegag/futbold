# Phase 136: Publish, Cleanup & Done Docs - Pattern Map

**Mapped:** 2026-11-10
**Files analyzed:** 9 (ops steps and docs; almost no source code)
**Analogs found:** 8 / 9

No real names, team names or GCP values appear here: labels, counts and paths only.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| Push step (ops, no file): `git push --dry-run` then real push | ops-step | batch | `135-02-PLAN.md` checkpoint and `<verify>` shape | role-match |
| Deploy step (ops): `gh workflow run` on `ci-cloudrun.yml` | ops-step | request-response | `.github/workflows/ci-cloudrun.yml` (`on: workflow_dispatch: {}`, line 4) | exact |
| `local/136-probe.sh` or `.py` (untracked) | utility | batch | `local/134-measure.sh` (thin wrapper, labels-only output) | role-match |
| `local/136-commit-map` (copy of `.git/filter-repo/commit-map`, untracked) | config | file-I/O | `local/135/` raw-baseline convention | role-match |
| All-objects scope in `local/134-measure.py` (untracked, modified) | utility | transform | `measure(model, scope, jobs)` at 134-measure.py:490, scopes head/worktree/all | exact |
| `.planning/phases/136-.../136-MEASUREMENT.md` (and probe record) | doc | transform | `135-MEASUREMENT.md` | exact |
| `CLAUDE.md` new section "Git history: rewritten in v6.2" | doc | n/a | existing prose sections in `CLAUDE.md` (for example "Database", "Deployment - Frontend Port") | role-match |
| `.planning/milestones/v6.1-phases/129-.../129-SEED-001-ASSESSMENT.md` (append Outcome) | doc | n/a | the file's own trailing "No history rewrite (SEC-04)" section | exact |
| Todo moves and edits (`2026-11-03-scrub-...`, `2026-11-05-make-repo-public-...`) | doc | n/a | todo frontmatter plus `## Depends on`; `completed/` convention | exact |
| Done-docs commit | commit | n/a | `docs(135-02): record backup and history rewrite`; value gate `--last-commit` | exact |

## Pattern Assignments

### Push step and checkpoint (ops-step)

**Analog:** `/Users/jaime/workspace/futbold/.planning/phases/135-history-rewrite-reference-repoint/135-02-PLAN.md`. The Task 1 `<verify>` block is at lines 162-167. It is a single `&&` chain that ends in a sentinel echo (`T1-BACKUP-OK`), with a `<fails_when>` line spelling out each failure.

Copy this shape for each Phase 136 gate. Each gate gets one sentinel: `T-PUSH-OK`, `T-REFS-OK`, `T-DEPLOY-OK`, `T-CLEAN-OK`, `T-MEASURE-OK`, `T-DOCS-OK`.

```
cd /Users/jaime/workspace/futbold && L=local/135 && ... && test "$(... | awk 'END {print NR}')" = 43 ... && echo T1-STATE-OK
```

Concrete Phase 136 checks:

- **Origin URL:** read it from `local/135/origin-url.txt` (exists). Never echo it into a tracked file. The Phase 135 verify already asserts `! grep -qF "$U" "$M"`; reuse that.
- **Dry-run capture:** write it to the session scratchpad, not the repo. The approval screen is `git push --dry-run --force --atomic origin main 'refs/tags/*:refs/tags/*'`. Expect 1 branch, 35 tags overwritten and 8 new.
- **Post-push ref check:** the remote must show 1 branch and 43 tags, all at rewritten commits.
  ```
  test "$(git ls-remote origin | awk '$2 ~ /^refs\/heads\//' | wc -l | tr -d ' ')" = 1
  test "$(git ls-remote --tags origin | grep -vc '\^{}')" = 43
  ```
  Also compare each remote tag target (the `^{}` peeled lines) against local `git for-each-ref refs/tags`. Pattern to copy: the `ref-targets.txt` plus `awk` set comparison in 135-02-PLAN.md line 262.
- **Operator checkpoints:** push (D-04), `/roster` (D-05), backup deletion (D-06). Copy the 135-02 checkpoint wording. The user memory `feedback-checkpoint-scope-when-work-continues` requires each checkpoint to say which step it blocks.
- **Dispatch after push only:** `gh workflow run` on the Cloud Run CI/CD workflow. Then `gh run watch` and check that `test-backend`, `test-frontend`, `test-scripts`, `security-scan` and `deploy` are all green: `gh run view <id> --json jobs`. The workflow has only `workflow_dispatch: {}` at `.github/workflows/ci-cloudrun.yml:3-4`, so it never runs on push. The dispatch is the only deploy gate.

### Probe script (`local/136-probe.*`, untracked) (utility, batch)

**Analog:** `/Users/jaime/workspace/futbold/local/134-measure.sh` (thin wrapper) with its engine `134-measure.py`. The wrapper is 7 lines:

```bash
set -euo pipefail
DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
exec python3 -I "$DIR/134-measure.py" "$@"
```

Conventions to copy: `python3 -I`, a header comment "Untracked by design. Prints labels, counts, paths; never a value", and exit codes 0 clean, 1 hit, 2 setup error (from `134-value-gate.sh`).

Probe design (from D-02):

- **Sample sources:** old SHAs from `local/136-commit-map`, column 1 of the old-to-new pairs. The first row is the header; the 135-02 verify uses `awk 'NR>1'`. The sample is the old targets of the 35 remote tags, the old `main` tip (`local/135/pre-head.txt`), the 19 name-changing commits (look in `local/135/repoint-commits.txt` and `d16-eligible.txt` first, but check which of them is the 19-commit list), and about 50 random others with a fixed seed.
- **Request:** `gh api repos/<repo>/commits/<sha> --silent`. Classify the HTTP status as 200, 404/422 or error.
- **Output:** counts only (n200, n404_422, nerr) plus the sample-category sizes. It must never print a SHA together with content. Have it run the same SELF-LEAK scan the `local/134-*` tools run over their own output, and write raw per-SHA results only under the scratchpad or `local/136/`.
- **Repo slug:** derive it from the origin URL at run time. Do not write it into tracked files.

### All-objects measurement (`local/134-measure.py`, untracked, modified)

**Analog:** `/Users/jaime/workspace/futbold/local/134-measure.py`. `measure(model, scope, jobs)` is at line 490 and the scope validation at line 1239 (`('head','worktree','all')`). `--scope all` walks reachable refs only (`r.history = scope == 'all'`, line 559).

Add a fourth scope, `objects`, driven by `git cat-file --batch-all-objects --batch-check`, so unreachable objects are included. Keep the same category and scope tallies (lines 615-625) and the same TSV formats (`META scope ...`, line 681, and the `SCOPE\t...` rows, line 688). Expect-zero is per label: all categories 0 for the ten rewritten GCP labels and the real-name and team-form lists; the 3 kept labels (`SQL_INSTANCE`, `WIF_POOL`, `WIF_PROVIDER`) stay nonzero by design.

Re-run commands to copy verbatim from `135-MEASUREMENT.md` "Setup":

```
python3 -I local/134-measure.py --summary --format tsv --list-dir local/135-measure-cfg --values local/135-values-ten.txt
# kept labels: --values local/135-values-kept.txt without --summary
```

Add `--scope objects`. The exact new flag and engine change are the planner's choice, since the engine is untracked and not reviewable. Stage the change with a before and after counts check on the same repo.

### Measurement record (`136-MEASUREMENT.md`) (doc)

**Analog:** `/Users/jaime/workspace/futbold/.planning/phases/135-history-rewrite-reference-repoint/135-MEASUREMENT.md`.

- **Header paragraph:** "holds labels, counts, paths and synthetic strings only... SELF-LEAK scan". Reuse it.
- **Sections:** `## Setup` (commit, refs measured, list sizes, re-run commands), then category-by-scope tables with the column set `head_files | head_binary_files | blobs | blobs_binary | commits | messages | tag_messages | ref_names | paths | stash_notes`. Add an `objects` row or a column for the all-objects pass.
- **Probe section:** "OPS-28 probe: counts only" with the n200, n404_422 and nerr counts, the sample size, and the sentence the operator asked for. The probe only measures, and any purge acts on the whole repo, so "sample" does not mean partial purge. State "purge pending" and point to the make-public todo.
- **Commit gate:** copy the T3-RECORD-OK check from 135-02-PLAN.md line 266. It runs `bash local/134-measure.sh --scope head --where "$M"` (must print nothing), then `bash local/134-value-gate.sh --last-commit`, then `test -z "$(git ls-files -- local)"`, then `! grep -qF "$U" "$M"`.

### Backup deletion and local cleanup (ops)

Order and commands (D-06 to D-08). Copy these sequencing rules from 135-02:

1. Copy `.git/filter-repo/commit-map` to `local/136-commit-map`, check the row count, then `rm -rf .git/filter-repo`. The 135-02 verify reads `awk 'NR>1 {n++}'` to count rows; the kept copy's count must equal the pre-run reachable count, `local/135/pre-reachable.txt`.
2. Delete the backup (`/Users/jaime/futbold-pre-135.git`, from `local/135/backup-path.txt`) only after T-REFS-OK, T-DEPLOY-OK and the operator's `/roster` confirmation.
3. `git reflog expire --expire=now --all && git gc --prune=now`.
4. Assert `git for-each-ref refs/heads --format='%(refname)'` equals `refs/heads/main`. This is the same assertion style as T1-STATE-OK.
5. Run `git fsck --no-progress` and the all-objects measurement.
6. Confirm no worktree: `git worktree list | wc -l` equals 1.

### CLAUDE.md section (doc)

**Analog:** the plain bullet and bold-lead prose of CLAUDE.md's "Database" and "API Conventions" sections. Place the new section before "## Design Findings" (line 808), or next to "Deployment". Do not use a table, because the planning-table schema rules only cover the four named tables.

Content checklist from D-10, about 10 to 15 lines:

- What was rewritten, by label.
- Pre-rewrite SHAs no longer resolve.
- The force-push is the one-time exception. Two existing lines carry the "pushes stay manual / only push main + tags" policy, both of which need a short cross-reference: line 302 ("Deliberately exclude `git push`... matches the 'only push main + tags' policy") and the memory note `feedback-git-push-policy.md` (user memory, updated after the push).
- GitHub purge pending, with the probe counts and the make-public precondition.
- How to re-run the `local/` measurement. The exact command is above; note `local/` is untracked.

CLAUDE.md edits trigger the doc-links gate: `bash scripts/__tests__/doc-links.test.sh` in a throwaway worktree. Copy the CLAUDE.md "Archive Policy" step 4 recipe. Remember the 135-05 lesson that an emptied directory left in a worktree can fake a green or red. Because the todo `git mv` goes to `.planning/todos/completed/`, which stays live, check whether any live doc cites the old `pending/` path (`grep -rn "2026-11-03-scrub" --include=*.md . | grep -v '.planning/milestones'`) and repoint it in the same commit.

### SEED-001 assessment Outcome (doc)

**Analog:** `/Users/jaime/workspace/futbold/.planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md`. It ends with `## No history rewrite (SEC-04)`, a short prose paragraph, a table and a fenced bash block. Append a new `## Outcome (v6.2, Phases 134-136)` section (dated) after it and leave the original text untouched. Reference the CLAUDE.md section by name, and the OPS-28 status as "purge pending". This file lives under `.planning/milestones/`, which doc-links excludes by design.

### Todo edits (doc)

**Analogs:**

- `/Users/jaime/workspace/futbold/.planning/todos/pending/2026-11-05-make-repo-public-with-license.md`. Add a `## Preconditions (OPS-28)` section (or extend `## Depends on`, the last section) with the two preconditions from D-03: Support has confirmed the purge, and a full sweep of every old SHA in `local/136-commit-map` reads 0 fetchable. Keep the existing frontmatter and `resolves_phase: null`.
- `/Users/jaime/workspace/futbold/.planning/todos/pending/2026-11-03-scrub-minors-names-from-head-and-history.md`. Frontmatter is `created / title / area / resolves_phase: 136`. Append a short `## Done` note (counts only), then `git mv` to `.planning/todos/completed/`. Commit with `--files-removed` for the old path (CLAUDE.md "`gsd commit --files` drops deletions"), then confirm with `git show --stat HEAD`.

## Shared Patterns

### Value gate on every tracked commit
**Source:** `/Users/jaime/workspace/futbold/local/134-value-gate.sh` (`--last-commit`; exit 0 clean, 1 hit, 2 setup error).
**Apply to:** every Phase 136 commit (record, done-docs) and before the final push. Pair it with `bash local/134-measure.sh --scope head --where <file>`, which must print nothing.

### Counts-only records
**Source:** `135-MEASUREMENT.md` header and `local/135/*` raw files.
**Apply to:** the probe record, MEASUREMENT, CLAUDE.md, the SEED Outcome and the todos. Values and the origin URL live only in untracked `local/`. Write scratch (dry-run output, probe raw results) into the session scratchpad, per CLAUDE.md "Temp / scratch files".

### Verify-command sentinel chain
**Source:** `135-02-PLAN.md` lines 162-167 and 261-267 (`<automated>` plus `<fails_when>` plus `<acceptance_criteria>`).
**Apply to:** every plan task. Add `test -z "$(git ls-files -- local)"` where a tracked record is committed.

### Failure register (calibration rule 4)
Keep it short. There is no untrusted input. The realistic failures are a push that misses a tag, a red deploy, a backup deleted too early, an unreachable object surviving gc, and a value leaking into the done-docs or the probe record. Each maps to a sentinel above.

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `local/136-probe.*` (HTTP probe of GitHub by SHA) | utility | request-response | No existing GitHub API probe in the repo or `local/`. Use the wrapper and self-leak conventions of the `local/134-*` tools, and `gh api` directly. |

No frontend or backend source file is touched, so the frontend gate is not required unless `frontend/` is edited.

## Metadata

**Analog search scope:** `local/`, `.planning/phases/135-*`, `.planning/todos/pending`, `.planning/milestones/v6.1-phases/129-*`, `.github/workflows/ci-cloudrun.yml`, `CLAUDE.md`.
**Tracked-source gate:** every named analog is either git-tracked (`.planning/`, `.github/`, `CLAUDE.md`) or an untracked `local/` helper by design (named as such). No gitignored plugin mirror paths were used.
**Pattern extraction date:** 2026-11-10
