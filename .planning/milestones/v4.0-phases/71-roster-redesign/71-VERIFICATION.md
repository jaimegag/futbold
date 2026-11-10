---
phase: 71-roster-redesign
verified: 2026-07-21T23:10:00Z
status: passed
score: 5/5 success criteria verified
overrides_applied: 0
---

# Phase 71: Roster Redesign Verification Report

**Phase Goal:** The roster (`/players`) is visually and structurally redesigned through an approved sketch, without regressing existing table behaviors or the position conventions Phase 70 established.
**Verified:** 2026-07-21
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths / Success Criteria

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC-1 | A throwaway sketch was human-approved before any React code was written | VERIFIED | `.planning/phases/71-roster-redesign/sketch/APPROVED-SKETCH.md` begins `"Approved 2026-07-20"` and records both picks (icon buttons, card-stack "Compact A"). Git timestamps confirm strict ordering: sketch commits `0f888aa` (2026-07-20T19:38:36-04:00), `9a82843` (2026-07-20T22:53:16-04:00), `91170db` (2026-07-20T22:54:38-04:00) all precede the first React commit `e09e01e` (2026-07-20T23:38:03-04:00) and all subsequent 71-02/71-03 React commits (`9c36670`, `d0e1b70`, `61aed08`, `4f04284`, `dec62b6`). No React file under `frontend/src/features/roster/` was touched before the sketch approval commit. |
| SC-2 | `/players` stays table-first and distinct from `/cards` — no routing merge | VERIFIED | `frontend/src/App.tsx` still declares separate `<Route path="/cards" element={<CardsPage />} />` and `/players` routes; `git log` shows the `cards/` feature directory received zero commits during Phase 71 (last touch was Phase 60, pre-dating this phase). `RosterPage.tsx` still renders `<PlayerTable>` (a `<table>`-based TanStack Table on desktop, `md:` breakpoint), not a card grid. |
| SC-3 | Sorting (default jerseyNumber asc), active/inactive dimming, jersey display preserved; avatar color keys off `player.id % PALETTE.length`, never `row.index` | VERIFIED | `PlayerTable.tsx:34-36` retains `useState<SortingState>([{ id: 'jerseyNumber', desc: false }])`; `PlayerTable.test.tsx` asserts `aria-sort="ascending"` on the `#` header by default (green, see Behavioral Spot-Checks). Inactive rows: `PlayerTable.tsx:87` desktop `'opacity-60 bg-muted/30 [&_td]:py-3'`, `:125` mobile `'opacity-60 bg-muted/30 rounded-md border p-3'` — dimming class string preserved verbatim. Jersey number rendered in its own column (`columns.tsx:32-35`, `#`) and in the mobile card (`PlayerTable.tsx:142`, `#{player.jerseyNumber}`). Avatar color: `PlayerAvatar.tsx:21-24` — `PlayerAvatar({ name, photoUrl, id })` computes `PALETTE[(id >>> 0) % PALETTE.length]`; `columns.tsx:28` passes `id={row.original.id}`; `PlayerTable.tsx:130` (mobile) passes `id={player.id}`. `grep -n "row.index" columns.tsx PlayerTable.tsx` returns zero matches — the old index-seed is fully removed. |
| SC-4 | Preferred-vs-actual position info surfaced (two columns) without regressing PositionBadge/ActualRoleBadge conventions | VERIFIED | `columns.tsx:52-77` keeps two distinct columns headered exactly `"Preferred Positions"` and `"Actual Positions"` (not merged), with the Actual Positions cell returning `null` for empty roles (silent empty state, D-09, preserved). `PositionBadge.tsx` is byte-identical to its pre-phase-71 contract: `POSITION_GROUP` map (gk/def/mid/fwd) and `GROUP_CLASSES` `{ default, selected }` both present, no Tailwind-gradient conversion. `ActualRoleBadge.tsx` unchanged — still `<Badge variant="secondary">`, explicitly does not import/extend `PositionBadge`, preserving the outline+color vs. solid+neutral style-contrast distinction (D-04). |
| SC-5 | Frontend lint + vitest + build all green | VERIFIED | Re-run independently by this verifier (not taken from SUMMARY claims): `cd frontend && npm run lint` → clean, no output/errors. `npx vitest run --no-file-parallelism` → `Test Files 21 passed (21)`, `Tests 156 passed (156)`, 0 failures. `npm run build` → `tsc -b && vite build` completed, exit 0, `dist/` assets emitted (only a chunk-size advisory warning, not an error). |

**Score:** 5/5 success criteria verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `.planning/phases/71-roster-redesign/sketch/roster-desktop.html` | Throwaway desktop mockup, both row-action treatments | VERIFIED | Exists, committed at `0f888aa`/`9a82843`, referenced as final approved artifact in `APPROVED-SKETCH.md`. |
| `.planning/phases/71-roster-redesign/sketch/roster-mobile.html` | Throwaway mobile mockup, both mobile treatments | VERIFIED | Exists, same commits; APPROVED-SKETCH.md records the Compact A pick from this file. |
| `.planning/phases/71-roster-redesign/sketch/APPROVED-SKETCH.md` | Recorded design contract | VERIFIED | Begins `"Approved 2026-07-20"`, records both picks, explicit no-regress conventions, and the D-01 refinement rationale. |
| `frontend/src/features/roster/RosterPage.tsx` | Restyled header shell, unchanged data wiring | VERIFIED | Maroon title underline (`border-b-[3px] border-[#8b1c1c]`) added; both `useQuery` calls, `positionBreakdownError` console.error effect, `actualRoleByPlayerId`, and all handlers (`handleEdit/handleDeactivate/handleReactivate/handleDelete/handleCloseForm`) unchanged; `confirm()` guards intact on deactivate/delete only. No summary band/logo strip added. |
| `frontend/src/features/roster/PlayerTable.tsx` | Roomier container, active/inactive treatment, mobile card-stack | VERIFIED | Desktop table wrapped in `hidden md:block`; mobile card-stack in `md:hidden` implements Compact A (avatar+name+jersey+actions in top row, Pref/Actual rows below); `[&_td]:py-3` roomier padding; maroon-header inversion (`bg-[#8b1c1c]`) matches the D-01 refinement, no active-row tint (matches APPROVED-SKETCH.md's explicit rejection of the tint). |
| `frontend/src/features/roster/PlayerAvatar.tsx` | Bigger, platinum-ringed, id-seeded avatar | VERIFIED | `size-10` (40px), `ring-2 ring-[#b8b8c8]`, color from `id`. Note: does not implement the 36px/2.5px-ring mobile variant called for in APPROVED-SKETCH.md (see WR-01 below — advisory, non-blocking per task instructions). |
| `frontend/src/features/roster/columns.tsx` | Restyled avatar cell, position columns, row actions | VERIFIED | `"Preferred Positions"` / `"Actual Positions"` headers present; icon-button actions (Pencil/Power/Link2/Trash2) with `aria-label` on each; Delete visually separated (`<span className="w-px h-4 bg-border mx-1">`) and destructive-styled, positioned last. |
| `frontend/src/features/roster/ActualRoleBadge.tsx` | Distinct actual-role chip | VERIFIED | Unchanged; `Badge variant="secondary"`, explicit comment documenting it deliberately does not reuse `PositionBadge`. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `columns.tsx` avatar cell | `PlayerAvatar` color seed | `player.id % PALETTE.length` | WIRED | `columns.tsx:28` passes `id={row.original.id}`; `PlayerAvatar.tsx:24` consumes `id` (not `index`). |
| `PlayerTable.tsx` mobile card | `PlayerAvatar` color seed | `player.id % PALETTE.length` | WIRED | `PlayerTable.tsx:130` passes `id={player.id}`. |
| `columns.tsx` Delete button | `RosterPage.handleDelete` confirm() guard | `onDelete` prop chain | WIRED | `RosterPage.tsx:74-78` `handleDelete` still calls `confirm(...)` before `deletePlayer.mutate`; `columns.tsx` and `PlayerTable.tsx` mobile block add no confirm() of their own (guard lives only in `RosterPage.tsx`, per plan). |
| `PlayerTable.tsx` default sort | `jerseyNumber` ascending | `useState<SortingState>` initial value | WIRED | `PlayerTable.tsx:34-36`; confirmed green via `PlayerTable.test.tsx` aria-sort assertion. |
| `APPROVED-SKETCH.md` | `71-02-PLAN.md` / `71-03-PLAN.md` | design-contract `read_first` | WIRED | Both plans' `<context>` blocks reference `sketch/APPROVED-SKETCH.md`; both plans' outputs (header-maroon inversion, icon buttons, Compact A card-stack, 40px/ring-2 avatar) match the contract's specified values. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Lint clean | `cd frontend && npm run lint` | No errors/warnings output | PASS |
| Unit suite (authoritative, non-parallel per CLAUDE.md flakiness note) | `cd frontend && npx vitest run --no-file-parallelism` | `Test Files 21 passed (21)`, `Tests 156 passed (156)` | PASS |
| Type-check + production build | `cd frontend && npm run build` | `tsc -b && vite build` exit 0, `dist/` emitted | PASS |
| No `row.index` avatar-seed regression | `grep -n "row.index" frontend/src/features/roster/columns.tsx frontend/src/features/roster/PlayerTable.tsx` | No matches (exit 1) | PASS |
| `/cards` untouched during Phase 71 | `git log --oneline -- frontend/src/features/cards/` | Last commit `563babf` (Phase 60), nothing since | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| ROST-07 | 71-01, 71-02, 71-03 | Roster visually/structurally redesigned via approved sketch; `/players` stays table-first, `/cards` not merged | SATISFIED | SC-1, SC-2 evidence above. |
| ROST-08 | 71-02, 71-03 | Existing table behaviors preserved (sorting, dimming, jersey numbers, id-seeded avatar color) | SATISFIED | SC-3 evidence above. |
| ROST-09 | 71-03 | Reworked position info surfaced without regressing PositionBadge/ActualRoleBadge conventions | SATISFIED | SC-4 evidence above. |

No orphaned requirements: `.planning/REQUIREMENTS.md` maps only ROST-07/08/09 to Phase 71, and all three are declared across the three plans' `requirements:` frontmatter — full coverage, no gaps.

### Anti-Patterns Found

No blocker-level anti-patterns (TBD/FIXME/XXX, empty implementations, hardcoded-empty stub props) found in the four files reviewed by `71-REVIEW.md` (`PlayerAvatar.tsx`, `PlayerTable.tsx`, `RosterPage.tsx`, `columns.tsx`) or independently re-read by this verifier.

Advisory findings carried forward from `71-REVIEW.md` (status `issues_found`, 0 critical / 3 warning / 3 info) — **non-blocking per this verification's scope**, recorded here for visibility only:

| File | Finding | Severity | Impact |
|------|---------|----------|--------|
| `PlayerAvatar.tsx:21-33` | WR-01: avatar hardcodes `size-10`/`ring-2` for both desktop and mobile, rather than the APPROVED-SKETCH.md 40px-desktop/36px-mobile + 2px/2.5px-ring split | Warning | Cosmetic sizing deviation only; does not affect any must-have truth (avatar still bigger, still platinum-ringed, still id-seeded). |
| `columns.tsx:80-144` vs `PlayerTable.tsx:144-199` | WR-02: row-action markup (icons, aria-labels, Deactivate/Reactivate branch) duplicated verbatim between desktop and mobile instead of a shared component | Warning | Maintainability risk (already diverging in size classes), not a functional defect — both copies currently correct and tested-green. |
| `PlayerTable.test.tsx` | WR-03: no test coverage for the mobile card-stack or the aria-label a11y requirement | Warning | Test-suite passes (156/156) but doesn't cover the new mobile block; a future refactor could regress it silently. |
| `columns.tsx:123`, `PlayerTable.tsx:181` | IN-01: "Get link" aria-label casing inconsistent with sibling labels | Info | Cosmetic screen-reader phrasing only. |
| `PlayerTable.tsx:201-226` | IN-02: mobile Pref/Actual wrapper renders empty gap when player has no positions on either axis | Info | Minor visual artifact for an edge case (no data on either axis). |
| `PlayerAvatar.tsx:11-19` | IN-03: `initials()` returns empty string for blank name | Info | Pre-existing helper, unchanged by this phase. |

These were explicitly flagged by the orchestrator's instructions as advisory-only and do not gate the phase goal.

### Human Verification Required

None. All must-haves were verifiable via code inspection, git history, and independently re-run automated commands (lint/test/build). No visual-only or real-time-behavior items remain unresolved — the visual direction itself was already gated through the SC-1 human-approval checkpoint in 71-01, which produced the auditable `APPROVED-SKETCH.md` artifact used as ground truth here.

### Gaps Summary

No gaps. All 5 success criteria (SC-1 through SC-5) are independently verified against the codebase — not merely asserted by SUMMARY.md. The three advisory warnings from `71-REVIEW.md` are real but explicitly scoped as non-blocking follow-ups by the verification task and do not prevent goal achievement.

---

_Verified: 2026-07-21_
_Verifier: Claude (gsd-verifier)_
