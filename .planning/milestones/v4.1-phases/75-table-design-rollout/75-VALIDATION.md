---
phase: 75
slug: table-design-rollout
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-07-30
---

# Phase 75 — Validation Strategy

> Per-phase validation contract, written retroactively (State B: no VALIDATION.md existed).
> This phase was already executed (75-01..75-05) and had a `75-VERIFICATION.md` at completion,
> but a Nyquist gap audit found five real coverage gaps. All five have been filled with executed,
> passing behavioral tests as of this document.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 + @testing-library/react (no jest-dom — plain `toBeTruthy()`/`toBeNull()` convention) |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npx vitest run --no-file-parallelism src/path/to/File.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run build && npx vitest run --no-file-parallelism` |
| **Estimated runtime** | ~225s for the full unit suite (29 files), lint + build add ~15s |

**Known flake:** full-parallel `vitest run` (default) is flaky on this box (GetLinkDialog/PlayerTradingCard timeout-class failures under contention) — `--no-file-parallelism` is the deterministic signal, used for every run in this document.

---

## Sampling Rate

- **After every task commit:** run the touched test file directly
- **After every plan wave / before sign-off:** full suite (`npx vitest run --no-file-parallelism`)
- **Before `/gsd:verify-work`:** full suite must be green — confirmed at the bottom of this document
- **Max feedback latency:** ~230s (full suite), ~3-10s per file

---

## Per-Requirement Verification Map

| Requirement | Gap | Behavior Verified | Test Type | Automated Command | File | Status |
|---|---|---|---|---|---|---|
| TBL-01 | — | Human-approved throwaway HTML mockup exists, resolves W/L/D tint question | Manual (by construction) | N/A | `.planning/phases/75-table-design-rollout/sketch/APPROVED-SKETCH.md` | ✅ manual, recorded |
| TBL-02 | GAP-3 | `/matches` maroon header; exact retuned `rgba(...)` tints per W/L/D result; SCHEDULED rows untinted; Result badge keeps solid colors independent of row tint | unit (RTL) | `npx vitest run --no-file-parallelism src/features/match/MatchTable.test.tsx` | `frontend/src/features/match/MatchTable.test.tsx` | ✅ green |
| TBL-02 | GAP-2 | Mobile card Delete renders in its own `flex justify-end mt-2` row (not the top row); `stopPropagation` guard blocks card navigation on Delete click while other clicks still navigate | unit (RTL) | `npx vitest run --no-file-parallelism src/features/match/MatchTable.test.tsx` | `frontend/src/features/match/MatchTable.test.tsx` | ✅ green |
| TBL-03 | GAP-4 | `/tournaments` header carries maroon `BRAND_TABLE_HEADER_CLASS`; tournament rows carry no semantic row tint (D-12 does not apply here) | unit (RTL) | `npx vitest run --no-file-parallelism src/features/tournament/TournamentTable.test.tsx` | `frontend/src/features/tournament/TournamentTable.test.tsx` | ✅ green |
| TBL-04 | GAP-1 | `LeagueStandingsTable`: shell (not `<table>`) carries `min-w-[620px]` inside `overflow-x-auto` (regression guard, commit 2b71045); `isOurTeam` row carries both `bg-muted/50` AND `font-bold`, no left-marker/badge; maroon header; inline-edit enter/save/cancel state machine; `confirm()` guard on remove-team | unit (RTL) | `npx vitest run --no-file-parallelism src/features/tournament/LeagueStandingsTable.test.tsx` | `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` | ✅ green |
| TBL-05 | (covered by GAP-2/GAP-3/GAP-4 above) | Mobile card-stacks reachable and action-complete for `/matches` and `/tournaments`; existing `TournamentTable.test.tsx`/`MatchTable.test.tsx` card-stack tests plus the new ones | unit (RTL) | (same commands as above) | (same files) | ✅ green |
| — (shared infra, no single REQ) | GAP-5 | `BrandTable`: maroon header; emptyMessage + colSpan; default `BRAND_TABLE_ROW_CLASS` when `rowClassName` omitted; caller's `rowClassName` rendered as-is (no default bleed-through — T-75-02-03); `cursor-pointer`/`onClick` wiring only when `onRowClick` provided | unit (RTL) | `npx vitest run --no-file-parallelism src/components/ui/brand-table.test.tsx` | `frontend/src/components/ui/brand-table.test.tsx` | ✅ green |
| — (shared infra, no single REQ) | GAP-5 | `PageShell`: `#f8fafc`/`min-h-screen` background; title via `PAGE_TITLE_CLASS`; literal `maxWidth` prop honored (custom + default `max-w-5xl`); title row omitted when neither `title` nor `actions` supplied, but shown for `actions`-only | unit (RTL) | `npx vitest run --no-file-parallelism src/components/layout/PageShell.test.tsx` | `frontend/src/components/layout/PageShell.test.tsx` | ✅ green |

*Status: ✅ green (all 5 gaps resolved, tests executed and passing) · none escalated*

---

## Wave 0 Requirements

None — all five gaps were closed against existing, unmodified implementation files. No test scaffolding/framework installs were needed (vitest + RTL already configured project-wide).

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|--------------------|
| Human approval of the throwaway HTML mockup and its D-12/D-15 picks | TBL-01 | By construction — TBL-01 requires a human to look at `tables-desktop.html`/`tables-mobile.html` in a browser and record a design decision; there is no behavior to assert against in code, only a recorded human judgment | Already satisfied: open `.planning/phases/75-table-design-rollout/sketch/tables-desktop.html` and `tables-mobile.html` in a browser; approval is recorded in `sketch/APPROVED-SKETCH.md` (dated 2026-07-28), which subsequent plans (75-02..75-05) treat as the binding contract |
| Visual fidelity to the approved sketch (exact pixel/spacing match, not just class-string presence) | TBL-02/TBL-03/TBL-04/TBL-05 | The tests in this phase assert Tailwind class strings and DOM structure (the CSS *values* the sketch specifies), not rendered pixels — a class string can be technically present while a browser/Tailwind config change silently alters its visual effect | Load `/matches`, `/tournaments`, and a tournament detail page in a running dev server at both desktop and sub-`md` mobile widths; compare against `sketch/tables-desktop.html` and `sketch/tables-mobile.html` side by side |

---

## Validation Sign-Off

- [x] All five submitted gaps have an automated, executed, passing test
- [x] No gap marked SKIP without escalation (none were skipped; none required escalation)
- [x] Full frontend gate green: `npm run lint` (0 errors), `npm run build` (tsc + vite clean), `npx vitest run --no-file-parallelism` — **29 files / 230 tests passed** (up from the pre-existing 26 files / 206 tests baseline; +3 new files, +24 new tests)
- [x] No watch-mode flags used in any command in this document
- [x] Feedback latency ~230s for full suite, well under any practical CI budget
- [x] `nyquist_compliant: true` set in frontmatter above

**Approval:** approved 2026-07-30 (Nyquist gap-fill pass)
