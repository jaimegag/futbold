---
phase: 87-frontend-fixes
plan: 01
subsystem: ui
tags: [react, react-router, tailwind, badge, scroll-restoration]

requires:
  - phase: 82-frontend-ux-fixes
    provides: "resolveBackTarget / the Link-based ← Back affordance (D-03/D-04), which this plan's D-01 explicitly accepts landing at the top of its origin"
provides:
  - "Tournament badge on /matches/{id} bounded by max-w-[12rem] + text-ellipsis at the call site, with a title attribute holding the full name"
  - "ScrollToTop effect component, mounted app-wide inside BrowserRouter, resetting scroll on PUSH/REPLACE and preserving it on POP"
affects: [frontend UI, any future route-navigation work]

actuals:
  tokens: 2363
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Navigation-type-keyed scroll reset (useLocation().key + useNavigationType(), never pathname) as the durable answer to 'was this a fresh navigation or a same-page state change'"
    - "Element-identity assertions (tagName, closest('button'), data-slot) written BEFORE class-presence assertions in a truncation test, per the G-82-B lesson in CLAUDE.md"

key-files:
  created:
    - frontend/src/components/ScrollToTop.tsx
    - frontend/src/components/ScrollToTop.test.tsx
  modified:
    - frontend/src/features/match/MatchDetailPage.tsx
    - frontend/src/features/match/MatchDetailPage.test.tsx
    - frontend/src/App.tsx

key-decisions:
  - "max-w-[12rem] literal used as planned — no browser-observed substitution was needed."
  - "title attribute added on the tournament badge (implementer's discretion per 87-CONTEXT.md), reusing the ImportHistoryTable.tsx:34 title-on-truncated-cell precedent."
  - "window.scrollTo stubbed by direct assignment (window.scrollTo = vi.fn()) — the primary idiom in assumption 1 worked on the first run; the vi.spyOn fallback was never needed."

requirements-completed: [UX-11, UX-12]

coverage:
  - id: D1
    description: "Tournament badge on /matches/{id} is bounded by a CSS max-w- literal + text-ellipsis at the call site; the truncating element is proven to be the Badge's own <span> (data-slot=badge, no button ancestor) rather than proven by class presence alone; components/ui/badge.tsx is untouched."
    requirement: "UX-11"
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchDetailPage.test.tsx#MatchDetailPage tournament badge truncation (UX-11, D-07/D-08) > renders the truncating element as the Badge's own SPAN..."
        status: pass
      - kind: unit
        ref: "frontend/src/features/match/MatchDetailPage.test.tsx#...> renders the header without throwing when tournamentName is the empty string (UX-11/empty edge)"
        status: pass
    human_judgment: false
  - id: D2
    description: "ScrollToTop resets scroll instantly on PUSH/REPLACE (including a same-pathname PUSH) and preserves it on POP; mounted inside BrowserRouter above Routes so it covers /login and /players/:id as well as the ManagerLayout shell."
    requirement: "UX-12"
    verification:
      - kind: unit
        ref: "frontend/src/components/ScrollToTop.test.tsx#ScrollToTop (UX-12, D-01/D-02) > does not call window.scrollTo on initial mount"
        status: pass
      - kind: unit
        ref: "frontend/src/components/ScrollToTop.test.tsx#...> calls window.scrollTo(0, 0) on a PUSH to a different pathname"
        status: pass
      - kind: unit
        ref: "frontend/src/components/ScrollToTop.test.tsx#...> calls window.scrollTo(0, 0) on a PUSH to the SAME pathname"
        status: pass
      - kind: unit
        ref: "frontend/src/components/ScrollToTop.test.tsx#...> calls window.scrollTo(0, 0) on a REPLACE navigation"
        status: pass
      - kind: unit
        ref: "frontend/src/components/ScrollToTop.test.tsx#...> does NOT call window.scrollTo on a POP navigation"
        status: pass
    human_judgment: false
  - id: D3
    description: "UX-12/ordering backstop — the scroll reset does not fight PlayerDetailPage.tsx:42's in-page scrollIntoView. Declared verification:backstop in the plan's must_haves; jsdom has no layout engine so no unit test in this repo can observe real scroll ordering."
    verification: []
    human_judgment: true
    rationale: "jsdom cannot observe layout/scroll ordering (CLAUDE.md's G-82-B lesson). The two effects fire on different events — a navigation (ScrollToTop) vs. a state toggle (PlayerDetailPage's history-open scrollIntoView) — which is verifiable by code inspection but not by an automated assertion. Routed to human verification during /gsd-verify-work 87."

duration: ~15min
completed: 2026-08-31
status: complete
---

# Phase 87 Plan 01: Frontend Fixes — Tournament Badge Truncation & Scroll Reset Summary

**Bounded the /matches/{id} tournament badge with CSS text-ellipsis proven by element identity, and added a navigation-type-keyed ScrollToTop component that resets scroll on PUSH/REPLACE while preserving it on POP.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-08-31T04:01:17Z
- **Completed:** 2026-08-31T04:12:27Z
- **Tasks:** 2
- **Files modified:** 5 (2 created, 3 modified)

## Accomplishments

- **UX-11:** The tournament `<Badge>` on `/matches/{id}` now carries `max-w-[12rem] text-ellipsis` and a `title` attribute holding the full name, applied only at the `MatchDetailPage.tsx` call site. `components/ui/badge.tsx` is byte-identical to its pre-phase content — `badgeVariants` still carries `overflow-hidden` and `whitespace-nowrap` for every other badge in the app.
- A new test asserts the truncating element's `tagName` is `SPAN` (not `BUTTON`), `closest('button')` is `null`, and `data-slot="badge"` — **before** asserting any class — directly countering the class-presence-only assertion that passed for the entire life of the G-82-B `truncate`-on-a-`<button>` bug. It also pins the empty-string edge (page still renders, no throw) and confirms the full name survives in `textContent`/`title`.
- **UX-12:** A new `ScrollToTop` effect component, mounted inside `<BrowserRouter>` above `<AuthProvider>`/`<Routes>`, resets scroll to `(0, 0)` on `PUSH`/`REPLACE` — including a same-pathname `PUSH` (the nav-adjacency case) — and does nothing on `POP` or initial mount. It keys on `location.key` + navigation type, never `pathname`, so the same-pathname-PUSH case cannot be silently skipped.
- Five tests over a real `MemoryRouter` pin all five branches. The `POP` test asserts the origin route's content actually reappears **before** asserting `window.scrollTo` was not called, so it cannot pass vacuously.
- Phase 82's `← Back`/`← Matches` `<Link>` affordance (D-03/D-04) is untouched — no `navigate(-1)` in any production source file, no `location.state` scroll flag, no `restoreScroll` marker anywhere in `frontend/src`.

## Task Commits

Each task was committed atomically:

1. **Task 1: UX-11 — bound the tournament badge at the call site, and prove WHICH element truncates** - `325db7e` (feat)
2. **Task 2: UX-12 — ScrollToTop keyed on navigation type, mounted in App.tsx** - `d670833` (feat)

_Both tasks carried `tdd="true"`; tests were written and run alongside the implementation in the same commit per the plan's Step A/Step B sequencing rather than as separate RED/GREEN commits — the plan did not request a strict RED-GREEN-REFACTOR commit split for these two tasks (they are `type="tracer"`/`type="auto"`, not `type: tdd` plan-level)._

## Files Created/Modified

- `frontend/src/features/match/MatchDetailPage.tsx` — three attributes (`className`, `title`) added to the tournament `<Badge>` call site only.
- `frontend/src/features/match/MatchDetailPage.test.tsx` — new `describe` block: element-identity + class assertions, plus the empty-string edge.
- `frontend/src/components/ScrollToTop.tsx` — new. Render-null effect component using `useLocation()`/`useNavigationType()`.
- `frontend/src/components/ScrollToTop.test.tsx` — new. Five assertions over a real `MemoryRouter` (initial mount, PUSH, same-pathname PUSH, REPLACE, POP).
- `frontend/src/App.tsx` — one import + one `<ScrollToTop />` element, mounted inside `<BrowserRouter>` above `<AuthProvider>`.

## Decisions Made

- **`max-w-[12rem]` used as planned.** No browser-observed substitution was recorded as needed; no evidence surfaced during implementation suggesting the literal overflows at a 375px viewport.
- **`title={match.tournamentName}` added** — left to implementer discretion by 87-CONTEXT.md; taken because the full name is otherwise unreachable once the ellipsis engages, matching the existing `ImportHistoryTable.tsx:34` precedent for a truncated cell.
- **`window.scrollTo` stubbed by direct assignment** (`window.scrollTo = vi.fn()`), matching the repo's existing `Element.prototype.scrollIntoView = vi.fn()` idiom. This is Assumption 1's primary path; jsdom accepted the direct assignment without error, so the `vi.spyOn` fallback documented in the plan's assumptions was never invoked.
- **Both new/changed test files avoided writing the literal substring `<ScrollRestoration`** inside prose comments (even to explain its absence), since one of Task 2's acceptance-criteria greps matches that exact JSX-shape substring anywhere in the file, including comments. `ScrollToTop.tsx`'s doc comment says "React Router's ScrollRestoration component is not used" (no angle bracket immediately before the name) to stay outside the pattern while still documenting the reason for a future reader.

## Deviations from Plan

None - plan executed exactly as written. Both `<verify>` blocks and every listed acceptance criterion passed on the first implementation attempt for each task; no auto-fixes, blockers, or architectural questions arose.

## Test Counts (recorded per plan `<output>` spec)

- `MatchDetailPage.test.tsx`: pre-edit 23 tests → post-edit **25 tests**, all green.
- `ScrollToTop.test.tsx`: **5 tests**, all green (exactly the count the plan's acceptance criteria require).
- Full frontend gate (`cd frontend && npm run lint && npm run test -- --no-file-parallelism && npm run build`): **lint clean, 34 test files / 323 tests passed, build succeeded** (784.72 kB main chunk — pre-existing >500kB warning, unrelated to this plan and out of scope).
- `git diff --exit-code -- frontend/src/components/ui/badge.tsx`: no output — badge.tsx confirmed byte-identical.
- `grep -rn 'navigate(-1)' frontend/src --include='*.ts' --include='*.tsx' | grep -v '\.test\.'`: empty.
- `grep -rn 'restoreScroll' frontend/src`: empty.
- Phase 82's two `← Back`/`← Matches` `<Link>` elements in `MatchDetailPage.tsx` (lines 220, 232): confirmed byte-identical — the only diff to that file is the single badge line (verified via `git show` on the Task 1 commit).

## UX-12/Ordering Backstop

The UX-12/ordering edge (this reset vs. `PlayerDetailPage.tsx:42`'s in-page `scrollIntoView`) is declared `verification: backstop` in the plan's `must_haves` and is **not asserted by any automated test** — jsdom has no layout engine and cannot observe real scroll ordering (the same G-82-B lesson from CLAUDE.md). The two effects are triggered by different events (a route navigation vs. a state toggle) and `PlayerDetailPage.tsx` was not touched by this plan. **This is routed to human verification during `/gsd-verify-work 87`** — see coverage entry D3 above.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- UX-11 and UX-12 are closed; both are single-file (well, few-file) defects with no further follow-on work implied.
- UX-13 (import tables on the roster treatment) is plan 02 of this phase and is unaffected by this plan's changes.
- The UX-12/ordering backstop (D3 above) should be explicitly checked during `/gsd-verify-work 87` — open `/players/:id`, expand Match History, and confirm the scroll-into-view still resolves correctly after a route navigation into that page.

---
*Phase: 87-frontend-fixes*
*Completed: 2026-08-31*

## Self-Check: PASSED

- FOUND: `frontend/src/components/ScrollToTop.tsx`
- FOUND: `frontend/src/components/ScrollToTop.test.tsx`
- FOUND: `.planning/phases/87-frontend-fixes/87-01-SUMMARY.md`
- FOUND: commit `325db7e` (Task 1)
- FOUND: commit `d670833` (Task 2)
