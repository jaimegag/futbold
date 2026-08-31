---
created: 2026-08-31T00:00:00.000Z
title: Milestone close archives phases but leaves quick tasks, seeds and research behind — everything finished should land under milestones/
area: tooling
resolves_phase: null
do_at: v4.4. Decide the policy first (what counts as "finished"), then fix the link-repointing that archival breaks — same failure mode doc-links.test.sh already guards for phases.
files:

  - .planning/quick/
  - .planning/seeds/
  - .planning/research/
  - .planning/STATE.md
  - scripts/__tests__/doc-links.test.sh

audit_acknowledged:
  milestone: v4.3
  at: 2026-08-31
---

## Problem

`/gsd-complete-milestone` archives **phase directories** under `.planning/milestones/vX.Y-phases/NN-*`
by default, and archives `ROADMAP.md` / `REQUIREMENTS.md` / the milestone audit alongside them. It
does **not** archive anything else finished. As of the v4.3 close (2026-08-31) the leftovers are:

| Directory | State at v4.3 close | Why it was skipped |
|-----------|---------------------|--------------------|
| `.planning/quick/` | 2 completed quick tasks (`260809-0rz`, `260823-d7k`) as **loose files**, not directories | Archival is opt-in (`--archive-quick`, default OFF) *and* only moves directories — it would have been a near no-op. No `vX.Y-quick/` exists under `milestones/` for any milestone to date. |
| `.planning/research/` | v4.0's five research docs, still live | Already copied to `milestones/v4.0-RESEARCH-*.md` at v4.0 close, but the originals were never removed — so the live dir now misrepresents which milestone it belongs to. v4.1–v4.3 ran without research. |
| `.planning/seeds/` | SEED-001, SEED-002, both dormant | Correct to keep live — a seed is *unstarted*, not finished. Listed here only to bound the policy. |
| `.planning/sketches/`, `.planning/ui-reviews/` | 4 UI-review screenshot dirs from phases 32/51/62 | complete-milestone.md says to clean these up ("binary assets, never archived"); it has never happened. |

The operator's framing (2026-08-31, at the v4.3 close): *"I feel we eventually want everything
finished to be archived under milestones."*

## Why it isn't just "flip --archive-quick on"

Two real obstacles, both of which the phase archival already hit and solved:

1. **Archival breaks live citations, in the same commit.** STATE.md's `### Quick Tasks Completed`
   table links each row at `./quick/<id>-SUMMARY.md`. Moving the files invalidates both links, and
   `doc-links.test.sh` gates exactly this — it is wired into `test-scripts` in both workflows, so
   an un-repointed archival reds CI. That suite's `SCAN_FILES` array does not currently need to
   change (STATE.md is already in scope), which is precisely why it would catch the breakage.

2. **There is no on-disk provenance for which milestone a quick task belongs to.**
   complete-milestone.md names this as a known limit: `--archive-quick` buckets *all* remaining
   `.planning/quick/*` into the completing milestone. Our two quick tasks both carry
   `after_phase:` and `milestone_context:` front matter, and `260823-d7k`'s says
   "between milestones — after the v4.2 close and before v4.3 was scoped" — so bucketing it into
   v4.3 would be defensible but not obviously right, and nothing enforces that a future one carries
   that front matter at all.

## Fix shape

1. **Write the policy down** — which of the five directories above are "finished" and archive, which
   stay live. Suggested split: `quick/` and `research/` archive; `seeds/` stays live (unstarted, and
   `/gsd-new-milestone` reads it to surface candidates); `ui-reviews/` screenshots get deleted, not
   archived, per complete-milestone.md's own instruction.

2. **Repoint STATE.md's Quick Tasks links as part of the archiving commit**, never after — the same
   ordering rule CLAUDE.md already states for the doc-link gate at milestone close.

3. **Retire `.planning/research/`'s stale v4.0 copy** — it is duplicated under
   `milestones/v4.0-RESEARCH-*.md` already, so this is a delete, not a move.

4. **Decide whether to fix `--archive-quick`'s loose-file blind spot upstream or work around it.**
   It only moves directories; our quick tasks are loose files, so the flag is inert here. Under the
   2026-08-22 operator decision, gsd-core defects are **monitor-only, not filed upstream** — so the
   realistic route is a local step in our close procedure, not a patch.

## Caution

Do not archive `seeds/`. A dormant seed is the mechanism by which `/gsd-new-milestone` surfaces
deferred work (SEED-002 exists *because* UX-F1 was converted at v4.3 scoping specifically to stay
visible). Archiving it would silently bury the thing it was created to keep in view.

## Evidence

- Skipped-by-default behavior and the no-provenance limit: `~/.claude/gsd-core/workflows/complete-milestone.md`,
  `archive_milestone` step ("Quick-task archival (opt-in — NOT symmetrical with phase archival, #2142)"
  and "Known limit (quick-task archival)").

- Screenshot cleanup instruction never executed: same file, `<archival_behavior>` item 8.
- Link-rot-at-archive-time as a proven failure mode: quick task `260823-d7k` (11 dead refs after the
  v4.2 archive) and the resulting CLAUDE.md doc-link-gate rule.

- v4.3 close decision to skip: operator answer at `/gsd-complete-milestone v4.3`, 2026-08-31.
