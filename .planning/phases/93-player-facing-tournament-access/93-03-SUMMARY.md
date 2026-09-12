---
phase: 93-player-facing-tournament-access
plan: 03
subsystem: player-facing-access
tags: [react, react-router, tanstack-query, vitest, negative-assertion]

# Dependency graph
requires:
  - phase: 93-01
    provides: "the player-scoped tournaments list and buildTokenHref this plan's token-mode fixtures exercise"
  - phase: 93-02
    provides: "the dual-auth TournamentDetailPage (token/session branching, self-rendered chrome) and its already-threaded token props on MatchTable/CupBracketSection that this plan extends with a fourth boolean"
provides:
  - "MatchTable.disableNavigation — an explicit prop (never the write-capability hook) that omits onRowClick, drops resultClass()'s hover: variant, and removes the mobile card's cursor-pointer + onClick outright"
  - "CupBracketSection.disableNavigation — removes the per-match 'View' link entirely when set, threaded into the internal MatchCard"
  - "TournamentDetailPage computing disableNavigation={!isManager} at the one call site that knows the auth world, passed to both children"
  - "A whole-page cross-site vitest case (real MatchTable + real CupBracketSection, no stubs) proving all three render sites at once, plus its manager-mode mirror"
affects: ["93-04 (live-browser proof of D-16's visual half — cursor/hover state jsdom cannot observe; VIEW-09 completion)"]

# Actuals (#2632)
actuals:
  tokens: 6100
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Explicit boolean prop as the navigation-disabling lever, joining the established hideTournamentColumn/hideActions convention on MatchTable — never a token-awareness hook read inside a presentational component"
    - "Omitting a handler (not passing a no-op) as the mechanism for removing an affordance — BrandTable derives cursor-pointer solely from onRowClick's presence, so passing undefined removes the class for free"
    - "Whole-page real-child integration test as the catch for a missed thread between a page and two components it independently threads the same prop into (Phase 87's cautionary tale, applied proactively rather than retroactively)"

key-files:
  created: []
  modified:
    - frontend/src/features/match/MatchTable.tsx
    - frontend/src/features/match/MatchTable.test.tsx
    - frontend/src/features/tournament/CupBracketSection.tsx
    - frontend/src/features/tournament/CupBracketSection.test.tsx
    - frontend/src/features/tournament/TournamentDetailPage.tsx
    - frontend/src/features/tournament/TournamentDetailPage.test.tsx

key-decisions:
  - "Followed 93-CONTEXT.md D-15/D-16/D-17 and 93-UI-SPEC.md's Interaction Contract exactly — disableNavigation as the prop name (UI-SPEC's suggested spelling), base tint preserved with only the hover: variant dropped, mobile card loses cursor-pointer AND onClick outright rather than a no-op"
  - "Reworded the doc comment naming D-15's rejected lever to avoid the literal substring the plan's own auth-hook grep gate scans for ('useCanWrite'/'useAuth'), since the comment text itself would otherwise trip the check meant to catch an import — same intent, no literal match"
  - "Un-stubbed CupBracketSection in TournamentDetailPage.test.tsx rather than reaching for vi.doUnmock/vi.resetModules — simpler and lower-risk than juggling module-registry resets against five other already-established mocks in that file, and it makes every existing CUP-format assertion exercise the real component going forward, not just the two new cross-site cases"
  - "useNavigate's test mock changed from a fresh vi.fn() per call to a shared captured spy (mockNavigate) in TournamentDetailPage.test.tsx, mirroring MatchTable.test.tsx's own pattern — required to assert an inert row click leaves it uncalled"

requirements-completed: []
# VIEW-09 is declared by both 93-03 and 93-04 (shared-ID gate) — the executor's
# requirements.ready-ids check correctly holds it back pending 93-04's SUMMARY.

coverage:
  - id: D1
    description: "MatchTable's desktop row and mobile card are inert under disableNavigation: no onRowClick/onClick, no cursor-pointer, no hover tint — while the W/L/D base tint and the default (prop-absent) navigating behaviour are both unregressed"
    requirement: VIEW-09
    verification:
      - kind: unit
        ref: "MatchTable.test.tsx#D-15/D-16 inert row (disableNavigation, VIEW-09) — 8 cases"
        status: pass
    human_judgment: false
  - id: D2
    description: "CupBracketSection removes the per-match 'View' link entirely when disableNavigation is set (not styled inert); the link and its origin state are preserved when the prop is absent"
    requirement: VIEW-09
    verification:
      - kind: unit
        ref: "CupBracketSection.test.tsx#93-03 VIEW-09 — disableNavigation removes the View link (D-15/D-16) — 2 cases"
        status: pass
    human_judgment: false
  - id: D3
    description: "TournamentDetailPage threads disableNavigation={!isManager} to both MatchTable and CupBracketSection, never derived from the write-capability hook; a whole-page render with real (non-stubbed) children proves zero match-detail anchors and a non-navigating row click in token mode, with a manager-mode mirror proving the assertion isn't vacuous"
    requirement: VIEW-09
    verification:
      - kind: unit
        ref: "TournamentDetailPage.test.tsx#TournamentDetailPage cross-site inert render (93-03 VIEW-09) — 2 cases"
        status: pass
      - kind: unit
        ref: "grep -c disableNavigation frontend/src/features/tournament/TournamentDetailPage.tsx (== 2)"
        status: pass
    human_judgment: false
  - id: D4
    description: "/matches/:id stays inside ProtectedRoute — the fourth line of defence if a future call site forgets the prop"
    requirement: VIEW-09
    verification:
      - kind: unit
        ref: "sed -n '/ProtectedRoute><ManagerLayout/,$p' frontend/src/App.tsx | grep -c 'MatchDetailPage /' (== 1)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The visual half of D-16 (pointer cursor gone, hover tint gone) rendered in a real browser at real viewport widths — jsdom cannot observe cursor/hover interaction state"
    human_judgment: true
    rationale: "Explicitly deferred to Plan 04 per 93-CONTEXT.md D-17 and the plan's own <verification> block: 'jsdom cannot observe the visual half of D-16 ... Plan 04's browser pass is the other half of D-17's proof and must not be skipped.' This plan's vitest coverage proves the structural half (class presence/absence, handler presence/absence, navigation outcome) exhaustively."

# Metrics
duration: ~30min
completed: 2026-09-12
status: complete
---

# Phase 93 Plan 03: Inert Match Row for Token Viewers (VIEW-09) Summary

**A token user can no longer click through to match detail from any of the three surfaces they can reach — the tournament's desktop match table, its mobile card stack, and the cup bracket's per-match link — while a manager and the session VIEWER role keep exactly today's navigating behaviour, all proven by negative vitest assertions across three test files plus one whole-page cross-site render.**

## Performance

- **Duration:** ~30 min
- **Completed:** 2026-09-12T14:19:00Z
- **Tasks:** 3 completed
- **Files modified:** 6

## Accomplishments

- `MatchTable` gained `disableNavigation?: boolean` (D-15) — an explicit prop joining the established `hideTournamentColumn`/`hideActions` convention, never driven by the write-capability hook, because the session VIEWER role is also write-disabled and must keep its match-detail access. When set: the desktop table omits `onRowClick` entirely (BrandTable derives `cursor-pointer` solely from that handler's presence, so omitting it removes the affordance for free), `resultClass()` drops only its `hover:bg-*` variant (the W/L/D base tint is information and survives pixel-identical), and the mobile card loses both `cursor-pointer` and its `onClick` handler outright — never a no-op.
- `CupBracketSection` gained the same prop, threaded into its internal `MatchCard`: the per-match "View" link is removed from the tree entirely when inert (there is no row to preserve, only an inline link), leaving the write-gated edit/delete controls beside it untouched.
- `TournamentDetailPage` computes `disableNavigation={!isManager}` at the one call site that already knows the auth world and passes it to both children — the only place the boolean is derived, per D-15's point that the behaviour must be visible at the call site rather than hidden inside two presentational components.
- Confirmed `/matches/:id` stays inside `ProtectedRoute` — the fourth line of defence if a future call site forgets the prop.
- A new whole-page cross-site vitest case renders `TournamentDetailPage` in token mode with the REAL `MatchTable` and `CupBracketSection` (no stubs) against a cup-format tournament with a completed, round-labeled match and a populated bracket, and asserts the container holds zero `a[href*="/matches/"]` anchors and that clicking the first match row leaves `useNavigate`'s spy uncalled. Its manager-mode mirror on the same fixture proves at least one such anchor renders, so the negative case is not vacuous.

## Task Commits

Each task was committed atomically:

1. **Task 1: Make the match row inert — desktop row, mobile card, result tint** — `4e286a6` (feat)
2. **Task 2: Remove the bracket card's per-match link when inert, and thread the prop from the page** — `8f401e9` (feat)
3. **Task 3: Prove all three sites together on one render, then run both gates** — `acd95f5` (test)

## Files Created/Modified

- `frontend/src/features/match/MatchTable.tsx` — `disableNavigation` prop; `resultClass()` gains a second boolean parameter; desktop `onRowClick` omitted when inert; mobile card drops `cursor-pointer` + `onClick` outright
- `frontend/src/features/match/MatchTable.test.tsx` — 8 new cases in `D-15/D-16 inert row (disableNavigation, VIEW-09)`
- `frontend/src/features/tournament/CupBracketSection.tsx` — `disableNavigation` prop threaded into `MatchCard`; the "View" link is conditionally omitted
- `frontend/src/features/tournament/CupBracketSection.test.tsx` — 2 new cases in `93-03 VIEW-09 — disableNavigation removes the View link (D-15/D-16)`; `renderBracket()` extended with a third parameter
- `frontend/src/features/tournament/TournamentDetailPage.tsx` — passes `disableNavigation={!isManager}` to both `MatchTable` and `CupBracketSection`
- `frontend/src/features/tournament/TournamentDetailPage.test.tsx` — un-stubbed `CupBracketSection`, extended the `tournaments`/`playerView` API mocks with the bracket-fetch/mutation surface it needs, switched `useNavigate`'s mock to a shared captured spy, and added the two-case cross-site describe block

## Decisions Made

See `key-decisions` in frontmatter — followed 93-CONTEXT.md D-15/D-16/D-17 and the UI-SPEC's Interaction Contract exactly; the one wording adjustment (avoiding the literal `useCanWrite`/`useAuth` substrings inside an explanatory doc comment) and the un-stubbing approach for Task 3's cross-site test are both documented there.

## Deviations from Plan

None — plan executed exactly as written. The doc-comment wording adjustment and the un-stubbing choice for Task 3 are implementation details within Claude's discretion (per 93-CONTEXT.md), not deviations from a locked instruction, and are recorded under Decisions Made for traceability.

## Issues Encountered

- The doc comment Task 1 specifies ("stating that the write-capability hook is deliberately not the lever") would, if it named `useCanWrite()` literally as PATTERNS.md's suggested snippet does, trip the task's own `grep -rl 'useCanWrite\|useAuth'` verification gate — a comment mention and an import are indistinguishable to that grep. Resolved by conveying the same meaning without the literal identifier ("the write-capability lever" instead of "`useCanWrite()`"); the gate now correctly reports zero matches, and the comment's intent (why the hook is rejected as the lever) is unchanged.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- VIEW-09's structural half is fully proven: 8 new `MatchTable.test.tsx` cases, 2 new `CupBracketSection.test.tsx` cases, and a whole-page cross-site pair in `TournamentDetailPage.test.tsx` (386/386 total frontend tests green, lint clean, build green at 2,376 modules). Backend `mvn -B verify` green with all 7 IT classes, zero `@Disabled`.
- `requirements-completed` intentionally omits VIEW-09 here — it is shared with Plan 04's frontmatter (shared-ID gate), so it stays `Pending`/`In Progress` in `REQUIREMENTS.md` until Plan 04's SUMMARY also exists. No action needed; the executor's `requirements.ready-ids` check handles this automatically on both plans' completion.
- D-16's visual half (cursor gone, hover tint gone) is unverified by construction — jsdom has no layout/interaction-state engine. This is Plan 04's job, explicitly scoped by 93-CONTEXT.md D-17 and this plan's own `<verification>` block; not a blocker for this plan's completion, but VIEW-09 should not be marked fully proven until that browser pass runs.
- No blockers for Plan 04.

---
*Phase: 93-player-facing-tournament-access*
*Completed: 2026-09-12*

## Self-Check: PASSED
