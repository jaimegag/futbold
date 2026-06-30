---
phase: 58
slug: table-a11y-null-date-sort
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-06-30
---

# Phase 58 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Extracted from 58-RESEARCH.md §Validation Architecture.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 + @testing-library/react 16.3.2 |
| **Config file** | `frontend/vitest.config.ts` (`environment: 'jsdom'`, `globals: true`, no setupFiles) |
| **Quick run command** | `cd frontend && npm run test` (runs `vitest run` — all tests, one-shot) |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~2 seconds (unit suite) |

**Note:** `@testing-library/jest-dom` is installed (v6.9.1) but NOT configured in setupFiles. New tests must use standard vitest matchers (`.toBeDefined()`, `.toBe()`, `.toBeNull()`, `.toContain()`) + direct `.getAttribute()` for DOM assertions — NOT `.toBeInTheDocument()`. No `@testing-library/user-event` installed — use `fireEvent`.

---

## Sampling Rate

- **After every task commit:** Run `cd frontend && npm run test` (full vitest suite — fast, ~2s)
- **After every plan wave:** Run `cd frontend && npm run lint && npm run test && npm run build`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** ~2 seconds (unit), ~30s incl. build

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 58-01-01 | 01 | 1 | A11Y-01 | — | SortableHeader renders `<button>` inside `<th>`; aria-sort reflects getIsSorted(); non-sortable cols have no button/aria-sort | unit | `cd frontend && npm run test` | ❌ W0 (SortableHeader.test.tsx new) | ⬜ pending |
| 58-02-01 | 02 | 2 | A11Y-01, SORT-01 | — | MatchTable uses SortableHeader; matchDate null rows last both directions | unit | `cd frontend && npm run test` | ✅ extend MatchTable.test.tsx | ⬜ pending |
| 58-02-02 | 02 | 2 | A11Y-01, SORT-01 | — | TournamentTable uses SortableHeader; startDate null rows last both directions | unit | `cd frontend && npm run test` | ✅ extend TournamentTable.test.tsx | ⬜ pending |
| 58-03-01 | 03 | 2 | A11Y-01 | — | PlayerTable uses SortableHeader (newly interactive headers) | unit | `cd frontend && npm run test` | ❌ W0 (PlayerTable.test.tsx new) | ⬜ pending |
| 58-0x-gate | all | — | all SC5 | — | Frontend gate green | gate | `cd frontend && npm run lint && npm run test && npm run build` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `frontend/src/components/SortableHeader.test.tsx` — NEW (button present, aria-sort asc/desc/none, non-sortable has none, click toggles sort)
- [ ] `frontend/src/features/roster/PlayerTable.test.tsx` — NEW (no existing PlayerTable tests)
- [ ] Extend `frontend/src/features/match/MatchTable.test.tsx` — aria-sort + null-date-last (both directions)
- [ ] Extend `frontend/src/features/tournament/TournamentTable.test.tsx` — aria-sort + null-date-last (both directions)

*No framework install needed — vitest + RTL already installed and configured.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Real-browser keyboard sort (Tab to header, Enter/Space toggles) | A11Y-01 | jsdom does not fire a native button's click on keyDown; element-type assertion covers the contract but live Enter/Space activation needs a browser | Tab to a sortable header in /matches, press Enter and Space, confirm sort toggles and focus ring is visible |
| Visible focus ring appearance | A11Y-01 | Visual judgment | Keyboard-focus a header; confirm the shadcn focus-visible ring renders |

*Automated tests cover button-presence, aria-sort state, click-toggle, and null-last ordering (both directions). The two items above are the human-UAT residue.*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (3 new/extended test files)
- [x] No watch-mode flags (`vitest run`, one-shot)
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-06-30
