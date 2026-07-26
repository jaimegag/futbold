# Deferred Items — Phase 74

Out-of-scope discoveries logged during execution, per the executor's scope-boundary rule
(pre-existing issues unrelated to the current task/plan are logged here, not auto-fixed).

## 1. Stray repo-root `scratchpad/` directory (pre-existing, not created by this phase)

**Found during:** 74-05 Task 3 residue check.

Found `scratchpad/` at the repo root containing `roadmap_edit.txt`, `roadmap-patch.txt`,
`roadmap-plans.txt` (timestamps: 2026-07-25 18:22–18:50 — before this plan's execution began).
It is correctly gitignored (`git status --porcelain` shows nothing; `git status --porcelain
--ignored` shows `!! scratchpad/`), so it does not pollute version control, but it is exactly the
recurring stray-scratchpad problem CLAUDE.md documents as having recurred four times (Jul 2 / 8 /
13 / 22) — some earlier agent (likely a ROADMAP-editing subagent from Phase 71–74 planning) wrote
buffer files there and never cleaned up.

**Not deleted by this executor.** Per the destructive-git/scratch-file rule ("Only ever rm a path
you created in this session — never a pre-existing directory you did not write"), this executor
left it untouched. Recommend a human or a future session clean up
`/Users/jaime/workspace/futbold/scratchpad/` directly (it is safe to delete — all three files are
plain-text ROADMAP edit buffers, already gitignored, superseded by the committed ROADMAP.md).

## 2. Stray `railway-export-*.sql` dump files at repo root (pre-existing, not created by this phase)

**Found during:** 74-05 Task 3 residue check.

`railway-export-20260611.sql` and `railway-export-20260619.sql` exist at the repo root, dated
well before Phase 74 (June 2026). They are gitignored and untracked
(`git check-ignore -v` confirms both match `.gitignore:38:railway-export-*.sql`). This is the
same pre-existing debris already documented in `74-04-SUMMARY.md`'s Deviations section — not
created by this test (which always runs the exporter from a `mktemp -d` workdir, never the repo
CWD) and left alone because deleting another session's real local export dumps is outside this
executor's authority to judge as safe to discard.

Confirmed no *new* dump files were added by this plan's two full integration-test runs (file
count and both timestamps unchanged before/after).
