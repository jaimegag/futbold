---
phase: 24
slug: ci-bracket-quick-fixes
status: verified
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-12
---

# Phase 24 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.x + jsdom |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npm test` |
| **Full suite command** | `cd frontend && npm test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** `cd frontend && npx tsc --noEmit`
- **After every plan wave:** `cd frontend && npm test`
- **Before `/gsd-verify-work`:** Full suite must be green

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 24-01-01 | 01 | 1 | CI-01 | T-24-01 | CI actions use Node 24-native versions | manual | see Manual-Only | — | ✅ manual-verified |
| 24-02-01 | 02 | 1 | BUG-01 | T-24-02 | Bracket invalidated on match create/edit | manual | see Manual-Only | — | ✅ manual-verified |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. No new test files needed.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| CI pipeline runs without Node.js deprecation warnings for checkout, setup-java, setup-node | CI-01 | Action version correctness is verified by running the GitHub Actions pipeline — no unit test can assert that a remote action bundle targets a specific Node.js version. The workflow YAML is statically verifiable via grep. | 1. Push to `main`. 2. Open GitHub Actions. 3. Confirm `test-backend`, `test-frontend`, and `deploy` jobs complete without deprecation warnings about Node.js 20. |
| Cup bracket refreshes without page reload after match create/edit | BUG-01 | Cache invalidation behavior requires a running app + browser interaction. No TanStack Query test harness is set up in this project (no `@testing-library/react` QueryClientProvider wrapper exists yet). TypeScript compilation confirms structural correctness; code review confirmed the query key matches `CupBracketSection`. | 1. Open a cup tournament's bracket view. 2. Add a new match assigned to a cup round. 3. Confirm the bracket section updates in place without a browser reload. 4. Edit an existing match's round assignment. 5. Confirm the bracket updates again immediately. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or manual-only justification
- [x] TypeScript compilation (`npx tsc --noEmit`) confirms structural correctness for both tasks
- [ ] BUG-01 automated test — deferred (no QueryClient test harness in project yet)
- [x] No watch-mode flags
- [x] `nyquist_compliant: false` — 2 manual-only items, no automated tests generated

**Approval:** manual-verified 2026-04-12

---

## Validation Audit 2026-04-12

| Metric | Count |
|--------|-------|
| Gaps found | 2 |
| Resolved (manual-only) | 2 |
| Escalated | 0 |

## Validation Audit 2026-04-12 (re-run)

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |

*No new gaps. VALIDATION.md already current from prior run.*
