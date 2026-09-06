# Phase 91: Planning Hygiene — Archive Policy & Execution - Context

**Gathered:** 2026-09-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Two deliverables, in one change:

1. **A written policy** (DOC-14) that gives every entry under `.planning/` a verdict — *archived at
   milestone close*, *stays live*, or *deleted rather than archived* — plus the numbered procedure
   someone follows at `/gsd-complete-milestone` to execute it.
2. **One execution of that policy** against today's backlog (DOC-15), with
   `bash scripts/__tests__/doc-links.test.sh` green in the same commit that moves the files (DOC-16).

**In scope for execution this phase:** `.planning/quick/` (archive), `.planning/research/` (delete),
`.planning/ui-reviews/` (delete), `.planning/STATE.md` (repoint), `scripts/__tests__/doc-links.test.sh`
(`ALLOW_ABSENT` entries), CLAUDE.md (the policy section).

**Named in the policy but NOT executed this phase:** `.planning/sketches/` — ROADMAP SC2 does not
list it. Writing its verdict down is DOC-14; moving it is not DOC-15.

**Explicitly untouched:** `.planning/seeds/` — a dormant seed is *unstarted*, not finished, and it is
how `/gsd-new-milestone` surfaces deferred work. SEED-002 exists precisely to stay visible.

**Not in scope:** automating the policy inside the close workflow (that is DOC-F1, Future
Requirements), and any patch to gsd-core's `--archive-quick` (gsd-core defects are monitor-only per
the 2026-08-22 operator decision).

</domain>

<decisions>
## Implementation Decisions

### Where the policy lives (DOC-14)

- **D-01:** The policy is a new section in **`CLAUDE.md`** — not `docs/`, not `.planning/`.
  Two properties decided it: CLAUDE.md is inside `doc-links.test.sh`'s `SCAN_FILES`, and it is read
  verbatim by every session — including the session that runs `/gsd-complete-milestone`, which is the
  only moment the policy fires. A policy document that is *almost entirely repo-relative paths* must
  live where the path gate can see it; arbitrary `.planning/*.md` is **not** in the scan set (only
  `ROADMAP.md` and `STATE.md` are), so its paths would rot silently.
- **D-02:** The section contains a **classification table AND the numbered close procedure** — not
  classification alone. DOC-F1 defers automating this "only once the manual policy from DOC-14/15 has
  survived a close or two"; a manual policy cannot survive a close unless the manual steps are
  written down.
- **D-03:** Placed as a **new top-level `## Planning Directory Archive Policy` section**, adjacent to
  the existing `Doc-link gate — run it at every milestone close` rule, so the two things that fire at
  the same moment sit together. It does not go inside `## Testing & Verification` — an archive policy
  is not a testing concern.
- **D-04:** **Prose only — no new guard, no new test suite.** Per CLAUDE.md's calibration rules
  ("Don't build a checker for the checker"; "a guard may not outgrow what it guards"). The paths
  cited inside the new section are already gated for free by CLAUDE.md's scan-set membership. An
  assertion that `.planning/research/` stays absent would red on normal use, because a future
  `/gsd-new-milestone` research pass recreates it correctly.

### What the policy covers (DOC-14)

- **D-05:** **Closed enumeration** — every directory and top-level file under `.planning/` gets a
  verdict, not just the four the requirement names. This is the only shape that makes DOC-14's
  promise true ("the next close is a decision already made rather than one re-litigated"). A silent
  "anything not listed stays live" default is exactly what left `.planning/research/` stale for four
  milestones: nobody re-litigated it because nobody looked.
- **D-06:** **`.planning/sketches/` → archive at close, gated on `/gsd-sketch --wrap-up` first.**
  A sketch is finished once its findings are extracted into a findings skill. Archive to
  `.planning/milestones/vX.Y-sketches/`, repointing the `ROADMAP.md` citation in the same commit.
  **Not executed this phase** — SC2 does not list it. — **Reversibility:** costly — moving 22 tracked
  files invalidates citations in `ROADMAP.md:194`, `REQUIREMENTS.md:44` and `90-VERIFICATION.md`, and
  `.planning/sketches/` is the **only tracked copy** (the `.claude/skills/sketch-findings-futbold/sources/`
  mirror sits under `.claude/`, which is gitignored at `.gitignore:28`).
- **D-07:** **`.planning/todos/completed/` → stays live.** It is the resolution half of a
  two-directory state machine that `/gsd-audit-uat` and the close workflow both read, and
  `CLAUDE.md:157` cites a file in it by path ("Origin todo: …"). Archiving it breaks a live citation
  for no benefit — 20 small markdown files.

### Quick-task archival (DOC-15)

- **D-08:** **A single flat `.planning/milestones/quick/` archive — no milestone buckets.** This
  dissolves the origin todo's obstacle #2 ("no on-disk provenance for which milestone a quick task
  belonged to") rather than working around it: each file's own `milestone_context:` front matter
  already records its milestone more precisely than a directory name could. `260823-d7k`'s reads
  "between milestones — after the v4.2 close and before v4.3 was scoped", which has **no** correct
  bucket. Deliberately diverges from upstream's `vX.Y-quick/` shape, which is unusable here anyway
  (`--archive-quick` only moves *directories*; our quick tasks are loose files, so the flag is inert).
- **D-09:** **All three quick tasks are archived now**, including `260906-eey`, which landed
  2026-09-06 during the in-flight v4.4. A quick task is finished the moment its SUMMARY is written —
  "completed" is a property of the task, not of the milestone around it. With a single flat archive
  there is no bucket to get wrong, so nothing waits on the v4.4 close. Note the requirement text says
  "two completed tasks"; that was written before `260906-eey` existed. **Five files move**:
  `260809-0rz-PLAN.md`, `260809-0rz-SUMMARY.md`, `260823-d7k-SUMMARY.md`, `260906-eey-PLAN.md`,
  `260906-eey-SUMMARY.md`.
- **D-10:** **STATE.md's `### Quick Tasks Completed` rows stay; their links are repointed** to the
  archive. This is a deliberate divergence from upstream `--archive-quick`, which *clears the data
  rows* — state that divergence in the policy so a future close does not "fix" it back. DOC-16 locks
  repointing, so there must be links left to repoint. **Do not add or reorder columns** — the header
  `# | Description | Date | Commit | Directory` is parsed by `markdown-table.cjs`'s `TABLE_SCHEMAS`
  registry (see CLAUDE.md; quick task `260823-d7k` already broke this once).
- **D-11:** **`.planning/quick/` and `.planning/research/` are added to `ALLOW_ABSENT`** in
  `scripts/__tests__/doc-links.test.sh`, each with a written justification, in the same shape
  `.planning/phases/` already has. See `<code_context>` for the six citations this protects. The
  citation is correct; the path is absent only between an archival and the next `/gsd-quick` or
  `/gsd-new-milestone` that recreates it. That list's own comment says "Keep this list tiny and
  justify every entry" — so each entry needs a real reason written next to it.

### ui-reviews deletion (DOC-15)

- **D-12:** **`rm -rf .planning/ui-reviews/` entirely** — the directory, not just its contents. Root
  `.gitignore:44` ignores `.planning/ui-reviews/` *by path*, so a directory recreated later by
  `/gsd-ui-review` is still covered; there is no accident window to guard. The inner
  `.planning/ui-reviews/.gitignore` is untracked dead weight — it does not exist in a clean checkout
  and duplicates what root `.gitignore:44` already does. Reclaims 1.0 MB.
- **D-13:** **Evidence, since the deletion leaves no trace in any commit** (the whole directory is
  gitignored — `git ls-files .planning/ui-reviews` returns zero): the plan's verification block runs
  `find .planning/ui-reviews -type f 2>/dev/null | wc -l` expecting `0`, and the SUMMARY records the
  pre-state — 4 directories, 1.0 MB, from phases 32/51/62. Two lines, no new machinery.

### Commit structure (DOC-16)

- **D-14:** **Two commits — guard prep, then execution.**
  - *Commit 1:* the CLAUDE.md policy section + the two `ALLOW_ABSENT` entries. Green, and a **no-op**
    against the still-present directories: `ALLOW_ABSENT` is only consulted when a path *fails* to
    resolve, so adding entries early changes nothing.
  - *Commit 2:* archive `quick/` → `milestones/quick/`, delete `research/`, repoint STATE.md's links.
    Green, **because commit 1 already made it so**.

  Neither commit is ever red. This satisfies DOC-16 literally ("green in the same commit that moves
  the files") without Phase 84's documented-transient-red workaround — a route `84-04` did not have,
  because it was repointing citations rather than allow-listing absences.
- **D-15:** **The policy's close procedure states that ordering as the general rule** — extend
  `ALLOW_ABSENT` (or repoint the citations) FIRST, then move, so the moving commit is green without a
  transient red. This is the reusable recipe DOC-14 is asking for, and it is the specific thing that
  would have prevented the v4.2 close's 11 broken references across 8 files.

### Claude's Discretion

- Exact wording and row order of the classification table, and the wording of the two `ALLOW_ABSENT`
  justification comments.
- Whether `.planning/milestones/quick/` gets a `README.md` index (upstream writes one; with only
  five files and full front matter in each, it may not earn itself — planner's call).
- How the closed enumeration groups the loose top-level files (`WINDOWS.md`, `config.json`,
  `estimation-calibration.json`, `state.json`, `PROJECT.md`, `MILESTONES.md`, `RETROSPECTIVE.md`,
  `ROADMAP.md`, `STATE.md`) — one "stays live" row covering them all, or a row each.

### Folded Todos

- **`.planning/todos/pending/2026-08-31-archive-all-finished-artifacts-under-milestones.md`**
  ("Milestone close archives phases but leaves quick tasks, seeds and research behind"). Tagged
  `resolves_phase: 91`, `do_at: v4.4`. This phase **is** that todo: its "Fix shape" items 1–3 map to
  D-01/D-05, D-10/D-11 and the `research/` delete; item 4 ("decide whether to fix `--archive-quick`
  upstream or work around it") is answered by D-08 — work around it, per the monitor-only decision.
  Its "Caution" (do not archive `seeds/`) is honoured. **Close this todo when the phase completes** —
  note that a UAT-requiring phase does not close its own todos (see CLAUDE.md).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The requirement and its origin
- `.planning/ROADMAP.md` §"Phase 91: Planning Hygiene — Archive Policy & Execution" (lines ~259–278)
  — goal, dependencies, and the three success criteria. **SC2 is the execution scope boundary**: it
  names `quick/`, `research/`, `ui-reviews/` and `seeds/` and nothing else.
- `.planning/REQUIREMENTS.md` — DOC-14 (write the policy), DOC-15 (execute it), DOC-16 (`doc-links`
  green in the moving commit). Also **DOC-F1** under Future Requirements — automating this in the
  close workflow is explicitly deferred until the manual policy has survived a close or two.
- `.planning/todos/pending/2026-08-31-archive-all-finished-artifacts-under-milestones.md` — the
  origin todo. Read it in full: the per-directory table, the two obstacles, the "Fix shape" list, and
  the "Caution" about `seeds/`.

### The guard this phase must keep green
- `scripts/__tests__/doc-links.test.sh` — `SCAN_FILES` (~line 104–111), `EXCLUDED_HISTORICAL`
  (~line 76), `MIN_EXPECTED_PATHS = 40` (~line 86), `ALLOW_ABSENT` (~line 95) and its justification
  comment. **The extractor takes bare backticked paths including trailing-slash directories**, which
  is why `.planning/phases/` needs an allow-list entry at all.
- `scripts/__tests__/README.md` §doc-links (~line 163) — the suite's scan-set description and its
  self-count assertion. If the suite's PASS count changes, this file must change with it.
- `CLAUDE.md` §"Doc-link gate — run it at every milestone close" — the existing rule the new section
  sits next to, and the v4.2 breakage it was written for.

### Calibration that bounds this phase
- `CLAUDE.md` §"Testing & Verification" → "Calibration — read before adding any test, guard, or
  hardening round". Rules 1, 3 and 5 are directly load-bearing on D-04 (no new guard).
- `CLAUDE.md` §"GSD parses these planning tables — don't change their column sets" — the STATE.md
  Quick Tasks header is `# | Description | Date | Commit | Directory`. D-10 edits cell contents only.

### Upstream behaviour being deliberately diverged from
- `~/.claude/gsd-core/workflows/complete-milestone.md` — `<archival_behavior>` item 8 (line 28,
  "Clean up `.planning/ui-reviews/` screenshot files (binary assets, never archived)"); the
  `--archive-quick` block (lines ~518, 538) which moves *directories only* into
  `.planning/milestones/v[X.Y]-quick/` **and clears STATE.md's Quick Tasks data rows**; and the
  "Known limit (quick-task archival)" note (line ~544) on missing provenance.

### Prior art for the same failure mode
- `.planning/quick/260823-d7k-SUMMARY.md` — the v4.2 close's 11 dead refs across 8 files, and the
  suite that came out of it. **This file moves in this phase.**
- `.planning/milestones/v4.3-phases/84-failsafe-binding-it-quarantine/84-04-SUMMARY.md` — the
  repoint-in-the-same-commit-sequence precedent, including its deliberate one-commit transient red.
  D-14 supersedes that shape here.

</canonical_refs>

<code_context>
## Existing Code Insights

### Verified facts (re-derive before trusting; all checked 2026-09-06)

- **`.planning/research/` is a DELETE, not a move.** All five files (`ARCHITECTURE.md`, `FEATURES.md`,
  `PITFALLS.md`, `STACK.md`, `SUMMARY.md`) are **byte-identical** to
  `.planning/milestones/v4.0-RESEARCH-*.md` — verified with `diff -q` on each pair. Nothing is lost.
- **`.planning/ui-reviews/` is entirely gitignored** at root `.gitignore:44`.
  `git ls-files .planning/ui-reviews` returns **zero** files — including its own inner `.gitignore`.
  1.0 MB across four directories: `32-20260427-221734`, `51-20260623-155528`, `51-20260623-155607`,
  `62-20260705-170259`. Deleting produces **no commit content whatsoever**.
- **`.planning/sketches/` is the only tracked copy** — 22 tracked files. The
  `.claude/skills/sketch-findings-futbold/sources/` mirror (all nine sketches plus `themes/`) is
  under `.claude/`, gitignored at `.gitignore:28`. This is why D-06 says *archive*, never *delete*.
- **`.planning/quick/` holds five files, not two** — `260809-0rz-{PLAN,SUMMARY}.md`,
  `260823-d7k-SUMMARY.md` (no PLAN), `260906-eey-{PLAN,SUMMARY}.md`.
- **Baseline before any change:** `bash scripts/__tests__/doc-links.test.sh` → *6 passed, 0 failed*;
  scan set 18 files; 80 extracted paths (floor 40); 75 checkable resolve, 3 gitignored skipped,
  2 allow-listed.

### The six citations D-11 protects

`doc-links.test.sh` extracts bare backticked directory paths, and both directories this phase empties
are cited from files **inside** the scan set (`.planning/ROADMAP.md` and `.planning/todos/pending/*.md`):

| Path | Cited in | Status |
|---|---|---|
| `.planning/quick/` | `ROADMAP.md` ×2 (lines ~264, ~273), origin todo ×1 | tracked → **checked** |
| `.planning/research/` | `ROADMAP.md` ×2 (lines ~265, ~273), origin todo ×2 | tracked → **checked** |
| `.planning/ui-reviews/` | `ROADMAP.md` ×2, origin todo ×1 | gitignored → skipped, safe |
| `.planning/seeds/`, `.planning/sketches/` | `ROADMAP.md` ×1 each, origin todo ×1 each | not moved, safe |

Git cannot track an empty directory, so both paths are absent in a clean checkout even if they still
exist on the developer's disk. Without D-11 the DOC-15 commit reds both deploys.

### Second-order effect on the guard's own coverage (accepted residual)

`.planning/quick/*.md` is itself part of `SCAN_FILES` (line ~109). Archiving those five files removes
roughly 17 cited paths from the gate's coverage. `MIN_EXPECTED_PATHS = 40` is expected to still hold
(80 → ~63), but **the planner must confirm the post-move count** rather than assume it. Per D-04 no
compensating change is made — `.planning/milestones/**` is excluded from the scan set *by design* as
historical (968 files; see the suite's header comment), so extending the scan set into the archive
would cut against a standing decision.

### Established patterns this phase must follow

- **`ALLOW_ABSENT` entry shape** — `.planning/phases/` and `.planning/REQUIREMENTS.md` are the two
  existing entries; both carry a written reason in the block comment above the array. Match that.
- **Archive naming at `milestones/` top level** — flat `vX.Y-NAME.md` files
  (`v4.0-RESEARCH-SUMMARY.md`, `v3.3-ROADMAP.md`) versus per-milestone directories
  (`v4.3-phases/`). D-08 introduces an **unversioned** directory, `milestones/quick/`, which is new;
  that is intentional and should be noted in the policy so it does not read as an oversight.
- **`gsd_run query commit --files` must list deleted paths explicitly** — see MEMORY.md's
  "complete-milestone: phase archival commit must include deletions". The commit 2 file list must
  name both the new `milestones/quick/` location *and* the deleted `.planning/quick/` and
  `.planning/research/` paths, or the deletions are left unstaged.

### Integration points

- `CLAUDE.md` — the new section (D-01/D-03).
- `scripts/__tests__/doc-links.test.sh` — `ALLOW_ABSENT` (D-11). If the suite's PASS count changes,
  `scripts/__tests__/README.md` must change too (self-count assertion).
- `.planning/STATE.md` — three rows in `### Quick Tasks Completed` (D-10), cell contents only.

</code_context>

<specifics>
## Specific Ideas

- The policy's value is that it is a **closed set** — a reader at the next close should be able to
  answer "does this directory archive?" for anything in `.planning/` without a judgment call. Rows
  that read "stays live" are as load-bearing as rows that read "archive".
- Two divergences from gsd-core belong *in the written policy*, with their reason, so a future close
  does not silently revert them: (a) STATE.md's Quick Tasks rows are repointed, never cleared;
  (b) quick tasks archive into one unversioned `milestones/quick/`, not per-milestone buckets.
- `.planning/seeds/` gets a row saying **stays live** with the reason attached — the point is to make
  the "don't archive this" decision visible, not to leave it unmentioned.

</specifics>

<deferred>
## Deferred Ideas

- **Executing the `sketches/` verdict** — D-06 writes the rule; the move happens at a future close
  (and only after `/gsd-sketch --wrap-up`). ROADMAP SC2 does not list `sketches/`, so moving it now
  would be scope creep.
- **Automating the policy inside the close workflow** — already tracked as **DOC-F1** in
  `.planning/REQUIREMENTS.md` §Future Requirements. Worth doing only once the manual policy has
  survived a close or two.
- **Extending `doc-links.test.sh`'s scan set into `milestones/`** to recover the ~17 paths the quick
  archive removes from coverage. Rejected here: the archive is excluded by design as historical, and
  D-04 forecloses guard growth this phase. Recorded as a **named residual**, not an open work item.

### Reviewed Todos (not folded)

- **`.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`**
  ("gsd-core defect 2 — `milestone_name` read path"). Matched on keywords only (`milestone`, `phase`).
  It is a standing monitor under the 2026-08-22 operator decision (gsd-core defects are not filed
  upstream), and concerns `getMilestoneInfo` scraping ROADMAP.md instead of reading STATE.md — nothing
  to do with archive policy. Stays pending.

</deferred>

---

*Phase: 91-planning-hygiene-archive-policy-execution*
*Context gathered: 2026-09-06*
