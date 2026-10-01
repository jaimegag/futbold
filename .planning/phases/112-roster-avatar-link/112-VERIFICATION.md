---
phase: 112-roster-avatar-link
verified: 2026-09-30T00:00:00Z
status: passed
score: 5/5 roadmap success criteria verified (SC-4 closed by browser UAT, 112-UAT.md 7/7 passed 2026-09-30)
covered_files:
  - .planning/phases/112-roster-avatar-link/112-01-PLAN.md
  - .planning/phases/112-roster-avatar-link/112-01-SUMMARY.md
  - frontend/src/features/roster/PlayerAvatarLink.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
  - frontend/src/features/roster/PlayerTable.tsx
  - frontend/src/features/roster/columns.tsx

covered_digest: "v2:sha256:773992a9017c407e2a37934665b23bb14474ec6233d62a3dd2c6a333cd56c219"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Desktop click, hover and decoupling (SC-1, SC-4, D-05, D-06). Click an active player's avatar, go back. Hover an active avatar, then hover the name. If any active player has a photo, hover it too."
    expected: "WHERE: http://localhost:5173/roster, signed in as manager, browser window 1280px wide (desktop table). Click lands on /players/{id}, the same page the name opens. On avatar hover the 2px ring shifts from light grey #b8b8c8 to maroon #8b1c1c, cursor is a pointer, nothing moves, and the name is NOT underlined. On name hover the name underlines and the avatar ring stays grey. A photo avatar shows the same maroon ring."
    why_human: "jsdom has no hover or layout engine; the built CSS rule exists but its visible effect can only be judged in a browser (backstop truth in the plan)."
  - test: "Desktop Tab order (SC-2). Click the page heading, press Tab through the first two rows. Optional: VoiceOver (Cmd+F5) Links rotor (VO+U)."
    expected: "WHERE: http://localhost:5173/roster at 1280px. Focus lands on each name link and that row's action buttons, never on an avatar. The rotor lists each player's name once, with no unnamed or duplicate entries."
    why_human: "Automated tests prove aria-hidden + tabIndex=-1 and the role=link list; real browser focus traversal and a real screen reader are the end-to-end confirmation."
  - test: "Desktop row layout (SC-4, ROST-16). Run the plan's console one-liner D; if no linked row reads photo:true, also run the photo swap S, then reload."
    expected: "WHERE: http://localhost:5173/roster at 1280px, DevTools console. Every av reads 40x40; link reads 40x40 for linked rows and null for deactivated rows; rowH is equal across photo/initials and linked/unlinked single-line rows. For S: rowAfter equals rowBefore and link reads 40x40 (a taller rowAfter means align-middle failed)."
    why_human: "Row height and baseline gap are layout facts jsdom cannot compute."
  - test: "Phone layout and tap (SC-1, SC-4). Run the plan's one-liner P at 390 then at 360, tap/click the first card's avatar, reload after each."
    expected: "WHERE: http://localhost:5173/roster in Chrome DevTools device toolbar, Responsive, width 390 then 360 (md:hidden card stack). P returns linked:true, av 36x36, link 36x36, nameTruncates:true, avatarClearsName:true, docOverflowX <= 0. Tapping the avatar lands on /players/{id}. With touch emulation on there is no hover ring (expected: Tailwind gates hover on (hover: hover))."
    why_human: "Truncation and overflow need a layout engine."
  - test: "Deactivated player (SC-3, browser half). Hover and click a dimmed, struck-through player's avatar. If none exists, deactivate one BY HAND (native confirm, never via browser automation), then reactivate it afterwards. Never click Delete."
    expected: "WHERE: http://localhost:5173/roster at 1280px. No maroon ring, default cursor, clicking does nothing and the URL stays /roster."
    why_human: "Cursor and hover appearance are visual; A5 already proves no anchor and no navigation in jsdom."
  - test: "Optional: reduced motion. DevTools > Rendering > emulate prefers-reduced-motion: reduce, hover an active avatar."
    expected: "WHERE: http://localhost:5173/roster at 1280px. Ring switches colour instantly instead of fading over 150ms."
    why_human: "Transition timing is visual."
  - test: "Record UAT findings as text by row index. Do not commit real player names or screenshots of the live roster (minors' names)."
    expected: "WHERE: 112-UAT.md in .planning/phases/112-roster-avatar-link/. Findings contain measurements and row indices only."
    why_human: "Judgment-tier prohibition governing the UAT itself."
---

# Phase 112: Roster Avatar Link Verification Report

**Phase Goal:** On `/roster`, clicking a player's photo (or initials) opens that player's page the same way the name does, in both the desktop table and the phone card stack, without adding a second stop for keyboard or screen-reader users and without disturbing the row layout.
**Verified:** 2026-09-30
**Status:** human_needed
**Re-verification:** No, initial verification

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Clicking an active player's avatar opens `/players/{id}` (same as name) on desktop and in the phone card stack | VERIFIED | `columns.tsx:37-42` and `PlayerTable.tsx:130-134` branch on `active` and render `PlayerAvatarLink`, which builds `to={`/players/${props.id}`}`. Route `/players/:id` exists at `App.tsx:43`; `/roster` renders `RosterPage` -> `PlayerTable`. Tests A1/A3 assert the href equals the name link's href; A2/A3 click through MemoryRouter and assert the location becomes `/players/7`. Verifier reproduced the base red-check: with `columns.tsx`/`PlayerTable.tsx` restored from `80fb6d3e`, A1-A4 fail (4 failed, 27 passed). |
| 2 | Exactly one tab stop / AT link per player (the name); avatar link hidden from AT | VERIFIED | `PlayerAvatarLink.tsx` sets `aria-hidden="true"` and `tabIndex={-1}`, and gives the link no text or label. A1/A3/A4 assert both attributes and that `getAllByRole('link')` returns exactly the names in row order, after proving the avatar anchors exist, so the check cannot pass vacuously. Verifier mutation run (aria-hidden and tabIndex removed): A1, A3, A4 **and** the five pre-existing ROST-11 order tests plus both StatefulHarness tests go red, so the one-link guarantee is enforced by both the old and the new tests. A real-browser Tab/VoiceOver pass is queued as a UAT confirmation. |
| 3 | Deactivated player's avatar is not a link; clicking does nothing | VERIFIED | The call sites render the bare `PlayerAvatar` when `!active`, so there is no anchor at all (not a pointer-disabled one). A5 asserts no `closest('a')` on two deactivated avatars in both renderers, plus a click that leaves the location at `/roster`. Verifier reproduced M1 (active ternary forced true): A4 and A5 fail (2 failed, 29 passed). |
| 4 | Hover cue visible, avatar stays a circle, row height/layout unchanged at 1280px and 360-390px incl. long names, confirmed in a real browser | UNCERTAIN (human) | Static evidence only. The wrapper class list is `inline-flex shrink-0 rounded-full align-middle cursor-pointer` plus a descendant ring-colour hover. There is no size, padding, margin, border or offset change, and `PlayerAvatar.tsx` is byte-identical to base. The production build emits `:hover [data-slot=avatar]{--tw-ring-color:#8b1c1c}` (grep count 1 in `dist/assets/index-BD5tNuEO.css`) inside `@media (hover:hover)`, and also the `motion-reduce` rule. No dev server was running (`lsof :5173 :8080` empty), so the verifier gathered **no real-browser evidence**. The roadmap SC itself requires the browser check. Routed to human verification. |
| 5 | `npm run lint && npm run test && npm run build` green; new tests red-checked | VERIFIED | Verifier ran each once: lint exit 0; test exit 0, `Test Files 46 passed (46)`, `Tests 590 passed (590)` (default parallelism); build exit 0, 0 `error TS`. Red-check was independently reproduced in a throwaway worktree, not taken from the SUMMARY: base call sites give A1-A4 red, M1 gives A4/A5 red. |

**Score:** 4/5 roadmap truths verified; 1 awaits human browser verification (0 present-but-behavior-unverified).

### Plan must_haves (supplementary)

| Plan truth | Status | Evidence |
|------------|--------|----------|
| D-01: `PlayerAvatar.tsx` byte-identical to base, so other screens gain no link | VERIFIED | `git diff --quiet 80fb6d3e HEAD -- PlayerAvatar.tsx App.tsx package.json package-lock.json` exits 0 |
| D-04/D-05 class contract + emitted hover rule | VERIFIED (static) | Class string read from source; built-CSS grep = 1 |
| D-06: name-link classes unchanged; no shared hover utility | VERIFIED | Exact-string grep: 1 match each in `columns.tsx`/`PlayerTable.tsx`; no `group-hover`/`peer-hover` in the three roster files |
| Only the four planned files changed under `frontend`/`backend` | VERIFIED | `git diff --stat 80fb6d3e HEAD -- frontend backend` lists exactly PlayerAvatarLink.tsx, PlayerTable.test.tsx, PlayerTable.tsx, columns.tsx; backend empty |
| Empty-roster edge (A6), mixed active/deactivated (A4), initials fallback linked like photo | VERIFIED | Tests present and green. See note IN-02 below: the photoUrl fixtures render initials under jsdom, so the **photo** path is covered only by the browser UAT |
| Layout/overflow/hover truths (UC overflow, ROST-16 row layout, backstop hover truth) | UNCERTAIN (human) | Same as SC-4 |

### Prohibitions

| Prohibition | Tier | Disposition |
|-------------|------|-------------|
| Do not modify `PlayerAvatar.tsx` / add links elsewhere | test | Holds today (verifier git diff). No committed test pins it, so per fail-closed rules it is **flagged: point-in-time evidence, no wired enforcement**. Per CLAUDE.md calibration rule 1 (guard against accidents, not deliberate owner edits), I recommend accepting it rather than adding a guard. |
| Avatar link hidden from AT and Tab | test | Enforced: A1/A3/A4 plus the pre-existing order tests (mutation-proven above) |
| No anchor on deactivated avatar, not even a pointer-disabled one | test | Enforced: A5 (click assertion catches a `pointer-events-none` anchor, since jsdom ignores pointer-events) plus M1 |
| No backend / route / dependency changes | test | Holds today (verifier git diff). **Flagged: point-in-time, no wired enforcement.** Same recommendation: accept |
| No size/ring/position change on hover | judgment | LLM-judge (non-authoritative): holds. Only `--tw-ring-color` changes on hover. Human confirms in UAT item 1/3 |
| No hover coupling between avatar and name | judgment | LLM-judge (non-authoritative): holds (no group/peer hover, name classes unchanged). Human confirms in UAT item 1 |
| No class-name layout assertion in a committed test | judgment | LLM-judge (non-authoritative): holds. A1-A6 assert hrefs, attributes, roles, anchors and location only |
| No Delete / automated Deactivate during browser checks | judgment | Pending: applies to the UAT, not yet run |
| No real player names or roster screenshots committed | judgment | Pending: applies to the UAT (human item 7) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/roster/PlayerAvatarLink.tsx` | pointer-only aria-hidden Link around unchanged PlayerAvatar | VERIFIED | 21 lines, substantive, imported by both call sites |
| `frontend/src/features/roster/columns.tsx` | desktop photo cell branches on `row.original.active` | VERIFIED | lines 37-42 |
| `frontend/src/features/roster/PlayerTable.tsx` | card row branches on `player.active`, size sm, first flex child | VERIFIED | lines 130-134, sibling of `flex-1 min-w-0` name box |
| `frontend/src/features/roster/PlayerTable.test.tsx` | describe `avatar link (ROST-13..16)` A1-A6 | VERIFIED | 31/31 in file; full suite 590/590 |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| columns.tsx photo cell | PlayerAvatarLink | ternary on `row.original.active` (same field as name cell) | WIRED |
| PlayerTable.tsx card row | PlayerAvatarLink | ternary on `player.active`, `size="sm"` | WIRED |
| PlayerAvatarLink | `/players/:id` route (`App.tsx:43`) | `` Link to={`/players/${props.id}`} `` | WIRED (A2/A3 navigate) |
| wrapper hover class | Avatar root `[data-slot=avatar]` | descendant selector, emitted in built CSS | WIRED (static); visual effect -> UAT |
| `/roster` route | PlayerTable | `App.tsx:53` -> `RosterPage.tsx:120` | WIRED |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| PlayerAvatarLink href | `id` | `Player.id` from the same row object the name link reads | Yes | FLOWING |
| Link vs bare branch | `active` | `Player.active`, the same field as the name link's branch | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Frontend lint | `npm run lint` | exit 0 | PASS |
| Frontend unit suite (single full run) | `npm run test` | 46 files / 590 tests passed | PASS |
| Type-check + build | `npm run build` | exit 0, 0 `error TS` | PASS |
| Hover rule emitted | `grep -o -F ':hover [data-slot=avatar]{--tw-ring-color:#8b1c1c}' dist/assets/index-*.css` | 1 | PASS |
| Base red-check (scratch worktree) | call sites from `80fb6d3e`, `vitest run PlayerTable.test.tsx` | 4 failed (A1-A4) / 27 passed | PASS (tests have teeth) |
| M1 (scratch worktree) | active ternary -> `true` at both sites | 2 failed (A4, A5) / 29 passed | PASS |
| AT mutation (scratch worktree) | drop `aria-hidden`/`tabIndex` | A1, A3, A4 + 5 ROST-11 order tests + 2 StatefulHarness tests fail | PASS |

Scratch worktree removed afterwards; `git status --porcelain` clean.

### Probe Execution

Not applicable. The phase declares no `probe-*.sh` scripts and is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| ROST-13 | 112-01 | Click avatar on `/roster` opens `/players/{id}`, desktop + phone stack | SATISFIED | SC-1 |
| ROST-14 | 112-01 | One link per player for keyboard/SR; avatar hidden + skipped by Tab | SATISFIED | SC-2 (browser Tab/VoiceOver is a UAT confirmation, not a gap) |
| ROST-15 | 112-01 | Deactivated avatar not a link | SATISFIED | SC-3 |
| ROST-16 | 112-01 | Hover cue, stays a circle, no layout change at desktop and 360-390px **(verified in a real browser)** | NEEDS HUMAN | Static evidence only; the requirement text itself demands a browser check that has not happened |

No orphaned requirements: REQUIREMENTS.md maps exactly ROST-13..16 to Phase 112, and all four are declared in the plan.

**REQUIREMENTS.md status drift:** the executor already flipped all four rows to `[x]` / `Complete`. ROST-13, ROST-14 and ROST-15 are backed by red-checked tests and can stay `Complete`. **ROST-16 should be held until UAT passes.** Its own wording says "(verified in a real browser)", and no browser has been opened (the SUMMARY says so too). I recommend setting it back to `[ ]` / `Pending`, an enum value both `mark-complete` paths accept, so the UAT can flip it forward. The ROADMAP phase checkbox (line 59) is correctly still `[ ]`.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (none) | - | No TBD/FIXME/XXX/TODO/HACK/placeholder in the three source files | - | - |
| `PlayerTable.test.tsx` | ~577 | The pre-existing StatefulHarness Radix-dialog test's selector was narrowed to `tbody a:not([aria-hidden="true"])` | Info | Planned (named in the plan's artifact list). Its expected order is unchanged, and the AT mutation run proves it still reds if the avatar link becomes AT-visible |
| `columns.tsx:37`, `PlayerTable.tsx:130` | - | Review IN-01: active avatars are AT-hidden while deactivated avatars still expose initials/alt | Info | Harmless consequence of D-02 + D-03, since the name is always present. Disposition still `open` in 112-REVIEW-DISPOSITION.md; accept or fix at UAT |
| `PlayerTable.test.tsx:665,690` | - | Review IN-02: `photoUrl` fixtures render initials under jsdom, so the photo path is not exercised by the tests | Info | Assertions remain valid (they key on `[data-slot=avatar]`). The photo-avatar layout case is covered by UAT item 3 (one-liner D or swap S) |

No blockers.

### Human Verification Required

#### 1. Desktop click, hover and decoupling

**Test:** Click an active avatar, go back. Hover an active avatar, then the name. Hover a photo avatar if one exists.
**Expected:** WHERE: http://localhost:5173/roster, manager, 1280px window. Click lands on `/players/{id}`. Avatar hover turns the ring from grey to maroon with a pointer cursor, nothing moves, and the name does not underline. Name hover underlines the name and leaves the ring grey.
**Why human:** jsdom has no hover or rendering.

#### 2. Desktop Tab order

**Test:** Click the heading, Tab through two rows; optional VoiceOver Links rotor.
**Expected:** WHERE: http://localhost:5173/roster at 1280px. Focus visits names and action buttons only, never an avatar. The rotor lists each name once.
**Why human:** Real focus traversal and screen-reader confirmation.

#### 3. Desktop row layout (one-liner D, plus S if no linked photo row)

**Expected:** WHERE: http://localhost:5173/roster at 1280px, DevTools console. av 40x40; link 40x40 or null; equal rowH across single-line rows; S gives rowAfter == rowBefore.
**Why human:** Layout.

#### 4. Phone layout and tap (one-liner P at 390 then 360)

**Expected:** WHERE: http://localhost:5173/roster, DevTools Responsive at 390 then 360. linked:true, 36x36 av and link, nameTruncates:true, avatarClearsName:true, docOverflowX <= 0. Tap navigates to `/players/{id}`.
**Why human:** Layout and truncation.

#### 5. Deactivated player

**Expected:** WHERE: http://localhost:5173/roster at 1280px. No maroon ring, default cursor, click stays on `/roster`. Deactivate and reactivate by hand only (native confirm). Never click Delete.
**Why human:** Visual cursor and hover; native confirm blocks automation.

#### 6. Optional: reduced motion

**Expected:** WHERE: http://localhost:5173/roster at 1280px with prefers-reduced-motion emulated. The ring switches colour instantly.

#### 7. UAT record hygiene

**Expected:** WHERE: `.planning/phases/112-roster-avatar-link/112-UAT.md`. Findings by row index only, with no real names and no screenshots of the live roster.

### Gaps Summary

There are no gaps. The code delivers SC-1, SC-2, SC-3 and SC-5. The verifier reproduced each one independently: it re-ran the full frontend gate and repeated the red-check and mutation runs in a throwaway worktree, without relying on the SUMMARY. SC-4, the browser half of ROST-16, is unverified by design: the roadmap requires a real browser, and none was run. The phase therefore waits on the end-of-phase UAT above, and ROST-16 should go back to `Pending` in REQUIREMENTS.md until that UAT passes. Two test-tier prohibitions (PlayerAvatar untouched; no backend, route or dependency changes) hold today but have no committed enforcement. Under the CLAUDE.md calibration rules, accepting them is the recommended disposition, not adding a guard.

---

_Verified: 2026-09-30_
_Verifier: Claude (gsd-verifier)_
