---
phase: "106"
slug: "match-timeline-substitution-accessibility-refactor"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-25"
---

# Phase 106 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Reconstructed from
> artifacts (State B) after execution, UAT (3/3 passed) and security verification (threats_open: 0).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (jsdom) + @testing-library/react |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npx vitest run src/features/match/MatchEventTimeline.test.tsx src/features/match/MatchEventsSection.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~2 seconds (quick), ~10 seconds (full unit suite) plus build |

---

## Sampling Rate

- **After every task commit:** Run the quick command (49 tests)
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite must be green (it was: 44 files / 528 tests, lint 0, build OK)
- **Max feedback latency:** ~10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 106-01-01 | 01 | 1 | MATCH-13, MATCH-15 | T-106-01, T-106-02 | Announcement text matches the visible count. Checkbox row and region are the same nodes across the toggle | unit | quick command (test "keeps the checkbox row and its live region as the same nodes…", `MatchEventTimeline.test.tsx:817`) | ✅ | ✅ green |
| 106-01-02 | 01 | 1 | MATCH-13, MATCH-15 | T-106-01, T-106-02 | Plural, refetch, singular and no-region edges. Existing assertions unedited (D-04: diff since `991f9128` adds 147 lines, removes 0) | unit | quick command (`:900`, `:917`, `:941`, `:944`) + full suite | ✅ | ✅ green |
| 106-02-01 | 02 | 2 | MATCH-14 | T-106-03, T-106-05, T-106-06 | Toggle-off hidden-only state at a measured 1280px. Throwaway-only writes | real-browser (manual) | psql verify gates in 106-02-PLAN Task 1 (`count = 1`, `2\|0`) | n/a | ✅ executed |
| 106-02-02 | 02 | 2 | MATCH-14 | T-106-03, T-106-04, T-106-05 | Same at a measured 390px. Cleanup; snapshot identical; no image tracked | real-browser (manual) + shell | psql count `= 0`, snapshot `diff` empty, `git status --porcelain -- frontend backend` empty | n/a | ✅ executed |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

The DOM contract behind MATCH-14 is also covered by automated tests: the exact hidden-only copy, 0
listitems and the '(2)' label in the substitutions-only, toggle-off state. See the Phase 104 D-08
tests and the `:817` test. Only its layout facts (placement below the row, left alignment, no
clipping or overflow at 1280/390) need a browser.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Hidden-only message sits below the checkbox row, left-aligned, unclipped, with no horizontal overflow at 1280px and 390px | MATCH-14 | jsdom has no layout engine, so no vitest test can observe rects or overflow (CLAUDE.md, UI Components). The requirement itself specifies a real-browser check | Executed in 106-02 through the same-origin iframe harness (innerWidth measured 1280 / 390). Evidence is in 106-02-SUMMARY. UAT test 1 was accepted 2026-09-25 |
| Spoken VoiceOver announcement "N substitutions hidden" | MATCH-13 (optional) | Assistive-technology output can't be observed from the DOM. The polite role=status contract is unit-tested | Confirmed by the user in `106-UAT.md` test 3 (http://localhost:5173/matches/17) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags (`vitest run`, one-shot)
- [x] Feedback latency < 10s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-09-25
