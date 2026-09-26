---
phase: 106-match-timeline-substitution-accessibility-refactor
plan: 02
subsystem: ui
tags: [browser-verification, claude-in-chrome, accessibility, aria-live]

# Dependency graph
requires:
  - phase: 106-match-timeline-substitution-accessibility-refactor (plan 01)
    provides: unified TimelineMessage render path and the polite role=status live region in checkboxRow
provides:
  - "Real-browser evidence (proven 1280px and 390px viewports) that the substitutions-only, toggle-off state reads correctly beside the checkbox row (MATCH-14, SC-3)"
  - "Real-browser evidence for the MATCH-13 live region: '2 substitutions hidden' while hidden, '' while shown, 1x1 px"
affects: []

# Actuals (#2632)
actuals:
  tasks: 2
  commits: 1

tech-stack:
  added: []
  patterns:
    - "Same-origin iframe harness (Phase 92-04) for a measured CSS viewport; innerWidth and matchMedia are read inside the frame"

key-files:
  created:
    - .planning/phases/106-match-timeline-substitution-accessibility-refactor/106-02-SUMMARY.md
  modified: []

key-decisions:
  - "Ran inline in the orchestrator session, not in a gsd-executor subagent: the plan needs the Claude-in-Chrome tools, and gsd-executor doesn't have them. The plan's precondition says to halt rather than use another browser path, so the plan went to a session that has the tools."
  - "Unchecked the toggle with a programmatic click on #show-substitutions in the frame's document, not a real pointer click"

requirements-completed: [MATCH-14]
---

# Phase 106 Plan 02: MATCH-14 real-browser check — Summary

**The substitutions-only, toggle-off state is confirmed at measured 1280px and 390px viewports on
throwaway match "ZZ throwaway 106". The throwaway was then deleted through the API, and the
local database's per-match event counts match the pre-seed snapshot exactly.**

## Environment

- Database: `futbold` on localhost:5432. The backend has no `SPRING_DATASOURCE_URL` override
  (checked on the live :8080 process).
- Servers: both were already running (backend :8080, frontend :5173) and were reused. This plan
  started none and stopped none.
- Browser session was already signed in as the manager. No authentication gate was needed.
- Idempotency pre-check: 0 leftover 'ZZ throwaway 106' matches before seeding.

## Seed (D-10)

- Created through the `/matches` "Add match" dialog: tournament id **7**, date 2026-09-24,
  opponent exactly `ZZ throwaway 106`. The new match id is **36**, and psql confirmed its opponent
  before any event was edited.
- "Edit events" / "Save events" were used on `/matches/36` only. Two SUBSTITUTION rows were saved:
  - Event 643: minute 41, on = player 16, off = player 22
  - Event 644: minute 53, off = player 23, on = null (OUT-only)
- Verify gate: `2|0` (2 events, 0 non-SUBSTITUTION). Match count for the throwaway was 1.

## 1280px (route: same-origin iframe harness, width 1280px, height 900px)

| Check | Result |
|---|---|
| frame `innerWidth` | **1280** (the outer tab was 1728, so no scaling was needed) |
| `matchMedia('(max-width: 767px)')` | **false** |
| toggle | `aria-checked` true → **false** (programmatic click in frame) |
| label | `Show substitutions (2)` |
| hidden-only `<p>` exact-equality match | **found**. Text is `Only substitutions recorded — they're hidden.` (U+2014, U+0027) |
| row rect | top 704, bottom 720, left 280, width 720 |
| message rect | top 732, left 280, width 720, height 20. It sits below the row (732 ≥ 720), left delta **0px**, 1 line |
| message clipping | scrollWidth 720 ≤ clientWidth 720, **not clipped** |
| document overflow | scrollWidth 1280 ≤ innerWidth 1280, **no horizontal overflow** |
| listitems in timeline wrapper | **0** |
| live region `[role=status][aria-live=polite]` | textContent exactly **`2 substitutions hidden`**, rect **1×1 px** |
| screenshot | `local/106-evidence/1280-toggle-off.jpg` |

## 390px (route: fresh same-origin iframe harness, width 390px, height 844px)

| Check | Result |
|---|---|
| fresh mount | `aria-checked` true, 2 listitems (substitutions shown by default) |
| frame `innerWidth` | **390** |
| `matchMedia('(max-width: 767px)')` | **true** |
| toggle | `aria-checked` true → **false** (programmatic click in frame) |
| label | `Show substitutions (2)` |
| hidden-only `<p>` exact-equality match | **found**, same exact text |
| row rect | top 628, bottom 644, left 16, width 358 |
| message rect | top 656, left 16, width 358, height 20. It sits below the row, left delta **0px**, **1 line** (line-height 20px, so no wrap at this width) |
| message clipping | scrollWidth 358 ≤ clientWidth 358, **not clipped** |
| document overflow | scrollWidth 390 ≤ innerWidth 390, **no horizontal overflow** |
| listitems in timeline wrapper | **0** |
| live region | textContent exactly **`2 substitutions hidden`**, rect **1×1 px** |
| re-check (D-07) | after re-checking: `aria-checked` true, **2 listitems** reappear, region textContent **`""`**, same node still connected |
| screenshot | `local/106-evidence/390-toggle-off.jpg` |

## Cleanup (D-11)

- `GET /api/matches/36` → opponent `ZZ throwaway 106` (confirmed before deleting)
- `DELETE /api/matches/36` → **204**
- `GET /api/matches/36` → **404**. `GET /api/matches/36/events` → **404**
- `GET /api/matches`: id 36 is **absent** (8 matches, the baseline)
- `/matches` list page: no row reads 'ZZ throwaway 106'
- psql `count(*) where opponent = 'ZZ throwaway 106'` → **0**
- Per-match event-count snapshot (post-cleanup vs `local/106-match-event-counts-before.txt`):
  **identical**. The snapshot file is deleted after this SUMMARY was written.
- `git status --porcelain -- frontend backend`: empty. No untracked, unignored image in the repo.

## Evidence files — delete after UAT

`local/106-evidence/1280-toggle-off.jpg` and `local/106-evidence/390-toggle-off.jpg` are
gitignored (`git check-ignore` confirms). They show real roster names, who are minors, so they
must never be committed.

## Deviations

- **Executed inline rather than by a gsd-executor subagent.** The plan requires Claude-in-Chrome.
  The executor agent type does not have those tools, and the plan says to halt rather than use
  another browser path. No scope change came from this.
- Row 1's "Off" player differed from the first one clicked, because of dropdown re-render timing.
  Any roster player satisfies the plan, so no correction was needed.

## Self-Check: PASSED
