---
phase: 17
slug: match-event-table-guest-save-fix
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-26
---

# Phase 17 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (frontend) / Maven + Testcontainers (backend) |
| **Config file** | `frontend/vite.config.ts` / `backend/pom.xml` |
| **Quick run command** | `cd frontend && npm run build` |
| **Full suite command** | `cd frontend && npm run build && cd ../backend && mvn test -pl . -Dtest="MatchServiceTest"` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd frontend && npm run build`
- **After every plan wave:** Run full suite
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 17-01-01 | 01 | 1 | IMPT-10 | type-check | `cd frontend && npm run build` | ✅ | ⬜ pending |
| 17-01-02 | 01 | 1 | IMPT-10 | type-check | `cd frontend && npm run build` | ✅ | ⬜ pending |
| 17-01-03 | 01 | 1 | IMPT-10 | type-check | `cd frontend && npm run build` | ✅ | ⬜ pending |
| 17-01-04 | 01 | 1 | IMPT-10 | compile | `cd backend && mvn compile -q` | ✅ | ⬜ pending |
| 17-01-05 | 01 | 1 | IMPT-10 | compile | `cd backend && mvn compile -q` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Save events on match with guest substitutions — no validation error | IMPT-10 | Requires browser + real CSV-imported match data with guest players | 1. Import a CSV with guest player subs. 2. Open the match. 3. Click "Save events". 4. Confirm no validation error shown. |
| Guest names persist as italic labels after manual save | IMPT-10 | Requires browser interaction + DB round-trip | 1. Save events on a match with guest subs. 2. Reload. 3. Confirm guest names still appear italic in the event table. |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
