---
phase: 113-readme-claude-md-docs-refresh
plan: 03
subsystem: docs
tags: [readme, screenshots, teardown, clean-worktree-gate]
requires: [113-01, 113-02]
provides:
  - README Screenshots row 3 (Match Timeline | Pitch View) committed with the six approved images
  - Clean-checkout doc-suite gate (SC-5) and phase-scope proof (D-06, D-22)
  - Teardown to pre-phase runtime state (D-21, SC-4)
affects: []
tech-stack:
  added: []
  patterns: []
key-files:
  created: [docs/images/match-timeline.png, docs/images/pitch-view.png]
  modified: [README.md, docs/images/roster.png, docs/images/global-stats.png, docs/images/player-card.png, docs/images/match-view.png]
key-decisions:
  - "Plan executed inline by the orchestrator, because Task 3 restarts long-lived dev servers"
  - "Restored dev servers detached with nohup, so the session's 2h background limit cannot kill them"
requirements-completed: [DOC-19, DOC-20]
duration: ~10min
completed: 2026-10-01
status: complete
actuals:
  tasks: 3
  commits: 1
---

# Phase 113 Plan 03: Commit, Clean-Checkout Gate and Teardown Summary

The six operator-approved screenshots and README Screenshots row 3 landed in one replace-forward commit. A clean checkout of HEAD passes all three doc suites. The machine is back in its pre-phase state: no `futbold_demo`, no demo server, no env override, and the normal dev servers are running.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | README row 3 plus six images, one commit | see `git log --grep 'docs(113-03): retake'` | README.md, docs/images/*.png (6) |
| 2 | Clean-worktree gate and scope diff | none (read-only) | — |
| 3 | Teardown | none (runtime state) | — |

## Task 1: grid commit

Precondition:
- 113-01-SUMMARY records the operator approval "approved".
- The porcelain status of docs/images/ was the four retakes modified and the two new images untracked, with nothing staged.
- Sizes were re-checked on disk: roster 2748x1664, global-stats 2056x1906, player-card 754x986, match-view 2722x1890, match-timeline 1480x688, pitch-view 754x1192.

Pre-commit fast check on the working tree: `seed-demo.test.sh` gave `Results: 55 passed, 0 failed`, and `doc-links.test.sh` gave `Results: 6 passed, 0 failed`.

`git show --stat HEAD` (the grid commit):

```
 README.md                      |   4 ++++
 docs/images/global-stats.png   | Bin 156199 -> 286956 bytes
 docs/images/match-timeline.png | Bin 0 -> 81870 bytes
 docs/images/match-view.png     | Bin 162709 -> 303554 bytes
 docs/images/pitch-view.png     | Bin 0 -> 59319 bytes
 docs/images/player-card.png    | Bin 353318 -> 443526 bytes
 docs/images/roster.png         | Bin 351114 -> 333469 bytes
 7 files changed, 4 insertions(+)
```

GRID_COMMIT_OK printed. No seed deviation (113-01 chose a player switch over a seed edit), so `scripts/seed-demo.sql` is not in the commit. D-05: no push, no amend and no history rewrite.

## Task 2: clean-worktree gate (SC-5) and scope

The run used a detached throwaway worktree at HEAD under `mktemp -d`, removed afterwards with `git worktree remove --force`:

```
Results: 6 passed, 0 failed|Results: 11 passed, 0 failed|Results: 55 passed, 0 failed
```

The empty mktemp parent was removed with `rmdir` on its literal path. A first attempt that used `rmdir "$P"` was blocked by the safety check before anything ran, and was re-issued with a literal path.

Phase-scope diff, `git diff --name-only eb37aeb1… HEAD -- . ':(exclude).planning'`:

```
CLAUDE.md
README.md
docs/images/global-stats.png
docs/images/match-timeline.png
docs/images/match-view.png
docs/images/pitch-view.png
docs/images/player-card.png
docs/images/roster.png
```

No `arch-*.png` (D-06) and no `frontend/` or `backend/` path (D-22), so the frontend gate does not apply. `git worktree list` shows the main checkout only. SCOPE_OK printed.

## Task 3: teardown (D-21, SC-4)

- **Demo stack:** already stopped, because the session's 2h background limit killed it. No listener was on :8080 or :5173 at the start of the teardown.
- **Demo database:** `dropdb futbold_demo` succeeded. `psql -l | grep -c futbold_demo` prints 0, and `futbold` is still listed.
- **Normal dev servers:** restored as recorded. `mvn spring-boot:run` from `backend/` and `npm run dev` from `frontend/`, with no prefixes.
  - :8080 `/api/auth/me` returns 401 and :5173 `/` returns 200.
  - Both listeners carry 0 SPRING_/VITE_ environment tokens.
  - **Change in how they run:** the originals were children of login zsh shells. The restored ones are `nohup`-detached agent processes, logging to `local/devserver-backend.log` and `local/devserver-frontend.log` (gitignored).
- **Shell environment:** `env | grep -cE '^(VITE_|SPRING_)'` prints 0.
- **Frontend dotfiles:** the diff against the pre-phase listing is **empty**, so the local env file's size and mtime are unchanged. The file was never read.
- **Removed:**
  - `local/phase113/` (pre-phase-servers.txt, frontend-dotfiles-before.txt, cj.txt);
  - session-scratchpad capture helpers (`cap.sh`, `winid`, `wins.swift`, `rows`, `stitch` and their `.swift` sources);
  - raw captures (`raw-*.png`, `old-roster.png`, `seam.png`);
  - demo server logs (`demo-*.log`);
  - the Claude-in-Chrome tab used for capture.

TEARDOWN_OK and RESTORED_OK printed.

## Deviations

1. **Run inline, not by a gsd-executor subagent.** Task 3 starts long-lived dev servers, and anything a subagent starts in the background ends when that subagent does.
2. **Restored servers are nohup-detached** instead of session background shells. That way the 2h limit cannot stop them, which is what it did to the demo stack twice in this phase.

## Self-Check: PASSED
