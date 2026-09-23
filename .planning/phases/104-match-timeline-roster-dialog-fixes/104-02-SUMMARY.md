---
phase: 104-match-timeline-roster-dialog-fixes
plan: 02
subsystem: ui
tags: [react, radix-dialog, roster, player-detail, diagnosis]

requires: []
provides: ["ROST-12 diagnosis: PlayerForm dialog close paths are Radix-correct"]
affects: [104-02]

actuals:
  tokens: 3900
  tasks: 3
  commits: 1
  plan_head_before: fcdd8b13aeaba08c7b8621b96be6922fd826eab3

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - .planning/todos/completed/2026-09-22-playerform-dialog-remains-mounted-after-close.md

key-decisions:
  - "D-12 applied: every D-11 case's post-commit reading shows data-state=closed and, >=1.2s later, no [role=dialog] node at all — expected Radix Presence exit-animation behaviour, not a defect. No frontend source file changed."
  - "Same-tick pre-React-commit probe reads (labelled A0) that showed data-state=open were excluded from the D-13 trigger condition as a testing-methodology artifact of React 18 automatic batching, not evidence of a stuck-open dialog — documented in the todo's Diagnosis section with the reasoning spelled out."

requirements-completed: [ROST-12]

coverage:
  - requirement: ROST-12
    proof: "Six-case real-browser data-state/visibility readings recorded in the todo's Diagnosis section; all six show data-state=closed post-commit and full unmount >=1.2s later; todo moved to .planning/todos/completed/ per D-12."

duration: ~25min (Task 1) + checkpoint window (Task 2) + ~20min (Task 3)
completed: 2026-09-23
status: complete
---

# Phase 104 Plan 02: ROST-12 Dialog Diagnosis Summary

**Diagnosed the Phase 100 "PlayerForm dialog stayed mounted after close" observation with real
Radix `data-state` readings for all five D-11 cases (six rows including the idempotency re-run) —
every case is expected Radix Presence exit-animation behaviour, not a defect. No frontend code
changed; the todo is closed with its evidence, and ROST-12 is complete.**

## Performance

- **Tasks completed:** 3 of 3
- **Files modified:** 1 (`.planning/todos/.../2026-09-22-playerform-dialog-remains-mounted-after-close.md`, moved pending → completed with a Diagnosis section appended)
- **Commits:** 1

## Task 1 — Dev environment + static reading

Both dev servers were reused (this session's own pre-existing background shells; frontend `:5173`
served 200 with a clean process environment — `grep -c VITE_` returned 0 — and backend `:8080`
answered `401` on `/api/auth/me`, a healthy unauthenticated response). Every `PlayerForm` close path
was re-derived against the current tree (commit `fcdd8b13`) and matched the plan's `<interfaces>`
citations exactly, with two off-by-one line corrections noted (Cancel's `onClick`/`disabled` sit on
`PlayerForm.tsx:181` specifically, not the 181-183 range; `PlayerDetailPage`'s `PlayerForm` mount
starts at line 223, not 222, since 222 is the wrapping fragment). Confirmed: the reset effect's deps
include `open` (`PlayerForm.tsx:60`), Cancel is `disabled={isPending}` (the concurrency-edge guard),
and the installed `@radix-ui/react-presence@1.1.6` waits on `animationend`
(`dist/index.mjs:98`) before unmounting a node carrying `dialog.tsx`'s `data-[state=closed]:animate-out
duration-200` exit classes. No repository changes; full detail preserved in this SUMMARY's earlier
"ROST-12 static reading" section (superseded by this finalized version — see git history if the
verbatim Task 1 text is needed).

## Task 2 — Real-browser D-11 readings (checkpoint:human-action)

The orchestrator drove all five D-11 cases (C1, C2, C2-repeat, C3, C4, C5 — six rows) in Chrome via
Claude-in-Chrome, logged in as the manager, 1280×723, tab kept in the foreground for every reading
(`document.visibilityState === "visible"` throughout — an initial backgrounded check was corrected
before any reading was taken). Two readings were captured per case (A immediately after close, B
≥1.2s later), plus the C2-repeat Name-empty-on-reopen note and the C1 probe-player DELETE cleanup
(204, confirmed gone from `/roster`). No `Deactivate` or `Delete` row action was clicked. Full
per-case data is preserved verbatim in the todo's Diagnosis section (see below).

**Task 2 response validated against the plan's acceptance criteria before Task 3 began:** all six
required rows present, each with both a Reading A and a Reading B; the probe player removal and its
204 status recorded; no Deactivate/Delete driven by automation; no real player's fields changed
(C5's before/after `GET /api/players/16` were byte-identical). One methodology nuance was disclosed
by the response itself and resolved before applying the D-12/D-13 rule (see "D-12/D-13 rule
application" below): the first C2 attempt captured only a same-tick, pre-React-commit reading (A0);
it was re-run (C2-rerun) to also capture the post-commit next-frame reading, and that re-run's data
is what is recorded as the canonical "C2" row in the Diagnosis section and in this SUMMARY, since it
is the complete, correctly-captured version of the same case (identical results to C2-repeat).

## Task 3 — D-12/D-13 disposition

### D-12/D-13 rule application

The plan's rule (Task 3, action step 1): D-13 applies if any reading B shows an open/visible
dialog, a present overlay, or blocked pointer events, **or** if any reading A *taken after the close
handler ran* shows `data-state="open"`. D-12 applies otherwise, with a node present at
`data-state="closed"` in reading A (the exit animation) being explicit D-12 evidence, not a defect.

**How the A0 same-tick readings were treated, and why:** for every Cancel case, the response
distinguished two "A" sub-readings — **A0**, probed synchronously in the same JS task immediately
after `cancelButton.click()` (before React had committed the `onClose`/`setFormOpen(false)`/
`setEditOpen(false)` state update — React 18's automatic batching defers even a plain DOM
`click()`'s triggered re-render out of the synchronous call stack), and **A**, probed one
`requestAnimationFrame` later, i.e. the first frame *after* the close handler's render had actually
committed. A0 read `data-state="open"` (with the overlay `"open"` and `bodyPointerEvents:"none"`) on
every Cancel case; A (post-commit) read `data-state="closed"` on every single case, with no
exception. I treated A0 as **not** "a reading A taken after the close handler ran" in the sense the
rule means — the close handler's *effect* had not yet rendered into the DOM at A0's sample point, so
a same-tick pre-commit read cannot evidence whether the dialog actually closed. This is standard
React 18 batching behaviour for any application, not something `PlayerForm` or its call sites
control or could plausibly "fix" (there is no application-level code change that makes a
same-tick DOM read observe a commit that has not happened yet), and it matches the plan's own
framing: the predicted "~200ms `data-state=closed` exit-animation window" only makes sense once the
state flip has actually rendered. The post-commit **A** reading is therefore the one that decides
the rule, and it is `closed` in all six cases. Reading B (≥1.2s later) shows the dialog fully
unmounted — no `[role=dialog]` node, no overlay, `bodyPointerEvents` unset — in all six cases, with
no exception. **No reading, once same-tick pre-render artifacts are excluded, showed an open or
visible dialog at any point.** D-12 therefore applies: expected Radix behaviour, not a defect. Full
reasoning is written into the todo's Diagnosis section for anyone auditing this call later.

### D-12 branch executed

- Appended a "## Diagnosis — Phase 104 (ROST-12)" section to
  `.planning/todos/pending/2026-09-22-playerform-dialog-remains-mounted-after-close.md`, holding:
  the environment line, the six-row readings table, the Name-empty-on-reopen note, the C5
  data-integrity check, the probe-cleanup line, the methodology note above (verbatim), the
  static-reading summary with file:line citations, the Radix Presence mechanism with installed
  versions, and a `Verdict: expected Radix behaviour, not a defect (D-12)` line.
- Moved the todo to `.planning/todos/completed/` with `git mv`, in the same commit as the Diagnosis
  edit.
- **No file under `frontend/` was touched.** Confirmed:
  `git diff --stat 863e7b53b2066e0f917d2d48d406bdac189eeceb -- frontend/src/features/roster
  frontend/src/features/player-detail` prints nothing.

### Frontend gate (run per plan step 5, even though no frontend file changed)

- `npm run lint` — clean, no errors.
- `npm run test` — **44 test files, 523 tests, all passed** (single default-parallelism run; no
  `--no-file-parallelism` fallback needed).
- `npm run build` — `tsc -b && vite build` succeeded, 2,378 modules transformed, no `error TS`.

### Human-check (Task 3 `<verify>`)

Not applicable — no code changed (D-12 branch). Recorded per the plan's instruction to skip this
check under D-12.

## Task Commits

| Task | Commit | Message |
|------|--------|---------|
| 3 | `76778209` | `docs(phase-104): close ROST-12 with data-state evidence` |

`git show --stat HEAD` confirmed the commit records the pending→completed move (55 lines removed
from the old path, 136 lines added at the new path — the Diagnosis section plus the unchanged body),
not an add alone.

## Files Created/Modified

- `.planning/todos/completed/2026-09-22-playerform-dialog-remains-mounted-after-close.md` (moved
  from `pending/`, Diagnosis section appended). No `frontend/` file touched.

## Decisions Made

- **D-12 applied.** See "D-12/D-13 rule application" above for the full reasoning, including how the
  A0 same-tick readings were excluded from the trigger condition and why that exclusion is
  principled rather than convenient.

## Deviations from Plan

None (Rules 1-3). One judgment call, made per the plan's own instruction to choose the branch "by
rule, not by impression": treating the A0 same-tick pre-commit readings as outside the scope of
"reading A taken after the close handler ran," documented in full above and in the todo itself
rather than silently applied.

## Issues Encountered

None.

## Known Stubs

None.

## Threat Flags

None — this plan touched no new surface; see the plan's `<threat_model>` (T-104-03, T-104-04,
T-104-05, all `mitigate`, all satisfied: the probe player was deleted via API, no
Deactivate/Delete action was driven by automation, and no frontend file was speculatively changed).

## Self-Check: PASSED

- `FOUND: .planning/todos/completed/2026-09-22-playerform-dialog-remains-mounted-after-close.md`
  (confirmed present; `pending/` copy confirmed absent).
- `FOUND: 76778209` (`git log --oneline --all | grep 76778209` matches).
- Diagnosis section verified present with `grep -c '^Verdict: '` → 1, and the six-row table with
  `grep -cE '^\| C[1-5]'` → 6.

---
*Phase: 104-match-timeline-roster-dialog-fixes*
*Status: COMPLETE*
