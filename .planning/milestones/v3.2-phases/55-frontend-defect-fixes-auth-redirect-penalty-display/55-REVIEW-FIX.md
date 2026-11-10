---
phase: 55-frontend-defect-fixes-auth-redirect-penalty-display
fixed_at: 2026-06-26T15:51:00Z
review_path: .planning/phases/55-frontend-defect-fixes-auth-redirect-penalty-display/55-REVIEW.md
iteration: 1
findings_in_scope: 3
fixed: 3
skipped: 0
status: all_fixed
---

# Phase 55: Code Review Fix Report

**Fixed at:** 2026-06-26T15:51:00Z
**Source review:** `.planning/phases/55-frontend-defect-fixes-auth-redirect-penalty-display/55-REVIEW.md`
**Iteration:** 1

**Summary:**
- Findings in scope: 3 (WR-01, WR-02, WR-03 — IN-01 excluded per scope)
- Fixed: 3
- Skipped: 0

## Fixed Issues

### WR-01: Missing required `canWrite` prop in `MatchTable` test renders

**Files modified:** `frontend/src/features/match/MatchTable.test.tsx`
**Commit:** `0f63506` (combined with WR-02)
**Applied fix:** Added `canWrite={false}` to both existing `<MatchTable>` renders in the `describe('MatchTable')` block (lines 35 and 62). Also added a new test `'renders the Delete button when canWrite={true}'` that renders the table with `canWrite={true}` and asserts the `Actions` column header and `Delete` button are defined — matching the existing project assertion style (`toBeDefined()` rather than `toBeInTheDocument()`).

---

### WR-02: Exemption regex is not end-anchored — would over-match hypothetical sub-paths under `/matches`

**Files modified:** `frontend/src/lib/queryClient.ts`
**Commit:** `0f63506` (combined with WR-01)
**Applied fix:** Replaced `\b` with the lookahead `(?=[/?#]|$)` in the `shouldRedirectOn401` exemption regex. The new pattern `/\/api\/player\/[^/]+\/(stats|matches)(?=[/?#]|$)/` requires the verb segment to be followed only by a query string, hash, path separator, or end-of-string. All 9 existing `queryClient.test.ts` cases continue to pass: `/api/player/abc/stats` and `/api/player/abc/matches` remain exempt; `/api/player/42/token` remains non-exempt.

---

### WR-03: `SecurityConfig` uses `BCryptPasswordEncoder` directly, diverging from CLAUDE.md canonical pattern

**Files modified:** `backend/src/main/java/com/futbold/config/SecurityConfig.java`
**Commit:** `abded89`
**Applied fix:** Replaced `return new BCryptPasswordEncoder()` with `return PasswordEncoderFactories.createDelegatingPasswordEncoder()`. Removed the unused `import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder` and added `import org.springframework.security.crypto.factory.PasswordEncoderFactories`. Behavior is preserved: plaintext passwords from `application.yml` are encoded at startup via `passwordEncoder.encode()`; the delegating encoder produces `{bcrypt}`-prefixed hashes that match correctly. All 39 backend tests pass including `ViewerAuthorizationTest` (14 tests).

---

## Test-Gate Results

**Frontend (WR-01, WR-02):**
- `npm run lint` — clean (0 warnings, 0 errors)
- `npm run test` — 58/58 tests pass (10 test files)
- `npm run build` — TypeScript compile + Vite bundle succeeded (733 kB, 1.98s)

**Backend (WR-03):**
- `mvn -B test` — 39/39 tests pass (0 failures, 0 errors)
- `ViewerAuthorizationTest` — 14/14 pass (encoder change did not break authentication)

## Skipped Issues

None.

---

_Fixed: 2026-06-26T15:51:00Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
