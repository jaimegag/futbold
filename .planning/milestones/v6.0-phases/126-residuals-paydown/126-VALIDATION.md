---
phase: "126"
slug: "residuals-paydown"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-21"
---

# Phase 126 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

Reconstructed after execution (state B) from the five PLAN/SUMMARY pairs, 126-VERIFICATION.md and
126-UAT.md. Every code requirement (IMPT-21, TEST-27, CARD-27, MATCH-16, TEST-28) has a committed,
green application test that was red-checked against the unfixed code. The two doc requirements
(DOC-29, DOC-30) carry no test by locked decision: the phase goal says "no new guard", and a test
asserting doc wording or front-matter keys would be a guard on prose (CLAUDE.md calibration rule 5).
They were proven once by each task's `<automated>` verify and are listed as manual-only below. No
new test was written by this audit; none was missing.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Spring Boot Test + Testcontainers (backend); vitest + Testing Library (frontend); bash `scripts/__tests__/` (doc links) |
| **Config file** | `backend/pom.xml` (Surefire `*Test`, Failsafe `*IT`); `frontend/vite.config.ts` |
| **Quick run command** | `mvn -B -f backend/pom.xml test -Dtest=CsvImportServiceTest`; `cd frontend && npx vitest run src/features/tournament/TournamentForm.test.tsx` |
| **Full suite command** | `mvn -B -f backend/pom.xml verify` (Docker); `cd frontend && npm run lint && npm run build && npm run test -- --no-file-parallelism`; `bash scripts/__tests__/doc-links.test.sh` (clean worktree) |
| **Estimated runtime** | ~4 min backend verify, ~50 s frontend suite, ~5 s doc links |

---

## Sampling Rate

- **After every task commit:** the task's `<automated>` verify (each plan's SUMMARY records it)
- **After every plan wave:** full backend verify after 126-01 and 126-02; full frontend gate after 126-03 and 126-04; doc links after 126-05
- **Before `/gsd-verify-work`:** full suite green at HEAD (orchestrator re-run 2026-10-21: frontend 659/659; backend surefire 201/0, failsafe 114/0 across nine ITs; doc links 6/0)
- **Max feedback latency:** ~4 minutes (backend verify)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 126-01-01 | 01 | 1 | MATCH-16 | T-126-01 | `hasMatches` on every tournament response, false until a match exists, no migration | integration (raw JSON) | `mvn -B -f backend/pom.xml verify` → `TournamentControllerIT` | ✅ | ✅ green |
| 126-01-02 | 01 | 1 | MATCH-16 | T-126-02, T-126-03, T-126-04 | Changed squad size with matches → 409 before any write (9→7, 9→11, 7→9, NULL→9); same size accepted; missing size still 400 | integration | `mvn -B -f backend/pom.xml verify` → `TournamentControllerIT` (32/32) | ✅ | ✅ green |
| 126-02-01 | 02 | 1 | IMPT-21 | T-126-05 | Attach-mode 7v7 refusal names a 9v9 tournament's match; create-mode text unchanged; each mode asserts its own exact string | unit | `mvn -B -f backend/pom.xml test -Dtest=CsvImportServiceTest` | ✅ | ✅ green |
| 126-02-02 | 02 | 1 | TEST-27 | T-126-06 | NULL squad size translates as 7 at confirm level, as a row on the existing parameterized test (no new method) | unit | `mvn -B -f backend/pom.xml test -Dtest=CsvImportServiceTest` (63/63) | ✅ | ✅ green |
| 126-03-01 | 03 | 1 | CARD-27 | T-126-07 | Rounded-pct tie broken on raw minutes, then pitch order | component | `cd frontend && npx vitest run src/features/player-detail/PlayerTradingCard.test.tsx` | ✅ | ✅ green |
| 126-03-02 | 03 | 1 | TEST-28 | T-126-08 | Same-session failed Regenerate keeps the confirm step enabled (R7) | component | `cd frontend && npx vitest run src/features/roster/GetLinkDialog.test.tsx` | ✅ | ✅ green |
| 126-04-01 | 04 | 2 | MATCH-16 | T-126-09 | Edit form for a tournament with matches: Squad Size select disabled, exact note shown | component | `cd frontend && npx vitest run src/features/tournament/TournamentForm.test.tsx` | ✅ | ✅ green |
| 126-04-02 | 04 | 2 | MATCH-16 | T-126-10 | Unlocked Edit form, Add form, and a stale form's 409 shown in the root error | component | `cd frontend && npx vitest run src/features/tournament/TournamentForm.test.tsx` (7/7) | ✅ | ✅ green |
| 126-04-03 | 04 | 2 | MATCH-16 | — | `hasMatches` in the eleven typed fixtures; full frontend gate | type-check + full suite | `cd frontend && npm run lint && npm run build && npm run test -- --no-file-parallelism` (659/659) | ✅ | ✅ green |
| 126-05-01 | 05 | 2 | DOC-29 | T-126-11 | 11v11 sentences reworded, 1-3-2-3 LB/RB carve-out written, both refusal texts quoted | one-shot plan verify (`DOC29_OK`) + doc links | `bash scripts/__tests__/doc-links.test.sh` (6/0, clean worktree) | ✅ | ✅ green |
| 126-05-02 | 05 | 2 | DOC-30 | — | Operator decision recorded (option-a, commit `ee467626`) | decision checkpoint | n/a | n/a | ✅ green |
| 126-05-03 | 05 | 2 | DOC-30 | T-126-12 | Four archived SUMMARYs use `requirements-completed`; `summary-extract` reads all six IDs | one-shot plan verify (`DOC30_OK`) | `~/.claude/gsd-core/bin/gsd_run query summary-extract <file> --fields requirements_completed` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Locked Squad Size select renders greyed out with the note under it; note wraps at 390px with no horizontal scroll | MATCH-16 (D-126-07) | jsdom has no layout engine; ROADMAP SC3 requires a real browser | 126-UAT.md test 1 — passed 2026-10-21 |
| Position-mapping doc wording (DOC-29) | DOC-29 | A test on doc wording is a guard on prose (calibration rule 5; phase goal "no new guard") | Plan 126-05 Task 1 verify; doc-links keeps the citations live in CI |
| Archived SUMMARY front-matter key (DOC-30) | DOC-30 | Same: no front-matter guard by decision | Plan 126-05 Task 3 verify via `summary-extract` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 300s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-21
