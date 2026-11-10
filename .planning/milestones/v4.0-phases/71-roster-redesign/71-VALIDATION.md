---
phase: 71
slug: roster-redesign
status: verified
nyquist_compliant: true
wave_0_complete: true
created: 2026-07-22
---

# Phase 71 — Validation Strategy

> Per-phase validation contract. Reconstructed retroactively (State B) from the
> three SUMMARY.md files; two coverage gaps found and filled with automated tests.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.x + @testing-library/react (jsdom) |
| **Config file** | `frontend/vitest.config.ts` (via `vite.config.ts`) |
| **Quick run command** | `cd frontend && npx vitest run src/features/roster` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~2s (roster suite) · full gate ~40s |

Note: full `vitest run` is flaky under default file-parallelism on this box —
use `npx vitest run --no-file-parallelism` (or `npm run build`) for the
authoritative signal (documented in CLAUDE.md / project memory).

---

## Sampling Rate

- **After every task commit:** `npx vitest run src/features/roster`
- **After every plan wave:** `npm run lint && npm run test && npm run build`
- **Before `/gsd:verify-work`:** Full gate green
- **Max feedback latency:** ~40 seconds (full gate)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------------|-----------|-------------------|-------------|--------|
| 71-01 | 01 | 1 | ROST-07 (sketch-first approval) | N/A (throwaway docs) | manual | — | n/a | ✅ manual gate |
| 71-02 | 02 | 1 | ROST-07 (page shell + table container) | XSS-safe (React auto-escape) | unit | `vitest run src/features/roster/PlayerTable.test.tsx` | ✅ | ✅ green |
| 71-03 avatar | 03 | 1 | ROST-08 (id-seeded avatar color, never row.index) | correct color seed | unit | `vitest run src/features/roster/PlayerAvatar.test.ts` | ✅ (added) | ✅ green |
| 71-03 actions | 03 | 1 | ROST-07 (icon-button actions + aria-labels) | a11y label per action; confirm() on delete | unit | `vitest run src/features/roster/PlayerTable.test.tsx` | ✅ | ✅ green |
| 71-03 positions | 03 | 1 | ROST-09 / POS-04 (Preferred/Actual badge columns) | no raw-HTML sink | unit | `vitest run src/features/roster/PlayerTable.test.tsx` | ✅ (added) | ✅ green |
| 71-03 sort/dimming | 02/03 | 1 | ROST-08 (sorting, inactive dimming, jersey #) | behavior preserved | unit | `vitest run src/features/roster/PlayerTable.test.tsx` | ✅ | ✅ green |
| 71-03 actual-roles | 03 | 1 | ROST-09 (deriveActualRoles read-time logic) | div-by-zero guard, share threshold | unit | `vitest run src/features/roster/actualRole.test.ts` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covered all phase requirements — no new framework/config
needed. Two behaviour gaps found during this audit were filled retroactively:

- [x] `src/features/roster/PlayerAvatar.test.ts` — avatar fallback color seeded by
  `(id >>> 0) % PALETTE.length` (id-derived, modulo-wrap, distinct-per-id, large-id
  unsigned form) — closes ROST-08 gap
- [x] `src/features/roster/PlayerTable.test.tsx` — Preferred (`PositionBadge`) +
  Actual (`ActualRoleBadge`) chips render as two separate columns, silent empty
  state for no derived roles — closes ROST-09 / POS-04 gap

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Sketch-first design approval | ROST-07 | Human judgment gate (throwaway HTML approved before build) — inherently non-automatable | Verified in 71-01 (human-verify checkpoint, commit `9a82843`); recorded in APPROVED-SKETCH.md |
| Maroon header inversion, rounded corners, roomier rows, platinum ring, hover feedback | ROST-07/08 | Visual/CSS presentation — asserted in code but confirmed by eye | Covered by 71-UAT.md (6/6 passed; 2 visual regressions caught + fixed) |

---

## Validation Sign-Off

- [x] All tasks have automated verify or a documented manual-only gate
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (2 gaps filled)
- [x] No watch-mode flags (all commands use `vitest run`)
- [x] Feedback latency < 40s
- [x] `nyquist_compliant: true` set in frontmatter

## Validation Audit 2026-07-22

| Metric | Count |
|--------|-------|
| Gaps found | 2 |
| Resolved (automated tests added) | 2 |
| Escalated (manual-only) | 0 |

**Approval:** approved 2026-07-22
