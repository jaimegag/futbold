---
phase: "112"
slug: "roster-avatar-link"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-30"
---

# Phase 112 — Validation Strategy

> Reconstructed after execution by `/gsd-validate-phase 112` (State B: no VALIDATION.md, SUMMARY present).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (jsdom) + Testing Library |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npx vitest run src/features/roster/PlayerTable.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~2 seconds (quick), ~60 seconds (full) |

---

## Sampling Rate

- **After every task commit:** Run the quick command
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 112-01-01 | 01 | 1 | ROST-13 | — | N/A | unit | `npx vitest run src/features/roster/PlayerTable.test.tsx` (A1, A2) | ✅ | ✅ green |
| 112-01-02 | 01 | 1 | ROST-13 | — | N/A | unit | same file (A3) | ✅ | ✅ green |
| 112-01-02 | 01 | 1 | ROST-14 | — | Avatar link is aria-hidden with tabIndex -1, so each player has one AT/Tab link | unit | same file (A1, A3, A4, A6) | ✅ | ✅ green |
| 112-01-02 | 01 | 1 | ROST-15 | — | Deactivated avatar has no anchor at all | unit | same file (A5, given teeth by mutation run M1) | ✅ | ✅ green |
| 112-01-02 | 01 | 1 | ROST-16 | — | N/A | build-output grep | `grep -c -F ':hover [data-slot=avatar]{--tw-ring-color:#8b1c1c}' frontend/dist/assets/index-*.css` returns 1 | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Re-run 2026-09-30: `PlayerTable.test.tsx` 31/31 passed; built-CSS grep returned 1.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Hover ring shifts #b8b8c8 → #8b1c1c, pointer cursor, no movement, no name/avatar hover coupling | ROST-16 | jsdom has no layout or hover engine (CLAUDE.md UI Components) | `112-UAT.md` tests 1, 6 — passed 2026-09-30 |
| Row heights equal across photo/initials and linked/unlinked rows; 40x40 desktop, 36x36 phone, name truncates at 390/360 | ROST-16 | Layout cannot be observed in jsdom | `112-UAT.md` tests 3, 4 (one-liners D, S, P) — passed 2026-09-30 |
| Real-browser Tab order and VoiceOver rotor | ROST-14 | Unit tests cover the role/tabIndex contract; the rotor needs a real AT | `112-UAT.md` test 2 — passed 2026-09-30 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-09-30

## Validation Audit 2026-09-30
| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
