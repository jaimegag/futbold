---
phase: 110-player-page-responsive-layout
plan: 02
subsystem: ui
tags: [react, tailwind, responsive, cqw, container-queries]

# Dependency graph
requires:
  - phase: 109-pitch-view
    provides: PositionPitchCard extraction (D-09), the showName optional-prop-with-safe-default precedent, phonePitchSizing/PHONE_PITCH_SIZING
  - phase: 98-player-card-mobile-polish
    provides: the phonePitchSizing arithmetic and STAT-17's viewport-gated phone/desktop split
provides:
  - VIEW-17 fixed end-to-end: PositionPitchCard gains an optional sizing prop ('viewport' | 'fluid', default 'viewport'), PlayerPitchView passes 'fluid' so the player page's pitch always takes the phone cqw branch regardless of viewport width
  - Red-first test C10 pinning the whole phone branch renders at a desktop viewport through the real PlayerPitchView wrapper
  - C11 pinning identical dot/label output on both sides of the mocked 640px phone query
  - B-SC4 pinning that /stats' PitchView (no sizing prop) keeps the byte-unchanged desktop px formula and print threshold
  - Two red-checks (opt-in removed, default mutation) proving neither new test is vacuous
affects: [phase-110 UAT/end-of-phase verification, any future PositionPitchCard caller]

# Actuals (#2632)
actuals:
  tokens: 2650
  tasks: 2
  commits: 2
  plan_head_before: b1a9519c659bf7204a0a9e04cbfdaeb5e91950d5
  plan_head_after: bb5b0d0b

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Whole-branch sizing gate: a single derived boolean (phoneSizing = sizing === 'fluid' || isPhone) replaces four separate isPhone conditions, so a caller opts a shared component's four coupled style branches (dot, label, value, print threshold) in or out together rather than piecemeal (110 D-06/D-07)"
    - "Optional-prop-with-safe-default (109's showName precedent, reused): sizing? defaults to 'viewport', reproducing pre-phase behavior byte-for-byte for the untouched caller"

key-files:
  created: []
  modified:
    - frontend/src/features/stats/PositionBreakdownTable.tsx
    - frontend/src/features/player-detail/PlayerPitchView.tsx
    - frontend/src/features/player-detail/PlayerPitchView.test.tsx
    - frontend/src/features/stats/PositionBreakdownTable.test.tsx

key-decisions:
  - "Override the hook's result rather than skip it (Claude's Discretion, resolved): useIsPhoneViewport() still runs unconditionally — React forbids calling a hook conditionally — and phoneSizing simply OR's the prop against its boolean result. Zero lines changed inside the hook itself."
  - "Task 2's new tests (C11, B-SC4) passed green on the FIRST run (11+17 passed) because Task 1 already shipped the production code as a tracer commit. The plan's substitute for a literal pre-implementation RED phase is the two red-checks in Task 2 step 3: (a) reverting PlayerPitchView.tsx to the phase-base file (2 failed: C10, C11; 9 passed) and (b) temporarily flipping PositionPitchCard's sizing default from 'viewport' to 'fluid' (2 failed, including B-SC4 and the pre-existing STAT-17 desktop-px test; 15 passed). Both reds were the exact predicted failure, then reverted with git checkout, confirmed clean via git diff --quiet."
  - "VIEW-17 marked Complete in REQUIREMENTS.md (gsd_run query requirements.ready-ids confirmed 1/1 ready — it is exclusive to this plan, no shared-ID gate blocks it)."

requirements-completed: [VIEW-17]

coverage:
  - id: D1
    description: "PositionPitchCard gains an optional sizing prop ('viewport' | 'fluid', default 'viewport'). phoneSizing = sizing === 'fluid' || isPhone gates all four sizing conditions (dot, label, value, print threshold) together. PlayerPitchView passes sizing=\"fluid\", so the player page's pitch always takes the phone cqw branch, at every viewport (VIEW-17, D-06, D-07)."
    requirement: VIEW-17
    verification:
      - kind: unit
        ref: "PlayerPitchView.test.tsx#C10: VIEW-17 — at a desktop viewport the player-page pitch still takes the whole phone sizing branch: cqw dot, label and value, and the phone print threshold (110 D-06, D-07)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The whole phone branch stays consistent across the 640px phone-query boundary — identical title/width/height/font-size tuples on both sides of the mocked query, so there is no visual seam at 640px (VIEW-17 adjacency edge)."
    requirement: VIEW-17
    verification:
      - kind: unit
        ref: "PlayerPitchView.test.tsx#C11: VIEW-17 adjacency edge — the player-page pitch renders identical dot and label styles on both sides of the 640px phone query (110 D-06)"
        status: pass
    human_judgment: false
  - id: D3
    description: "/stats' PitchView (which passes no sizing prop) keeps the byte-unchanged desktop px formula and print threshold at 640px and wider — the default path is untouched by the new prop (SC-4 unit half)."
    verification:
      - kind: unit
        ref: "PositionBreakdownTable.test.tsx#B-SC4: /stats with no sizing prop keeps the desktop px formula and print threshold at 640px and wider (110 D-06, SC-4)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Each new test (C10, C11, B-SC4) was proven non-vacuous by a red-check: removing the opt-in (PlayerPitchView.tsx reverted to phase base) fails exactly C10 and C11; mutating PositionPitchCard's sizing default to 'fluid' fails B-SC4 (and the pre-existing STAT-17 desktop-px test) — both restored afterward with a clean git diff."
    verification:
      - kind: other
        ref: "opt-in-removed run: 2 failed (C10, C11), 9 passed"
        status: pass
      - kind: other
        ref: "default-mutation run: 2 failed (B-SC4 + STAT-17 desktop-px test), 15 passed"
        status: pass
      - kind: other
        ref: "git diff --quiet -- frontend/src/features/player-detail/PlayerPitchView.tsx frontend/src/features/stats/PositionBreakdownTable.tsx (exits 0 after restore)"
        status: pass
    human_judgment: false
  - id: D5
    description: "CLAUDE.md frontend gate is green: lint, the full unit suite (46 files / 567 tests, single run, no parallelism fallback needed), and the build."
    verification:
      - kind: other
        ref: "npm --prefix frontend run lint"
        status: pass
      - kind: unit
        ref: "npm --prefix frontend run test (46 test files, 567 tests)"
        status: pass
      - kind: other
        ref: "npm --prefix frontend run build (tsc -b && vite build)"
        status: pass
    human_judgment: false
  - id: D6
    description: "SC-3 real-browser proof: on /players/{id} Pitch, at 640/1024/1440px, every dot's width-to-pitch-box ratio matches the 390px measurement to three decimals, and the same dots print a value."
    requirement: VIEW-17
    verification: []
    human_judgment: true
    rationale: "jsdom cannot resolve cqw to pixels (CLAUDE.md 'UI Components'). Queued into 110-UAT.md per workflow.human_verify_mode: end-of-phase — not yet performed."
  - id: D7
    description: "SC-4 real-browser proof: on /stats Pitch, at 390/1024px, every dot's title/width/height/font-sizes are identical between phase HEAD and the phase-base PositionBreakdownTable.tsx, captured in the same browser session."
    verification: []
    human_judgment: true
    rationale: "jsdom cannot resolve cqw/px rendering differences at real widths. Queued into 110-UAT.md per workflow.human_verify_mode: end-of-phase — not yet performed."

# Metrics
duration: ~25min
completed: 2026-09-27
status: complete
---

# Phase 110 Plan 2: Player-Page Pitch Sizing (VIEW-17) Summary

**PositionPitchCard's new `sizing` prop ('viewport' default, 'fluid' opt-in) makes the player page's pitch keep phone proportions at every width, while /stats' pitch stays byte-unchanged — proven by red-first unit tests and two red-checks, with the real-browser ratio/before-after proofs queued for end-of-phase UAT.**

## Performance

- **Duration:** ~25 min
- **Completed:** 2026-09-27T20:14:17Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments

- `PositionPitchCard` (`PositionBreakdownTable.tsx`) gains one optional prop, `sizing?: 'viewport' | 'fluid'`, defaulting to `'viewport'`. A single derived `phoneSizing = sizing === 'fluid' || isPhone` replaces all four `isPhone ?` ternaries (dot, label, value, print threshold), so the whole phone branch switches together (D-07) rather than piecemeal.
- `PlayerPitchView.tsx` passes `sizing="fluid"`, so the player page's single pitch — capped at 357px — always renders with the same proportions it has below 640px, at every viewport width.
- `/stats`' `PitchView` passes no `sizing` prop, so `phoneSizing` reduces to exactly `isPhone` there — the desktop px formula and print threshold at 640px and wider are byte-unchanged (SC-4).
- No new sizing constants: `PHONE_PITCH_SIZING`, `phonePitchSizing`, `PHONE_MEDIA_QUERY` and `useIsPhoneViewport` are untouched (confirmed by the `git diff -U0` hunk-range check — every hunk starts inside lines 182-243).
- Four new tests (C10, C11 in `PlayerPitchView.test.tsx`; B-SC4 in `PositionBreakdownTable.test.tsx`) pin the behavior, each proven non-vacuous by a red-check.
- VIEW-17 marked `Complete` in `REQUIREMENTS.md`.

## Task Commits

Each task was committed atomically:

1. **Task 1 (tracer): thread `sizing` through `PositionPitchCard`, wire `PlayerPitchView`, red-first C10** - `0e4acbbd` (feat)
2. **Task 2: pin the `/stats` default and the 640px adjacency edge (C11, B-SC4), red-check both, run the full gate** - `bb5b0d0b` (test)

**Plan metadata:** commit for this SUMMARY (below).

Measured commit count for this plan (`git rev-list --count b1a9519c..bb5b0d0b`, per the #3968 ledger protocol): **2** — `0e4acbbd`, `bb5b0d0b`. The plan metadata commit (this SUMMARY + REQUIREMENTS.md) will be the third.

## Files Created/Modified

- `frontend/src/features/stats/PositionBreakdownTable.tsx` - `PositionPitchCardProps.sizing?: 'viewport' | 'fluid'` (default `'viewport'`), `const phoneSizing = sizing === 'fluid' || isPhone` gating the four sizing conditions, one clause added to the 109 D-09 comment.
- `frontend/src/features/player-detail/PlayerPitchView.tsx` - `sizing="fluid"` on its `PositionPitchCard` call; header comment updated to cite 110 D-06.
- `frontend/src/features/player-detail/PlayerPitchView.test.tsx` - C10 (whole phone branch at a desktop viewport, cqw container encoding, print-threshold discriminator) and C11 (identical output on both sides of the 640px query).
- `frontend/src/features/stats/PositionBreakdownTable.test.tsx` - B-SC4 in the STAT-17 describe, pinning the `/stats` default path.

## Decisions Made

See `key-decisions` in the frontmatter above (hook-override vs hook-skip, the red-check substitute for a literal pre-implementation RED phase, and the REQUIREMENTS.md mark-complete) — not repeated here to avoid drift between the two copies.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Red/Red-Check Evidence (quoted per plan `<verification>`)

**Task 1 — red-first C10** (before any implementation change):
```
✓ src/features/player-detail/PlayerPitchView.test.tsx (10 tests | 1 failed) 71ms
× C10: VIEW-17 — at a desktop viewport the player-page pitch still takes the whole phone
  sizing branch: cqw dot, label and value, and the phone print threshold (110 D-06, D-07)
AssertionError: expected '47px' to be '27cqw'
  ❯ src/features/player-detail/PlayerPitchView.test.tsx:177:31
Test Files  1 failed | 1 passed (2)
     Tests  1 failed | 25 passed (26)
```
Fails on the px-vs-cqw width assertion — the target test, on an assertion for the planned
behavior, exactly as required.

**Task 1 — green after implementation:**
```
✓ PlayerPitchView.test.tsx (10 tests)
✓ PositionBreakdownTable.test.tsx (16 tests)
Test Files  2 passed (2)
     Tests  26 passed (26)
```

**Task 2 — green on first run (production code already present):**
```
✓ PlayerPitchView.test.tsx (11 tests)
✓ PositionBreakdownTable.test.tsx (17 tests)
Test Files  2 passed (2)
     Tests  28 passed (28)
```

**Task 2 — red-check (a), opt-in removed** (`PlayerPitchView.tsx` overwritten with the phase-base
version via `git show d948b87ec5...:...PlayerPitchView.tsx`):
```
✓ C1..C9 (9 tests)
× C10: VIEW-17 — at a desktop viewport ...
× C11: VIEW-17 adjacency edge ...
Test Files  1 failed (1)
     Tests  2 failed | 9 passed (11)
```
Restored: `git checkout -- frontend/src/features/player-detail/PlayerPitchView.tsx`.

**Task 2 — red-check (b), default mutation** (`PositionPitchCard`'s `sizing` default temporarily
changed from `'viewport'` to `'fluid'`):
```
× renders the phone-branch dot width in cqw units and the desktop branch in px
× B-SC4: /stats with no sizing prop keeps the desktop px formula and print threshold at
  640px and wider (110 D-06, SC-4)
Test Files  1 failed (1)
     Tests  2 failed | 15 passed (17)
```
B-SC4 is among the failures, together with the pre-existing STAT-17 desktop-px test — confirming
the pin is not vacuous. Restored: `git checkout -- frontend/src/features/stats/PositionBreakdownTable.tsx`.
Confirmed clean: `git diff --quiet -- frontend/src/features/player-detail/PlayerPitchView.tsx frontend/src/features/stats/PositionBreakdownTable.tsx` exits 0.

**Task 2 — restored green, full frontend gate:**
```
npm --prefix frontend run lint    → clean, exit 0
npm --prefix frontend run test    → 46 test files, 567 tests, all passed (single run,
                                     no --no-file-parallelism fallback needed)
npm --prefix frontend run build   → tsc -b && vite build succeeded, 2380 modules, no error TS
```

## Scope Check

`git diff --name-only d948b87ec5b1a4b67ffcdaa13a9a1f27738e748a -- frontend backend` lists exactly:
```
frontend/src/features/player-detail/PlayerDetailPage.test.tsx   (110-01)
frontend/src/features/player-detail/PlayerDetailPage.tsx        (110-01)
frontend/src/features/player-detail/PlayerPitchView.test.tsx    (this plan)
frontend/src/features/player-detail/PlayerPitchView.tsx         (this plan)
frontend/src/features/stats/PositionBreakdownTable.test.tsx     (this plan)
frontend/src/features/stats/PositionBreakdownTable.tsx          (this plan)
```
No dependency added (`package.json`/`package-lock.json` unchanged). No backend file touched.
No UI-SPEC.md produced (D-08).

## UAT Queue (deferred to `110-UAT.md`, `workflow.human_verify_mode: end-of-phase`)

Per the plan's Task 2 step 7 — **not performed in this plan, no server was started, no browser
was opened:**

**A. SC-3, the player page.** At `http://localhost:5173/players/{id}` (manager; also once via the
token layout), Pitch tab, default filter. At widths 390, 640, 1024, 1440px, run the ratio
one-liner from the plan's `<human-check>` block and confirm every list is identical to the 390px
list (same positions, same ratios to three decimals, same dots marked value).

**B. SC-4, `/stats` before/after.** At `http://localhost:5173/stats`, Pitch section, default
filter. Capture the per-dot title/width/height/font-size tuples at 390 and 1024px, temporarily
swap in the phase-base `PositionBreakdownTable.tsx` via `git show`, confirm the captures are
byte-identical, then restore with `git checkout --` and confirm `git status --porcelain --
frontend` is clean.

**C.** Record findings as text only. No screenshot, capture, or DOM dump of a real player's page
is committed; any capture stays in the session scratchpad and is deleted afterward.

## Next Phase Readiness

- VIEW-17 is fully resolved (code + unit tests) and marked `Complete` in `REQUIREMENTS.md`.
- Both phase 110 plans (110-01: VIEW-16, 110-02: VIEW-17) are now complete. Outstanding before
  phase close: the `110-UAT.md` real-browser checks from both plans (110-01's `/cards`/`/stats`/
  `/matches` spot-check at 360px + desktop, and this plan's SC-3/SC-4 checks above), moving the
  folded todo `.planning/todos/pending/2026-09-27-tournament-dropdown-cropped-below-360px.md` to
  `completed/` by hand, and confirming the ROADMAP Phase 110 checkbox by hand once verification
  passes (per CLAUDE.md — phase completion is not automatic, and `close_phase_todos` does not run
  after `/gsd-verify-work`).

---
*Phase: 110-player-page-responsive-layout*
*Completed: 2026-09-27*

## Self-Check: PASSED

- `[ -f frontend/src/features/stats/PositionBreakdownTable.tsx ]` → FOUND
- `[ -f frontend/src/features/player-detail/PlayerPitchView.tsx ]` → FOUND
- `[ -f frontend/src/features/player-detail/PlayerPitchView.test.tsx ]` → FOUND
- `[ -f frontend/src/features/stats/PositionBreakdownTable.test.tsx ]` → FOUND
- `git log --oneline --all --grep="110-02"` → returns `0e4acbbd feat(110-02): ...` and `bb5b0d0b test(110-02): ...`
- Acceptance criteria for Task 1 and Task 2 re-checked above (grep counts, hunk-range check, vitest summaries, scope diff): all PASS.
- Working tree confirmed clean of any red-check leftovers: `git diff --quiet -- frontend/src/features/player-detail/PlayerPitchView.tsx frontend/src/features/stats/PositionBreakdownTable.tsx` exits 0.
