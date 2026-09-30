---
phase: "111"
slug: "copy-link-feedback"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-30"
---

# Phase 111 — Validation Strategy

> Per-phase validation contract, reconstructed after execution (State B) from 111-01/02 PLAN + SUMMARY,
> 111-VERIFICATION.md and 111-REVIEW-DISPOSITION.md. SHARE-03 was already covered by C0–C11; five
> review-fix behaviours that no committed test pinned were filled with C12–C16 (commit `e5782147`).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (jsdom) + React Testing Library |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npx vitest run src/features/roster/GetLinkDialog.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~2 seconds (quick), ~60 seconds (full) |

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 111-01-01 | 01 | 1 | SHARE-03 | — | N/A | unit | `npx vitest run src/features/roster/GetLinkDialog.test.tsx -t "C0\|C1\|C2"` | ✅ | ✅ green |
| 111-01-02 | 01 | 1 | SHARE-03 | — | Missing Clipboard API is a failure, never a false "Copied" (D-05) | unit | `npx vitest run src/features/roster/GetLinkDialog.test.tsx -t "C3\|C4"` | ✅ | ✅ green |
| 111-01-03 | 01 | 1 | SHARE-03 | — | N/A | unit | `npx vitest run src/features/roster/GetLinkDialog.test.tsx -t "C5\|C6"` | ✅ | ✅ green |
| 111-01 review fix WR-01 | 01 | 1 | SHARE-03 | — | Stale copy result dropped after close/re-click | unit | `npx vitest run src/features/roster/GetLinkDialog.test.tsx -t "C7\|C12\|C15\|C16"` | ✅ | ✅ green |
| 111-01 review fix WR-02 | 01 | 1 | SHARE-03 | — | Previous player's token never written into the next player's dialog | unit | `npx vitest run src/features/roster/GetLinkDialog.test.tsx -t "C8\|C13\|C14"` | ✅ | ✅ green |
| 111-02-01 | 02 | 2 | SHARE-03 | — | N/A | unit + manual | `npx vitest run src/features/roster/GetLinkDialog.test.tsx -t "C9\|C10\|C11"` | ✅ | ✅ green |
| 111-02-02 | 02 | 2 | SHARE-03 | — | N/A | doc grep | `grep -c '^\| UC-6 \|' .planning/phases/111-copy-link-feedback/111-UI-SPEC.md` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

### Gap fills (C12–C16, `e5782147`)

Each was red-checked against a one-line removal of the guard it pins and failed on an assertion, not a
query or timeout. `GetLinkDialog.tsx` is unchanged by that commit.

| Test | Pins | Red-check mutation → failure |
|------|------|------------------------------|
| C12 | WR-01 catch guard: a write that rejects after close shows no alert on reopen | drop catch-branch supersession guard → alert rendered |
| C13 | `resetGenerate()` on close: a failed Generate's error does not survive close+reopen | remove `resetGenerate()` → stale error text present |
| C14 | Late Generate invalidates the pinned player's token key | invalidate by `player?.id` → called with B's id, not A's |
| C15 | IN-04: a superseded failure still logs | move `console.error` below the guard → 0 calls |
| C16 | Unmount clears the 2000ms revert timer | no-op unmount cleanup → `clearTimeout` not called with that timer id |

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Copy/Copied button and URL row end inside the dialog at 360px and 1280px in both label states; long unbroken name wraps (IN-05) | SHARE-03 (G-111-4) | jsdom has no layout engine; C9–C11 only pin which element carries each class | Measure right edges vs DialogContent content box in a real browser (recorded in 111-02-SUMMARY.md M lines and 111-VERIFICATION.md, re-measured after `9264ed54`) |
| Real clipboard write in a browser | SHARE-03 | jsdom stubs `navigator.clipboard` | 111-UAT.md tests 1–3 (passed) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-09-30

## Validation Audit 2026-09-30

| Metric | Count |
|--------|-------|
| Gaps found | 5 |
| Resolved | 5 |
| Escalated | 0 |

Full gate at `e5782147`: lint clean, 46 files / 584 tests green, build passes.
