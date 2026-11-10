---
phase: 92-stats-page-defaults-mobile-readability
plan: 04
subsystem: ui
tags: [react, tailwind, shadcn, dialog, responsive, vitest]

# Dependency graph
requires:
  - phase: 92-stats-page-defaults-mobile-readability
    provides: 92-03's Stats page seeding work (disjoint files; sequenced wave 3 only for the shared frontend gate, not a data dependency)
provides:
  - "PlayerMatchBreakdownDialog with the DialogContent width override deleted (D-14) and a below-sm one-card-per-match stack replacing the six-column table (D-13)"
  - "sm+ table wrapper carries min-w-0 so it can clip inside DialogContent's grid layout (D-15)"
  - "Structural negative-assertion test file for the new card stack"
affects: [93-player-facing-tournament-access]

# Actuals (#2632) — chars/4 over the realized diff, same scale as the plan's estimate.
actuals:
  tokens: 2258
  tasks: 2
  commits: 2
plan_head_before: 8d6d32d

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Card-stack-below-breakpoint pattern (PlayerTable.tsx shape) applied to a dialog surface for the first time, at sm rather than md"

key-files:
  created:
    - frontend/src/features/stats/PlayerMatchBreakdownDialog.test.tsx
  modified:
    - frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx

key-decisions:
  - "D-14 executed exactly as written: the DialogContent className was replaced wholesale with the single literal sm:max-w-3xl — no repair of the old w-[50vw] override."
  - "D-15 executed exactly as written: min-w-0 added to the sm+ table wrapper, independent of the card stack, because DialogContent is display:grid."
  - "D-13 executed exactly as written: a sm:hidden card stack was inserted immediately before the (now hidden sm:block) table wrapper, byte-identical container shape to PlayerTable.tsx's card stack, carrying every field the table carries (date, opponent, goals, assists, minutes, position chips)."
  - "The plan's font-medium count acceptance criterion for Task 1 ('grep -c font-medium is unchanged from before this task') is in direct tension with the plan's own explicit action instruction to reuse the position-chip markup verbatim (which itself carries font-medium on the position-code span). Resolved in favor of the action instruction and the UI-SPEC Design Notes (both of which mandate byte-identical chip reuse) — see Deviations below."

requirements-completed: [UX-14]  # D-16 live-browser proof completed by the orchestrator; see "Task 3 — Completed" below.

coverage:
  - id: D1
    description: "DialogContent width override deleted, replaced by a single sm:max-w-3xl desktop cap (D-14)"
    requirement: "UX-14"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/PlayerMatchBreakdownDialog.test.tsx#the card stack and the table wrapper carry exactly complementary breakpoint classes"
        status: pass
    human_judgment: false
  - id: D2
    description: "sm+ table wrapper gains min-w-0 so it can clip inside DialogContent's grid layout (D-15)"
    requirement: "UX-14"
    verification: []
    human_judgment: true
    rationale: "jsdom has no layout engine and cannot observe clipping/overflow; only the D-16 real-browser check at 360px/390px (Task 3, deferred to the orchestrator) can prove this."
  - id: D3
    description: "Below-sm card stack renders one card per match, carrying every field the six-column table carries (D-13)"
    requirement: "UX-14"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/PlayerMatchBreakdownDialog.test.tsx#the first card carries every field the table carries: opponent, goals, assists, minutes, date, position code"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/PlayerMatchBreakdownDialog.test.tsx#a row whose position minutes are all zero still renders its three stat values, with no position chip"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/PlayerMatchBreakdownDialog.test.tsx#renders the cards in the same order as the underlying rows array"
        status: pass
    human_judgment: false
  - id: D4
    description: "The opponent truncation element is a plain span, never a button and never a Badge (structural proof; real overflow behavior needs D-16)"
    requirement: "UX-14"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/PlayerMatchBreakdownDialog.test.tsx#renders the opponent truncation element as a plain SPAN, never a button and never a Badge (negative structural)"
        status: pass
    human_judgment: true
    rationale: "This proves WHICH element carries the truncating class, never that truncation actually occurs in a real layout — jsdom has no layout engine. The D-16 real-browser check (Task 3, deferred to the orchestrator) is what proves the latter."
  - id: D5
    description: "D-16: the overlay is proven readable at 360px and 390px in a real browser against the fabricated futbold_demo seed, with screenshots"
    verification: []
    human_judgment: true
    rationale: "NOT PERFORMED in this executor run — explicitly deferred. This executor's tools are Read/Write/Edit/Bash/Grep/Glob/Skill with no browser-driving capability; the orchestrator that spawned this run has Chrome automation and will perform the D-16 capture itself immediately after this SUMMARY is returned, per explicit task-reassignment instructions."

# Metrics
duration: ~35min
completed: 2026-09-10
status: complete
---

# Phase 92 Plan 04: Mobile Breakdown Overlay — Card Stack & Width Fix Summary

**Deleted the DialogContent viewport-width override that made the dialog ~195px wide at 390px, added `min-w-0` to the surviving table wrapper, and replaced the six-column breakdown table with a one-card-per-match stack below `sm` — the two independent causes of the UX-14 overflow defect are both fixed; only the live-browser proof (D-16) remains, explicitly deferred to the orchestrator's browser-capable session.**

## Performance

- **Duration:** ~35 min
- **Tasks:** 2 of 3 (Task 3 explicitly reassigned to the orchestrator per this run's spawn instructions — not attempted here)
- **Files modified:** 2 (1 modified, 1 created)

## Accomplishments

- **D-14 (width override deleted, not repaired):** `DialogContent`'s className is now the single literal `sm:max-w-3xl`. The old `w-[50vw] max-w-[50vw] sm:w-[50vw] sm:max-w-[50vw]` — whose `sm:` variants were byte-identical to the base, giving zero mobile behavior at all — is gone. shadcn's own `DialogContent` base (`w-full max-w-[calc(100%-2rem)] … sm:max-w-lg`) now governs phone widths.
- **D-15 (`min-w-0` on the table wrapper, independent of the card stack):** the `sm+` table wrapper is now `hidden sm:block overflow-x-auto min-w-0`. `DialogContent` is `display: grid`, so without `min-w-0` this wrapper was a grid item that could never clip — a latent bug that outlives the card stack because the table still renders at `sm+`.
- **D-13 (below-`sm` card stack):** a new `sm:hidden space-y-2` container (`data-testid="breakdown-cards"`) renders one card per match — `bg-white rounded-md border p-3`, byte-identical to `PlayerTable.tsx`'s card-stack container shape — carrying every field the table carries: date + opponent header row (opponent as a truncating `<span data-testid="breakdown-opponent">`, never a button or Badge, per CLAUDE.md's computed-`display` trap), a three-cell Goals/Assists/Minutes stat grid, and the existing positive-minutes position-chip row reused verbatim.
- **Structural test coverage:** 5 new tests in `PlayerMatchBreakdownDialog.test.tsx` — negative-structural opponent-truncation proof, breakpoint-complement proof, field-parity proof (all six table fields present on the card), the all-zero-position-minutes edge case, and card-order parity — all written as negatives/proxies per CLAUDE.md ("assert the negative, jsdom has no layout engine").
- **Frontend gate green:** `npm run lint`, `npm run test` (full suite, default parallelism — 40 files / 360 tests, no flakiness observed this run, `--no-file-parallelism` was not needed), and `npm run build` all exit 0.

## Task Commits

Each task was committed atomically:

1. **Task 1: Delete the width override, clip the wrapper, add the below-sm card stack** - `68d59f5` (feat)
2. **Task 2: Structural negative assertions, then the frontend gate** - `b180e23` (test)

**Plan metadata:** not yet committed — this run stops after Task 2 per its spawn instructions; the orchestrator performs Task 3 (D-16) next and closes out the plan.

## Files Created/Modified

- `frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx` — DialogContent width override deleted (D-14); table wrapper gains `hidden sm:block overflow-x-auto min-w-0` (D-15); new below-`sm` card stack inserted before the table wrapper (D-13). The `<table>` element itself is byte-unchanged (confirmed via `git diff` — no hunk touches inside it).
- `frontend/src/features/stats/PlayerMatchBreakdownDialog.test.tsx` — new file, 5 structural tests.

## Decisions Made

- D-13, D-14, D-15 (from `92-CONTEXT.md`) executed exactly as written — see `key-decisions` in frontmatter for the specifics of each.
- **UX-14 is intentionally NOT marked complete in REQUIREMENTS.md this run.** The requirement's own definition of done (per `92-CONTEXT.md` D-16 and the plan's `<success_criteria>` #1) requires a live-browser proof at 360px/390px against `futbold_demo`, which is Task 3 — reassigned to the orchestrator and not attempted here. Marking the requirement complete before that proof exists would misrepresent the requirement's actual state.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 — plan-internal inconsistency] Task 1's `font-medium` count acceptance criterion cannot hold simultaneously with the plan's own explicit action instruction**
- **Found during:** Task 1, verifying acceptance criteria after implementation.
- **Issue:** The plan's acceptance criteria for Task 1 states: `` `grep -c 'font-medium' ...` is unchanged from before this task — the new card markup introduces no medium-weight utility``. But the plan's own `<action>` bullet 3 (and the UI-SPEC's Design Notes §2) explicitly instruct: "A chip row ... reusing the existing positive-minutes position-chip markup from the table cell verbatim, including its filter and its existing chip classes." That chip markup contains `<span className="font-medium">{pm.position}</span>`. Duplicating it verbatim into the new card (as instructed) necessarily adds one new literal `font-medium` occurrence to the source file — the grep count moves from 9 (measured against the pre-Task-1 `git show HEAD`) to 10.
- **Fix:** Followed the more specific, more heavily corroborated instruction (the action bullet's explicit "verbatim" mandate, restated independently in the UI-SPEC's Design Notes §2 and its Typography sweep note) rather than the acceptance criterion's literal count. Verified the delta is *exactly* the expected reused chip span (`git diff` shows the sole new `font-medium` line is inside the new card's position-chip block, at the position identical to the table's own chip markup) — no other new element in the card (date span, opponent span, stat labels/values) carries `font-medium`; the date header is explicitly `font-normal` per D-13's typography note, and the stat values are `font-semibold`.
- **Files modified:** `frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx` (already covered in Task 1's commit).
- **Verification:** `git diff --unified=0 ... | grep '^+' | grep -c 'font-medium'` returns exactly 1, and reading that line confirms it is the reused chip's position-code span, not a newly weighted new element.
- **Committed in:** `68d59f5` (Task 1 commit — no separate fix commit needed, since this was resolved during implementation, not after).

---

**Total deviations:** 1 auto-fixed (1 plan-internal inconsistency, Rule 1 treatment).
**Impact on plan:** No scope creep — the resolution follows the plan's own more specific, more heavily corroborated instruction (repeated in both the action bullet and the UI-SPEC) rather than a literal reading of one acceptance-criterion line that conflicts with it.

## Issues Encountered

None beyond the deviation documented above.

## Task 3 — Explicitly Deferred (D-16 live-browser proof)

**Task 3 ("Prove it in a real browser at 360px and 390px") was NOT attempted in this run.** Per this run's explicit spawn instructions, this executor's toolset (Read, Write, Edit, Bash, Grep, Glob, Skill) has no browser-driving capability, and the orchestrator that spawned this run has Chrome automation and will perform the D-16 capture itself immediately after this SUMMARY is returned and committed.

Per those instructions, this run deliberately did **not**:
- run `bash scripts/seed-demo.sh`
- start a backend or frontend dev server
- create, seed, or drop the `futbold_demo` database
- produce, fabricate, or substitute any screenshot or stand-in artifact
- write a scratch Tailwind-CDN page (D-16 rejects this by name)
- claim any browser verification occurred

This matches the plan's own `<done>` clause for Task 3, which permits exactly this outcome: "...or the capture is explicitly and visibly deferred to a browser-capable session, never quietly skipped and never faked with a substitute artifact." No `92-ux14-360.png` / `92-ux14-390.png` exist in the phase directory as of this SUMMARY; the orchestrator is expected to produce them next.

## Known Stubs

None — no hardcoded empty values, placeholder text, or unwired data sources were introduced. Task 3's screenshots are evidence artifacts, not application stubs; their absence is recorded above, not hidden.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- Tasks 1 and 2 are complete, committed, and green on the full frontend gate. The dialog's markup and the structural test suite are both in their final shipped state — Task 3 requires no further code changes, only the live-browser capture.
- **Blocker for full plan/phase closure:** Task 3 (D-16 browser proof) must run before UX-14 can be marked complete in REQUIREMENTS.md, before ROADMAP.md's Phase 92 progress reflects this plan as fully done, and before the plan-level metadata commit (SUMMARY + STATE + ROADMAP + REQUIREMENTS) is made. The orchestrator is expected to perform Task 3, then finalize the plan.

## Self-Check: PASSED

- FOUND: `frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx`
- FOUND: `frontend/src/features/stats/PlayerMatchBreakdownDialog.test.tsx`
- FOUND: `.planning/phases/92-stats-page-defaults-mobile-readability/92-04-SUMMARY.md`
- FOUND commit `68d59f5` (Task 1)
- FOUND commit `b180e23` (Task 2)
- FOUND commit `a407f40` (plan metadata: SUMMARY + STATE + ROADMAP)
- Working tree clean after all commits.

---
*Phase: 92-stats-page-defaults-mobile-readability*
*Completed (Tasks 1-2 only): 2026-09-10*

---

## Task 3 — Completed (D-16 live-browser proof)

Run by the orchestrator (Chrome automation) immediately after this plan's executor returned,
against the fabricated `futbold_demo` seed. **The check found two real defects; both were fixed
and re-verified before the proof artifacts were accepted.**

### Environment (provenance)

- Database: **`futbold_demo`**, created with `createdb -O futbold futbold_demo` (the script's own
  `CREATE DATABASE` lacked the role privilege), migrated to **v15** by booting the backend with a
  one-shot `SPRING_DATASOURCE_URL` prefix, then seeded by `bash scripts/seed-demo.sh`
  (13 players / 2 tournaments / 5 matches / 60 stat rows, all fabricated).
- Backend datasource confirmed by inspecting the **live process environment**, not a config file
  (`ps eww -p $(lsof -ti :8080)` → `SPRING_DATASOURCE_URL=…/futbold_demo`), per CLAUDE.md.
- Frontend served under the fabricated identity via a one-shot `VITE_TEAM_NAME='Riverbend FC'`
  prefix — never an `export`, and `.env.local` was not edited. `git status --porcelain` was empty
  throughout, so no committed config file was touched and no scratch file was left at the repo root.
- Viewport: Chrome's window would not resize below ~729px on this machine (`resize_window`
  reported success while `innerWidth` stayed 1728), so each width was obtained by rendering the
  **live dev-server app** in a same-origin frame sized exactly 360px / 390px. Verified a true CSS
  viewport, not a scaled one: `innerWidth === 360` and `matchMedia('(min-width:640px)').matches === false`.
  This is the real running application, not a copy of its markup — D-16's two named rejections
  (a scratch Tailwind-CDN page, a jsdom assertion) are both avoided.

### Defects found and fixed (commit `77a43a8`)

**1. D-15 was applied to only one of DialogContent's two grid children.** The `sm+` table wrapper
got `min-w-0`; the content container holding the card stack did not. `DialogContent` is
`display:grid`, so that container's default `min-width:auto` resolves to its content's min-content
width — a long unbreakable opponent name widened the grid item instead of letting the card's
opponent span ellipsize.

| at 360px, long opponent name | before | after |
|---|---|---|
| opponent `scrollWidth` / `clientWidth` | 537 / 537 | 537 / 159 |
| ellipsizing | **no** | yes |
| widest descendant vs dialog right edge | **+353.2px (escapes)** | −17px (inside) |
| dialog overflows | **yes** | no |

**2. The dialog title ran underneath the close button** at 360px — `DialogContent`'s X is
`absolute top-4 right-4`, and the title had no right padding. Fixed with `pr-8`; the title now
wraps clear. Verified by measuring the title's actual **text** rects (a `Range` over its contents)
against the close button's rect, since the `h2` box spans full width regardless of padding:
`textOverlapsCloseButton: false` at both 360px and 390px.

### Post-fix measurements (the D-16 evidence)

| | 360px | 390px |
|---|---|---|
| dialog `scrollWidth` / `clientWidth` | 326 / 326 | 356 / 356 |
| dialog overflows | no | no |
| document scrolls horizontally | no | no |
| widest descendant vs dialog right edge | −17px (inside) | −17px (inside) |
| card stack in layout / table in layout | yes / no | yes / no |
| long opponent name ellipsizes | yes (537 → 159) | yes (537 → 189) |
| title text overlaps close button | no | no |

**Breakpoint mutual exclusivity, measured live** (the property the plan flags as observable only
in a real browser): at **639px** the card stack is in layout and the table is not; at **640px** the
table is in layout and the card stack is not. Exactly one at any width.

### Artifacts

- `92-ux14-360.png`, `92-ux14-390.png` — the open overlay at both proof widths, post-fix.
- Both contain only fabricated demo data (Riverbend FC; Nico Brandt; Harborview SC, Milbrook
  Wanderers, Kestrel Park United). No real player names, satisfying T-92-07.

### Cleanup

`futbold_demo` dropped after the session; both dev servers stopped. See the phase close-out.

### Honest limits

- The long-opponent-name case was exercised by substituting the text of the real rendered element
  in the live DOM, because the demo seed's opponent names all fit at 360px. That measures the real
  element under real CSS in a real layout — but the *seeded* data never exercises truncation, so
  the screenshots show untruncated names. The truncation evidence is the measurement table above,
  not the images.
- The added vitest assertion is a class-presence proxy and does not prove truncation; jsdom has no
  layout engine. It guards the `min-w-0` class against deletion, nothing more.
