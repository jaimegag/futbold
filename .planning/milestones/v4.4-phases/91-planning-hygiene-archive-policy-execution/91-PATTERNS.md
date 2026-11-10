# Phase 91: Planning Hygiene — Archive Policy & Execution - Pattern Map

**Mapped:** 2026-09-06
**Files analyzed:** 5 (CLAUDE.md, doc-links.test.sh, STATE.md, quick/* moves, README.md)
**Analogs found:** 5 / 5 (this phase edits/moves docs — analogs are sibling sections/entries in the
same files, not other files)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `CLAUDE.md` (new `## Planning Directory Archive Policy` section) | config/doc (policy) | request-response (read-at-close) | `CLAUDE.md` "Doc-link gate" bullet + "GSD parses these planning tables" section | exact (same file, same doc genre) |
| `scripts/__tests__/doc-links.test.sh` (`ALLOW_ABSENT` +2 entries) | config (test fixture data) | batch/static-check | existing `ALLOW_ABSENT` array + its comment block | exact |
| `.planning/STATE.md` (3 Quick Tasks rows, `Directory` cell only) | config/doc (state table) | CRUD (cell update) | the same table's other rows (unchanged shape) | exact |
| `.planning/quick/*.md` → `.planning/milestones/quick/*.md` (5 files) | doc (archive move) | file-I/O (move) | `.planning/milestones/vX.Y-phases/` per-milestone archive precedent (but NOT copied verbatim — D-08 diverges to a flat unversioned dir) | role-match, deliberate divergence |
| `.planning/research/`, `.planning/ui-reviews/` (delete) | doc (deletion) | file-I/O (delete) | none needed — plain `rm -rf` | n/a — no code pattern, just verified pre-state |
| `scripts/__tests__/README.md` §doc-links | doc (test suite index) | request-response (static description) | its own current text (self-count assertion) | exact |

## Pattern Assignments

### `CLAUDE.md` — new `## Planning Directory Archive Policy` section

**Analog 1 — heading + prose voice:** the "Doc-link gate" bullet, `CLAUDE.md` inside
`## Testing & Verification` (bullet list item, not found at a numbered line since it's mid-list —
locate via `grep -n "Doc-link gate"`, currently the line beginning `- **Doc-link gate — run it at
every milestone close, before archiving.**`). Verbatim text:

```
- **Doc-link gate — run it at every milestone close, before archiving.** `bash scripts/__tests__/doc-links.test.sh`
  proves every repo-relative path cited by a *live* doc still resolves (the scan set is the `SCAN_FILES` array in that suite). It is wired into the
  `test-scripts` job in both workflows, so CI catches it too — but run it **during**
  `/gsd-complete-milestone`, not after, because archiving is what breaks these links: moving
  `.planning/phases/NN-*` into `.planning/milestones/vX.Y-phases/NN-*` invalidates every live
  citation in the same commit. The v4.2 close broke 11 references across 8 files, including two
  runnable commands in this file (the `audit.cjs` recovery patch and the count sweep, both directly
  above) — commands whose entire purpose is recovery right after a `/gsd-update`, and which would
  have failed with "No such file" at exactly that moment. Historical records (`PROJECT.md`,
  `MILESTONES.md`, `RETROSPECTIVE.md`, `.planning/milestones/**`) are excluded by design — they
  narrate renames, so an absent path is correct there. Fix by repointing the citation to the
  archive path; never by deleting the reference.
```

Note: D-03 says the new section sits **adjacent** to this bullet as a **new top-level `##` section**
(not nested inside `## Testing & Verification`'s bullet list). So the target insertion point is
right after the `## Testing & Verification` section closes (before the next `## ...` heading), or
immediately after `## Testing & Verification` entirely — planner's call on exact line, but it must be
a sibling `##` heading, matching the existing top-level heading list:

```
## Stack (line 3)
## Package Structure (line 9)
## Testing & Verification (line 14)
## Claude Code / GSD Setup (line 172)
## Canonical CRUD Pattern (line 464)
## Form Patterns (line 480)
## UI Components (line 486)
## Database (line 513)
## API Conventions (line 519)
## Deployment — Frontend Port (line 526)
## Authentication (line 534)
## Design Findings (line 543)
```

**Analog 2 — table-inside-a-CLAUDE.md-section shape:** `### GSD parses these planning tables — don't
change their column sets` (a `###` subsection under `## Claude Code / GSD Setup`, `CLAUDE.md` around
line 464 area — found via `grep -n "### GSD parses these planning tables"`). Full verbatim text to
mirror table style (pipe-table, two columns, `Table`/`Required header` headers, bold key terms,
narrative paragraph above and "**Put extra context...**" bold callout below):

```
### GSD parses these planning tables — don't change their column sets

`gsd-core/bin/lib/markdown-table.cjs` declares a `TABLE_SCHEMAS` registry and matches a table by its
header **exactly: same names, same order, same length**. A header that matches nothing resolves to
`null` and the operation over it fails. Four tables in this repo are covered:

| Table | Required header |
|-------|-----------------|
| ROADMAP progress | `Phase | Plans Complete | Status | Completed` |
| REQUIREMENTS traceability | `Requirement | Phase | Status` |
| STATE `### Quick Tasks Completed` | `# | Description | Date | Commit | Directory` (add `Status` before `Directory` only for `--validate`/`--full`) |
| SECURITY threat register | `Threat ID | Category | Component | Severity | Disposition | Mitigation | Status` |

Adding, renaming or reordering a column breaks the tooling over that table. This already happened
once: quick task `260823-d7k` (commit `939efc3`, 2026-08-23) inserted an `After` column into the
Quick Tasks table, which made `gsd-tools quick-tasks-append` — the write path behind `/gsd-quick` —
exit 1 with `unrecognized Quick Tasks schema`, and made `/gsd-complete-milestone`'s table reset
degrade to a `quick_tasks_table` warning that left the table uncleared. Restored 2026-08-29 by
folding the column's content into `Description`.

**Put extra context in the row text or a footnote, never in a new column.** Verify a table change
with a real command against a `mktemp` copy before committing it — e.g.
`node ~/.claude/gsd-core/bin/gsd-tools.cjs quick-tasks-append --task probe` from a scratch dir
holding a copy of `.planning/STATE.md`.
```

**What the new section must contain (from D-02/D-05):** a classification table (closed enumeration
of every `.planning/` top-level dir/file with a verdict: archive / stays live / delete) AND a
numbered close procedure. Model the table on the "GSD parses these planning tables" 2-column style,
but this table needs 3 columns (Entry | Verdict | Reason/notes) per the CONTEXT.md `<specifics>`
guidance that "stays live" rows are as load-bearing as "archive" rows.

**Rows the classification table must cover (from CONTEXT.md, closed enumeration D-05):**
- `.planning/quick/` → archive to `milestones/quick/` (D-08/D-09), unversioned flat dir (note the
  divergence explicitly per D-08 "Specific Ideas" instruction)
- `.planning/research/` → delete (byte-identical to `v4.0-RESEARCH-*.md`)
- `.planning/ui-reviews/` → delete entirely, `rm -rf` (D-12), gitignored already
- `.planning/sketches/` → archive at close, gated on `/gsd-sketch --wrap-up` first (D-06) — NOT
  executed this phase
- `.planning/seeds/` → stays live, reason: dormant seed is unstarted work surfaced by
  `/gsd-new-milestone` (explicitly untouched, per domain + specifics)
- `.planning/todos/completed/` → stays live (D-07), cited by CLAUDE.md:157 ("Origin todo: …")
- `.planning/todos/pending/` → stays live (implied — active work queue)
- `.planning/phases/` → archived per-milestone at close (existing behavior, unchanged)
- Loose top-level files (`WINDOWS.md`, `config.json`, `estimation-calibration.json`, `state.json`,
  `PROJECT.md`, `MILESTONES.md`, `RETROSPECTIVE.md`, `ROADMAP.md`, `STATE.md`) → stays live
  (Claude's Discretion: one row or several — planner's call)

**Numbered close procedure must state D-15's ordering rule:** extend `ALLOW_ABSENT` (or repoint
citations) FIRST, then move/delete, so the moving/deleting commit is always green — never the
reverse order (this is literally what D-14's two-commit split demonstrates).

---

### `scripts/__tests__/doc-links.test.sh` — `ALLOW_ABSENT` two new entries (D-11)

**Current state, verbatim, lines 90-98:**

```bash
# Paths that legitimately cite something git cannot supply in a clean checkout, and that
# `git check-ignore` does not catch. Keep this list tiny and justify every entry.
#
#   Both entries: the citation is correct; the path is absent only between a milestone close
#     and the next /gsd-new-milestone, which recreates it. .planning/phases/ is emptied by
#     archival (git cannot track an empty dir); .planning/REQUIREMENTS.md is `git rm`'d at
#     close by design. Deleting either citation reds both deploys at every close.
readonly ALLOW_ABSENT=(
  ".planning/phases/"
  ".planning/REQUIREMENTS.md"
)
```

**Pattern to copy:** keep the comment block as one paragraph explaining ALL entries together (not
one comment per entry — that's the existing shape: "Both entries: ..."). Extend to "All four
entries: ..." (or restructure per-pair) and add:

```bash
readonly ALLOW_ABSENT=(
  ".planning/phases/"
  ".planning/REQUIREMENTS.md"
  ".planning/quick/"
  ".planning/research/"
)
```

Justification text per D-11: "the citation is correct; the path is absent only between an archival
and the next `/gsd-quick` or `/gsd-new-milestone` that recreates it" — mirror the existing sentence
structure exactly (same "citation is correct; absent only between X and the next Y which recreates
it" template).

**SCAN_FILES array, current state verbatim (lines 104-111):**

```bash
SCAN_FILES=()
for f in CLAUDE.md README.md .planning/ROADMAP.md .planning/STATE.md; do
  [[ -f "$f" ]] && SCAN_FILES+=("$f")
done
for f in docs/*.md .planning/todos/pending/*.md .planning/seeds/*.md \
         .planning/quick/*.md; do
  [[ -f "$f" ]] && SCAN_FILES+=("$f")
done
```

**Not modified this phase** — `.planning/quick/*.md` stays in `SCAN_FILES` glob form even after the
directory moves, since the glob resolves to zero files post-move and the `[[ -f "$f" ]]` guard
silently drops it (no error). This is why D-04's "no new guard" holds — no code change needed here
beyond `ALLOW_ABSENT`.

**`MIN_EXPECTED_PATHS`, current state verbatim (line 86):**

```bash
readonly MIN_EXPECTED_PATHS=40
```

Comment above it (lines 80-85):
```bash
# Non-vacuity floor. The scan currently finds 71 concrete paths; a floor of 40 catches an
# extractor that silently stops matching (bad regex, changed quoting, moved scan set) while
# leaving room for docs to shrink. A green run that checked ZERO paths is the exact failure
# mode this suite exists to prevent — same discipline as ci-wiring.test.sh's SUITE_COUNT>=1.
```

Note: this comment already says "71" while the live run reports 80 — a pre-existing drift,
unrelated to this phase; do not fix it (out of scope, D-04 forecloses guard changes beyond the two
ALLOW_ABSENT entries).

**Baseline test run (confirmed 2026-09-06, matches CONTEXT.md exactly):**

```
=== doc-links.test.sh ===
[scan set]
  PASS: scan set is non-empty (18 files)
  PASS: excluded historical record still present: .planning/PROJECT.md
  PASS: excluded historical record still present: .planning/MILESTONES.md
  PASS: excluded historical record still present: .planning/RETROSPECTIVE.md
[non-vacuity]
  PASS: extracted 80 concrete paths (floor 40)
[path existence]
  NOTE: 1 todo citation(s) resolved via completed/ instead of pending/:
        2026-08-08-cloud-run-runbook-region-literals.md
  PASS: all 75 checkable cited paths resolve
        (skipped 3 gitignored, 2 allow-listed)
Results: 6 passed, 0 failed
  self-count OK: doc-links.test.sh — 6 == README
=== DOC-LINKS PASSED ===
```

**Quick/ contribution to the raw extraction (for planner's post-move floor check):** grepping
backtick spans + markdown-link targets across `.planning/quick/*.md` (5 files) yields 36 backtick
candidates matching the repo-path prefix regex plus 2 markdown-link targets = **~38 raw candidates**
from those 5 files, before the suite's placeholder/glob/gitignore filtering narrows them down. Since
80 total extracted paths already includes this ~38, removing the quick/ files from `SCAN_FILES`
(implicitly, once the glob resolves to nothing) will drop the total meaningfully — the planner must
re-run the suite after the move and confirm `PATH_COUNT >= 40` holds; do not assume it (per
CONTEXT.md's explicit instruction and the "accepted residual" note that 80→~63 is only an estimate,
not verified 36-38 raw hits is closer to a floor-risk than the CONTEXT.md-cited ~17).

---

### `.planning/STATE.md` — Quick Tasks Completed table (D-10)

**Current state, verbatim (`.planning/STATE.md` lines 149-155):**

```markdown
### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 260906-eey | F-2 (90-SECURITY.md) investigated and **dissolved** — mutation proof showed the matrix NaN risk is unreachable (`pct > 0` implies `maxPct > 0`) and the cited `not.toContain('NaN')` assertion cannot fail for style values in jsdom; the regression is already pinned by Test A. No code change; SECURITY.md F-2 amended (after Phase 90 secure-phase) | 2026-09-06 | `87c36f5` | [260906-eey-pin-matrix-nan-safety](./quick/260906-eey-SUMMARY.md) |
| 260823-d7k | Archived-phase link rot — repoint 11 dead refs after the v4.2 archive, add CI-gating `doc-links.test.sh` + milestone-close rule; de-race `assert_contains` (SIGPIPE/pipefail false FAILs) and guard it (after Phase 83, post-v4.2-close) | 2026-08-23 | `c82f91d`..`939efc3` | [260823-d7k-archived-phase-link-rot](./quick/260823-d7k-SUMMARY.md) |
| 260809-0rz | Cloud Run runbook region literals — replace 8 hardcoded `us-central1` command-block literals with `${REGION}`/`${SQL_INSTANCE_CONN}`, fix C-1 single-quoting defect (after Phase 79) | 2026-08-08 | `1d365bb` | [260809-0rz-runbook-region-literals](./quick/260809-0rz-SUMMARY.md) |
```

**Pattern:** header row (`| # | Description | Date | Commit | Directory |` + separator) is
parsed by `markdown-table.cjs`'s `TABLE_SCHEMAS` — **must not change**. Only the `Directory` cell
link target in each of the three rows changes, e.g.:

- `[260906-eey-pin-matrix-nan-safety](./quick/260906-eey-SUMMARY.md)` →
  `[260906-eey-pin-matrix-nan-safety](./milestones/quick/260906-eey-SUMMARY.md)`
- same repoint pattern for the other two rows (`./quick/260823-d7k-SUMMARY.md` →
  `./milestones/quick/260823-d7k-SUMMARY.md`, `./quick/260809-0rz-SUMMARY.md` →
  `./milestones/quick/260809-0rz-SUMMARY.md`)

Everything else in each row (description text, date, commit hash, link label text) is unchanged —
D-10 says "cell-content-only edits," specifically just the path inside the link target.

---

### File moves — `.planning/quick/*.md` → `.planning/milestones/quick/*.md` (D-08/D-09)

**Files to move (5, verified on disk):**
```
.planning/quick/260809-0rz-PLAN.md
.planning/quick/260809-0rz-SUMMARY.md
.planning/quick/260823-d7k-SUMMARY.md
.planning/quick/260906-eey-PLAN.md
.planning/quick/260906-eey-SUMMARY.md
```

**Archive-naming analog (from `.planning/milestones/` top level, listed exhaustively):** two existing
shapes coexist — flat versioned files (`v4.0-RESEARCH-SUMMARY.md`, `v3.3-ROADMAP.md`,
`v1.2-MILESTONE-AUDIT.md`, etc.) and per-milestone directories (`v4.3-phases/`, `v0.1-phases/`, …
one per milestone, 1:1 with a milestone version). **No existing directory in `.planning/milestones/`
is unversioned** — every single directory and file name there carries a `vX.Y-` prefix. `D-08`'s
`milestones/quick/` (no version prefix) is therefore a **genuinely new shape**, not an extension of
an existing pattern — the planner/policy text should say so explicitly per CONTEXT.md's own
"Specific Ideas" instruction, so it doesn't read as an oversight against the `vX.Y-` convention.

**`gsd_run query commit --files` must explicitly list deleted paths** (from MEMORY.md pattern, already
cited in CONTEXT.md code_context): the commit-2 file list must include both
`.planning/milestones/quick/` (new) and `.planning/quick/` + `.planning/research/` (deleted) or the
deletions are left unstaged — this bit the project before during milestone archival.

---

### `.planning/research/`, `.planning/ui-reviews/` — deletion

No code pattern needed; verified pre-state (from CONTEXT.md, re-confirm before executing):
- `.planning/research/` — 5 files (`ARCHITECTURE.md`, `FEATURES.md`, `PITFALLS.md`, `STACK.md`,
  `SUMMARY.md`), byte-identical to `.planning/milestones/v4.0-RESEARCH-*.md` counterparts — plain
  `git rm -r .planning/research/`.
- `.planning/ui-reviews/` — gitignored entirely (`git ls-files .planning/ui-reviews` → 0 files), plain
  `rm -rf .planning/ui-reviews/` (not `git rm`, nothing tracked). D-13 verification:
  `find .planning/ui-reviews -type f 2>/dev/null | wc -l` should print `0` after.

---

### `scripts/__tests__/README.md` §doc-links

**Current state, verbatim (lines 157-179):**

```markdown
### `doc-links.test.sh`

Static enforcement that every repo-relative path cited by a **live** doc
resolves on disk. Actionable means a reader is expected to follow the path
today: `CLAUDE.md`, `README.md`, `docs/*.md`, `.planning/ROADMAP.md`,
`.planning/STATE.md`, `.planning/todos/pending/*.md`, `.planning/seeds/*.md`,
`.planning/quick/*.md`. The set is the `SCAN_FILES` array in the suite — nothing
else configures it. A `pending/` todo citation also resolves against `completed/`,
since todos move between those two directories by design; the run prints a NOTE
naming any that did.
Extracts inline-backtick spans and markdown link targets, skips globs and
`<placeholder>` forms, and strips trailing `:LINE` refs before checking.

Exists because archiving a milestone moves phase directories out of
`.planning/phases/` and silently breaks every live doc citing one — the v4.2
close broke 11 references across 8 files, including two *runnable* commands in

Run: `bash scripts/__tests__/doc-links.test.sh`
```

**Self-count assertion referenced by the suite itself** (`doc-links.test.sh` output line):
`self-count OK: doc-links.test.sh — 6 == README`. This means the suite counts its own number of
`PASS`/section results (currently 6: scan-set non-empty, 3× excluded-historical present,
non-vacuity, path-existence) and cross-checks against something derived from README.md's
description. **If this phase's changes do not alter the number of internal check sections
(they don't — only `ALLOW_ABSENT` data changes, not the check structure), this assertion is
unaffected and README.md's §doc-links prose does NOT need a numeric change.** The one string that
DOES need updating if the planner adds it to the description: the `.planning/quick/*.md` mention in
the "Actionable means..." sentence — since quick/ files move out of scope, planner should decide
whether to keep the historical description as-is (accurate description of pre-phase-91 SCAN_FILES,
since the code doesn't remove `.planning/quick/*.md` from the glob — see doc-links.test.sh note
above) or note the move. Given D-04 (no guard changes) and that `SCAN_FILES` code is UNCHANGED,
**no README.md edit is required by this phase** — flag this to planner as "verify, likely no-op."

## Shared Patterns

### Two-commit split (D-14) — guard prep, then execution
No code pattern per se; this is a sequencing pattern: Commit 1 = CLAUDE.md section + ALLOW_ABSENT
entries (no-op against still-present dirs). Commit 2 = archive quick/, delete research/, repoint
STATE.md links. Apply this ordering as the literal git commit boundary for the executor.

### `ALLOW_ABSENT` justification-comment template
Reuse the exact sentence shape: "`<N> entries>`: the citation is correct; the path is absent only
between `<event A>` and the next `<event B>` which recreates it." Already used for
`.planning/phases/` + `.planning/REQUIREMENTS.md`; extend the same sentence to cover
`.planning/quick/` + `.planning/research/`.

## No Analog Found

None — every file in scope is a doc/config edit within files this agent already read completely, or
a straightforward file move/delete with no code pattern to imitate.

## Metadata

**Analog search scope:** `CLAUDE.md`, `scripts/__tests__/doc-links.test.sh`,
`scripts/__tests__/README.md`, `.planning/STATE.md`, `.planning/milestones/` (listing only)
**Files scanned:** 5 read in full/relevant sections + 1 directory listing + 1 live test run
**Pattern extraction date:** 2026-09-06
</content>
