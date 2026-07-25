---
phase: 72
slug: match-view-redesign
status: verified
nyquist_compliant: true
wave_0_complete: true
created: 2026-07-24
---

# Phase 72 — Validation Strategy

> Per-phase validation contract. Reconstructed retroactively (State B) from
> 72-01/72-02 PLAN + SUMMARY artifacts, then gaps filled to nyquist-compliance.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.x + @testing-library/react |
| **Config file** | `frontend/vitest.config.ts` (+ `frontend/vite.config.ts`) |
| **Quick run command** | `cd frontend && npx vitest run src/features/match --no-file-parallelism` |
| **Full suite command** | `cd frontend && npm run test` |
| **Estimated runtime** | ~20s (match feature subset); full suite longer |

> **Flakiness note (project memory):** full `vitest run` is flaky under default
> parallelism on this box. For the true per-file result use
> `--no-file-parallelism`; `npm run build` is the deterministic type-check signal.

---

## Sampling Rate

- **After every task commit:** Run the quick command (match subset)
- **After every plan wave:** Run the full suite
- **Before `/gsd-verify-work`:** Full suite green + `npm run build` clean
- **Max feedback latency:** ~20s (feature subset)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 72-01-* | 01 | 1 | MATCH-04, MATCH-05 | T-72-01-01 | Sketch uses fabricated data only (no PII) | manual (design gate) | — (throwaway HTML; human-verify checkpoint) | ✅ | ✅ green (UAT) |
| 72-02-01 | 02 | 1 | MATCH-04 | T-72-02-01 | Scoreboard renders escaped names; centered score, orientation flip, W/L/D badge, no-score `–` | unit | `npx vitest run src/features/match/MatchScoreboard.test.tsx --no-file-parallelism` | ✅ | ✅ green |
| 72-02-01 | 02 | 1 | MATCH-05 | T-72-02-03 | Legacy CANCELLED renders in scoreboard without crash / no badge | unit | `npx vitest run src/features/match/MatchScoreboard.test.tsx --no-file-parallelism` | ✅ | ✅ green |
| 72-02-02 | 02 | 1 | MATCH-05 | T-72-02-02 / T-72-02-05 | Read-only status pill renders in header outside `canWrite` guard; `STATUS_PILL_LABEL` maps SCHEDULED/COMPLETED/CANCELLED | integration | `npx vitest run src/features/match/MatchDetailPage.test.tsx --no-file-parallelism` | ✅ | ✅ green |
| 72-02-02 | 02 | 1 | MATCH-05 | T-72-02-02 | Manager Select reduced to Scheduled+Completed; legacy CANCELLED shown as current value without being an addable option | integration | `npx vitest run src/features/match/MatchDetailPage.test.tsx --no-file-parallelism` | ✅ | ✅ green |
| 72-02-02 | 02 | 1 | MATCH-06 | T-72-02-04 | No-regress: `SquadPicker`/`PlayerStatsTable` still receive real `matchStatus={match.status}` | integration | `npx vitest run src/features/match/MatchDetailPage.test.tsx --no-file-parallelism` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. Retroactive gap-fill added
one new integration test file (`MatchDetailPage.test.tsx`); no framework install
or shared-fixture scaffolding was required.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Responsive scoreboard layout at ~375px mobile | MATCH-06 | Layout/visual responsiveness is not meaningfully assertable in jsdom (no real viewport/CSS layout) | Open `/matches/:id` at ~375px width; confirm three-column name/score/name grid stays legible, names truncate with tooltip, sections stack without overflow |
| Approved sketch design fidelity (maroon stripe accent, score-anchor) | MATCH-04 | Throwaway HTML design gate — visual approval by human | Recorded in `sketch/APPROVED-SKETCH.md`; human "lgtm" gate satisfied in 72-01 |
| Single-page "all info included" visual integrity (Squad/Events/Stats intact below header) | MATCH-06 | Full-page visual composition — structural passthrough is automated (above), visual integrity is UAT | Covered by `72-UAT.md`; confirm sections render and function below the new header |

---

## Validation Sign-Off

- [x] All requirements have `<automated>` verify (MATCH-04/05/06) or documented manual-only rationale
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (gap-fill added `MatchDetailPage.test.tsx`)
- [x] No watch-mode flags (all commands use `vitest run`)
- [x] Feedback latency < ~20s (feature subset)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-07-24

---

## Validation Audit 2026-07-24

| Metric | Count |
|--------|-------|
| Gaps found | 2 (MATCH-05 status pill/Select; MATCH-06 matchStatus passthrough) |
| Resolved | 2 |
| Escalated | 0 |

New test: `frontend/src/features/match/MatchDetailPage.test.tsx` (7 tests, adversarially verified — each fails when its requirement is violated). MATCH-06 responsive-mobile portion recorded as manual-only. Gate: single-file test 7/7 green, `npm run build` clean, `npm run lint` 0 errors, impl files untouched.
