---
phase: "128"
slug: "address-tech-debt-v6-0-review-residuals"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-23"
---

# Phase 128 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Reconstructed from artifacts by `/gsd-validate-phase 128` (State B). The phase has no requirement
> IDs; it is tracked by review-finding ids and D-128-01..13 (`128-CONTEXT.md`), which stand in the
> Requirement column below.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (frontend), JUnit 5 + Surefire/Failsafe with Testcontainers (backend) |
| **Config file** | `frontend/vite.config.ts`, `backend/pom.xml` |
| **Quick run command** | `npm --prefix frontend run test -- <test file>` / `mvn -B -f backend/pom.xml verify -Dit.test=PlayerControllerIT` |
| **Full suite command** | `npm --prefix frontend run lint && npm --prefix frontend run build && npm --prefix frontend run test -- --no-file-parallelism` and `mvn -B -f backend/pom.xml verify` |
| **Estimated runtime** | ~60 s frontend, ~180 s backend verify (Docker) |

---

## Sampling Rate

- **After every task commit:** Run the task's quick command
- **After every plan wave:** Run both full suite commands
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** ~180 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 128-01-01 | 01 | 1 | 126 WR-01, D-128-01..03 | — | N/A | unit (spy) | `npm --prefix frontend run test -- src/features/match/useMatchMutations.test.ts` | ✅ | ✅ green |
| 128-01-02 | 01 | 1 | 126 WR-01, D-128-01..03 | — | N/A | unit (spy) | `npm --prefix frontend run test -- src/features/match/useMatchMutations.test.ts src/features/import/useImportMutations.test.ts` | ✅ | ✅ green |
| 128-01-03 | 01 | 1 | D-128-02, D-128-03 | — | N/A | unit (spy) + gate | `npm --prefix frontend run test -- src/features/match/useStatsMutations.test.ts src/features/tournament/useTournamentMutations.test.ts` | ✅ | ✅ green |
| 128-02-01 | 02 | 1 | 124 IN-01, D-128-04 | — | N/A | component | `npm --prefix frontend run test -- src/features/roster/PlayerTable.test.tsx` | ✅ | ✅ green |
| 128-02-02 | 02 | 1 | 124 IN-04, 124 IN-05, D-128-07, D-128-08 | — | N/A | component + gate | `npm --prefix frontend run test -- src/features/roster/PlayerTable.test.tsx src/features/roster/RosterPage.test.tsx` | ✅ | ✅ green (layout half manual, below) |
| 128-03-01 | 03 | 1 | 124 IN-02, D-128-05 | — | N/A | integration | `mvn -B -f backend/pom.xml verify -Dit.test=PlayerControllerIT` | ✅ | ✅ green |
| 128-03-02 | 03 | 1 | 124 IN-03, D-128-06 | — | N/A | integration | `mvn -B -f backend/pom.xml verify` | ✅ | ✅ green |
| 128-03-03 | 03 | 1 | 126 IN-02, 126 IN-03, D-128-09, D-128-10 | — | N/A | component + gate | `npm --prefix frontend run test -- src/features/tournament/TournamentForm.test.tsx src/features/player-detail/PlayerTradingCard.test.tsx` | ✅ | ✅ green |
| 128-04-01 | 04 | 2 | D-128-11, D-128-12 | — | N/A | gate + status query | both full suites + `verification.status` for 123-127 | ✅ | ✅ green |
| 128-04-02 | 04 | 2 | D-128-11 | — | N/A | checkpoint (human-action) | — (operator refresh, resolved) | — | ✅ done |
| 128-04-03 | 04 | 2 | D-128-11, D-128-12 | — | N/A | status query | `verification.status` for 123-127 reads passed; covered_files hygiene grep | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Notes: 128-03-01 changes no observable output by design (D-128-05), so the IT pins the POST response's
empty activity fields rather than a red-checked behaviour change. 126 IN-02 is a comment-only edit;
the comparator line is byte-identical and covered by the existing `PlayerTradingCard.test.tsx`.
Last green runs, with all Phase 128 code in place: the full `mvn -B verify` at `3a98b51d` (no
`backend/` file changed after it), and the frontend gate (673 tests) after the review-fix round's
last code commit `5d7c7cfd`, re-run at HEAD by the 128 verifier. The review-fix round added the
128 WR-01 spy cases in `useMatchMutations.test.ts` and the 128 IN-05 test in
`TournamentTable.test.tsx`, both red-checked.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Divider and Delete wrap together on the roster pill row | 124 IN-04, D-128-07 | jsdom has no layout engine, so no vitest test can observe wrapping (CLAUDE.md § UI Components) | WHERE: `http://localhost:5173/roster`, manager login, DevTools 360x740 then 768px. Wherever a pill row wraps, the divider and Delete sit on one line, divider first; no lone divider; no horizontal scroll at 360px. Full steps: `128-02-SUMMARY.md` § Human check queued |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 180s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-23
