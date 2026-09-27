---
phase: "108"
slug: "token-view-header"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-26"
---

# Phase 108 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Reconstructed after
> execution (State B) from 108-01-PLAN.md, 108-01-SUMMARY.md's `coverage:` block, and
> 108-VERIFICATION.md.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (jsdom) + @testing-library/react |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npx vitest run src/features/player-view/PlayerViewHeader.test.tsx src/features/player-detail/PlayerDetailPage.test.tsx` |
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
| 108-01-01 | 01 | 1 | VIEW-10 | — | Header shows only name, jersey, photo; token appears only in the link href | unit | `npx vitest run src/features/player-view/PlayerViewHeader.test.tsx src/features/player-detail/PlayerDetailPage.test.tsx` | ✅ | ✅ green |
| 108-01-01 | 01 | 1 | VIEW-11 | — | N/A | unit | `npx vitest run src/features/player-view/PlayerViewHeader.test.tsx` | ✅ | ✅ green |
| 108-01-02 | 01 | 1 | VIEW-10 | — | N/A | unit | `npx vitest run src/features/player-view/PlayerViewHeader.test.tsx` | ✅ | ✅ green |
| 108-01-02 | 01 | 1 | VIEW-11 | T-108-04 | Stress name via one-shot prefix only; .env.local never edited | manual | — (real-browser layout, see Manual-Only) | — | ✅ green (UAT) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Coverage mapping (from 108-01-SUMMARY.md `coverage:`): D1 (name as sole h1, `#N` beneath) and D2
(nav on player row, tournament-page `<p>` variant, no truncation in team row) are covered by
T1–T6 plus the page-level h1 test; D3 (empty/boundary/precision/encoding edges) by T7–T8. Every
assertion was proven red before being trusted (base-restore 7/7 failed; forced-h1 mutation
isolates T5), re-run independently in 108-VERIFICATION.md.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| At 360/390px the configured and 50-char stress team names wrap in full, a long player name wraps in its row, manager/viewer layouts unchanged (D4 / D-10, SC-3, SC-4) | VIEW-11 | jsdom has no layout engine; wrapping, clipping and horizontal overflow are only observable in a real browser | 108-UAT.md tests 1–4 — all passed 2026-09-26 |
| No capture of a real player's token view is committed | — | Judgment-tier prohibition | 108-UAT.md test 5 — passed 2026-09-26 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-09-26

## Validation Audit 2026-09-26
| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
