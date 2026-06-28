---
phase: 55-frontend-defect-fixes-auth-redirect-penalty-display
reviewed: 2026-06-26T12:15:00Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - backend/src/main/java/com/futbold/config/SecurityConfig.java
  - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
  - frontend/src/api/client.ts
  - frontend/src/lib/queryClient.ts
  - frontend/src/lib/queryClient.test.ts
  - frontend/src/types/match.ts
  - frontend/src/features/match/MatchTable.tsx
  - frontend/src/features/match/MatchTable.test.tsx
  - frontend/src/features/tournament/TournamentDetailPage.tsx
findings:
  critical: 0
  warning: 3
  info: 1
  total: 4
status: issues_found
---

# Phase 55: Code Review Report

**Reviewed:** 2026-06-26T12:15:00Z
**Depth:** standard
**Files Reviewed:** 9
**Status:** issues_found

## Summary

Phase 55 delivers two defect fixes: the 403→401 backend change (D-09) so that the pre-existing `QueryCache.onError` redirect fires on session expiry, and the shared `formatMatchScore` helper to show penalty shootout scores consistently in `TournamentDetailPage`. The core logic in both plans is correct. The `HttpStatusEntryPoint` insertion is minimal and well-scoped — the access-denied (403) path for authenticated viewers is untouched. The exemption predicate `shouldRedirectOn401` correctly distinguishes public token-view verbs from the manager share-link via its anchored regex. The `formatMatchScore` formatter handles all four cases (no goals, goals only, both penalties, one-sided penalty) correctly.

Three warnings and one info item require attention. The most impactful is a missing required prop in the new `MatchTable` tests — it is invisible to the TypeScript build gate because test files are excluded from `tsconfig.app.json`, meaning this type error ships silently. The other issues are a pre-existing CLAUDE.md deviation (password encoder choice), an under-anchored exemption regex (theoretical today), and a missing integration test for the cache wiring.

## Warnings

### WR-01: Missing required `canWrite` prop in `MatchTable` test renders — type error silently bypasses build gate

**File:** `frontend/src/features/match/MatchTable.test.tsx:35,62`
**Issue:** Both `MatchTable` renders in `MatchTable.test.tsx` omit the `canWrite` prop, which is declared `boolean` (non-optional) in `MatchTableProps`. This is a TypeScript type error. It is invisible to the CI gate because `tsconfig.app.json` explicitly excludes `src/**/*.test.tsx` from compilation, and `vitest` does not perform type-checking. At runtime, `canWrite` is `undefined` which is falsy — the ternary `canWrite ? [...baseColumns, actionsCol] : baseColumns` silently falls to `baseColumns`, so the actions column is never rendered in tests regardless of intent. The tests currently only verify the non-write view, so they pass, but the omission means the test suite provides no coverage of the write path and the type contract is broken.

**Fix:**
```tsx
// Line 35 — add canWrite={false} for the read-only test cases
render(
  <MemoryRouter>
    <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
  </MemoryRouter>
);

// Line 62 — same
render(
  <MemoryRouter>
    <MatchTable matches={matches} canWrite={false} onDelete={vi.fn()} />
  </MemoryRouter>
);
```
Consider also adding a `canWrite={true}` test case that asserts the Delete button appears, to give the write path coverage.

---

### WR-02: Exemption regex is not end-anchored — would over-match hypothetical sub-paths under `/matches`

**File:** `frontend/src/lib/queryClient.ts:25`
**Issue:** The public-token exemption regex `/\/api\/player\/[^/]+\/(stats|matches)\b/` uses a word-boundary anchor `\b` after `stats` or `matches`. The word boundary `\b` succeeds before a `/` (because `/` is a non-word character), so a URL like `/api/player/abc123/matches/detail` would also match and be incorrectly exempted. No such sub-paths exist today, but the pattern deviates from the plan's stated intent ("anchor on the VIEW VERBS only") and is a trap for future route additions.

**Fix:** Replace `\b` with `(?=[/?#]|$)` to require the segment to be followed only by end-of-string, a query string, a hash, or the next path separator:
```ts
if (/\/api\/player\/[^/]+\/(stats|matches)(?=[/?#]|$)/.test(error.url)) return false;
```
This tightens the anchor to exactly the two terminal verb segments, making the intent explicit and future-safe.

---

### WR-03: `SecurityConfig` uses `BCryptPasswordEncoder` directly, diverging from CLAUDE.md canonical pattern

**File:** `backend/src/main/java/com/futbold/config/SecurityConfig.java:119`
**Issue:** CLAUDE.md §Authentication mandates `PasswordEncoderFactories.createDelegatingPasswordEncoder()` in `SecurityConfig`. The implementation uses `new BCryptPasswordEncoder()` instead. This was introduced in Phase 18 and not corrected here. With `BCryptPasswordEncoder`, the `{noop}` prefix convention that CLAUDE.md documents has no effect — passwords from `application.yml` are re-encoded at startup regardless of any prefix. The current behavior is functionally correct (plaintext env-var password is BCrypt-encoded at startup, no pre-hashing in config), but it silently diverges from the documented convention, meaning any future developer following CLAUDE.md who attempts to use `{noop}` or `{bcrypt}` prefix syntax will be confused when it does not work as documented.

**Fix:** Align with CLAUDE.md:
```java
@Bean
public PasswordEncoder passwordEncoder() {
    return PasswordEncoderFactories.createDelegatingPasswordEncoder();
}
// import: org.springframework.security.crypto.password.PasswordEncoderFactories
```
This is a pre-existing issue (Phase 18 origin), not introduced in Phase 55, but Phase 55 touched `SecurityConfig.java` and is an appropriate time to close the gap.

---

## Info

### IN-01: `shouldRedirectOn401` integration with cache wiring is untested — predicate unit-tested only

**File:** `frontend/src/lib/queryClient.test.ts`
**Issue:** The test suite exercises `shouldRedirectOn401` as a pure function but does not assert that `QueryCache.onError` (or the new `MutationCache.onError`) actually invokes `window.location.replace` when the predicate returns `true`. The wiring (`if (shouldRedirectOn401(error)) window.location.replace('/login')`) is simple enough that the risk is low, but a regression that breaks the wiring (e.g., accidentally replacing `shouldRedirectOn401(error)` with `!shouldRedirectOn401(error)`) would not be caught by the current test suite. The `replace` mock is set up in `beforeEach` but never asserted against.

**Fix:** Add at minimum one integration-level test that constructs a `QueryClient` event (or calls the `onError` handler directly) and asserts `window.location.replace` was called:
```ts
it('QueryCache.onError calls window.location.replace for a protected 401', () => {
  const replaceMock = vi.fn();
  Object.defineProperty(window, 'location', {
    value: { pathname: '/players', replace: replaceMock },
    writable: true,
  });
  // Invoke the handler directly (import the onError callback or call via queryClient internals)
  const handler = queryClient.getQueryCache().config.onError!;
  handler(makeApiError(401, 'http://localhost:8080/api/players'), {} as any);
  expect(replaceMock).toHaveBeenCalledWith('/login');
});
```

---

_Reviewed: 2026-06-26T12:15:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
