---
phase: "96"
slug: "position-vocabulary-import-translation"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-16"
---

# Phase 96 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

Reconstructed from artifacts (state B) after execution — no VALIDATION.md was seeded at plan time.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + AssertJ (backend, Maven); Vitest 3 (frontend); bash (13 suites in `scripts/__tests__/`) |
| **Config file** | `backend/pom.xml`; `frontend/vitest.config.ts` |
| **Quick run command** | `cd backend && mvn -B test` · `cd frontend && npm run test` |
| **Full suite command** | `cd backend && mvn -B verify` · `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | backend unit ~4s, `verify` ~110s (7 Testcontainers ITs, Docker required); frontend ~35s tests + ~2s build |

**No watch-mode flags.** `mvn -B test` and `vitest run` (via `npm run test`) are both one-shot.

---

## Sampling Rate

- **After every task commit:** `mvn -B test -Dtest=<Class>` for the touched class
- **After every plan wave:** `mvn -B test` + the full frontend gate
- **Before `/gsd-verify-work`:** `mvn -B verify` green (the only command that exercises the 7 ITs)
- **Max feedback latency:** ~4s scoped, ~110s full backend

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 96-01-01 | 01 | 1 | POS-07 | T-96-03 | Two independently maintained vocabulary sources cannot drift apart unnoticed | unit | `mvn -B test -Dtest=PositionTest` · `npx vitest run src/types/position.test.ts src/features/stats/PositionBreakdownTable.test.tsx` | ✅ | ✅ green |
| 96-01-02 | 01 | 2 | IMPT-13 | T-96-01 | An out-of-vocabulary code passes through rather than corrupting a row (residual R-96-01, accepted) | unit (TDD) | `mvn -B test -Dtest=CsvImportServiceTest` | ✅ | ✅ green |
| 96-02-01 | 02 | 2 | IMPT-13, TEST-21 | T-96-02 | No real player data reaches the git index | unit | `mvn -B test -Dtest=CsvImportServiceTest` | ✅ | ✅ green |
| 96-02-02 | 02 | 2 | — | — | N/A — `checkpoint:decision`, resolved by operator (Option A) | checkpoint | — | N/A | ✅ resolved |
| 96-02-03 | 02 | 2 | TEST-21 | T-96-02, T-96-04, T-96-05 | Header shape cannot silently mis-assign position minutes; opponent-goal coverage cannot be silently dropped | unit | `mvn -B test -Dtest=CsvParserTest` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Whole-phase evidence:** `mvn -B verify` 90/90 with all seven Testcontainers ITs executed and none
skipped; frontend lint clean, 440/440 across 42 files, `npm run build` green; `csv-cleanup.test.sh`
13/13, `ci-wiring.test.sh` 41/41, `doc-links.test.sh` 6/6 — each matching its README assertion count.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. No framework install, no stub files, and no
new config were needed — every requirement landed in a test class that already existed
(`PositionTest`, `position.test.ts`, `PositionBreakdownTable.test.tsx`, `CsvParserTest`) or in
`CsvImportServiceTest`, which this phase created via a real RED→GREEN cycle.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `LCM`/`RCM` render as green badges matching CAM/CM/LM/RM, including the selected ring | POS-07 | jsdom has no colour or layout engine. `POSITION_GROUP`/`GROUP_CLASSES` are statically verified to map both codes to the mid group's exact class strings, but the rendered result is unprovable by a vitest assertion | Roster → Add/Edit player → "Main positions" picker. Confirmed pass 2026-09-16 |
| Picker grid reflows by wrapping at 360px with the last row fully visible, no horizontal scrollbar | POS-07 | Reflow at a specific viewport is a layout property jsdom cannot observe | DevTools device toolbar at 360px, same picker. Confirmed pass 2026-09-16 |
| `LCM`, `CAM`, `RCM` render as three dots on one line, `LM`/`RM` lower and wider | POS-07 | `PITCH` coordinates are statically confirmed, but rendered dot placement is jsdom-unobservable | Stats → By Tournament → pitch diagram, for a player with minutes in those positions. Confirmed pass 2026-09-16 |
| All 16 matrix columns render with `LCM`/`RCM` between `CM` and `RM`, none dropped/stacked/hidden | POS-07 | `COLUMN_RANK` values are statically confirmed, but whether every column actually renders at phone width is jsdom-unobservable | Stats → position-breakdown matrix. Confirmed pass 2026-09-16 |
| No real player name, jersey number, opponent or match date from either source export appears in a committed fixture | TEST-21 | **Structurally unautomatable in CI.** Asserting absence requires the real values to compare against; they live in gitignored `local/` and are unavailable to CI. Committing a denylist would commit the very data the requirement exists to keep out | Manual sweep comparing committed fixtures against `local/*.csv`. Run 2026-09-16: clean, after finding and fixing two real leaks (`6e0ad689`, `f2d9dafc`) |

**What this table does NOT claim.** A passing class-name assertion is not evidence for any of the
four visual rows above. This project shipped that exact false positive twice — Phase 82 (G-82-B,
`truncate` inert on a `<button>`) and Phase 87 (CR-01, `truncate` inert on a flex `<Badge>`) — where
a green test coexisted with a visually broken feature. Generating jsdom tests for these behaviors
would manufacture coverage, not establish it. All four were confirmed by a human in a real browser
during `/gsd-verify-work 96`; evidence and test-data caveats are recorded in `96-UAT.md`.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references — none were MISSING
- [x] No watch-mode flags (`mvn -B test`, `vitest run`)
- [x] Feedback latency < 110s full backend / ~4s scoped
- [x] `nyquist_compliant: true` set in frontmatter

**Basis for `nyquist_compliant: true`:** every requirement (POS-07, IMPT-13, TEST-21) has real
automated verification, and no requirement was classified MISSING or PARTIAL. The Manual-Only
entries are behaviors that are *structurally* unautomatable — four jsdom-blind layout/colour
properties and one whose comparison source must never be committed — not coverage that was skipped.

**Approval:** approved 2026-09-16
