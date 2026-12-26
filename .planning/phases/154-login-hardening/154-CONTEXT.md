# Phase 154: Login Hardening - Context

**Gathered:** 2026-12-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Repeated failed logins from one internet address are refused for 15 minutes, without affecting logins
from any other address, and every successful login gets a new session id (SEC-07, SEC-08). A refused
person is told so on the login page. No new endpoint, table, Flyway migration or CI dispatch. The live
check behind Cloud Run belongs to Phase 156.

</domain>

<decisions>
## Implementation Decisions

### Who gets locked
- **D-01:** The lock is keyed on the client's internet address alone, whatever username was tried.
  Accepted cost: people sharing one wifi share one allowance, so a viewer's typos can block the manager
  on that wifi (mobile data still works).
- **D-02:** The address is `HttpServletRequest.getRemoteAddr()`. The code never parses
  `X-Forwarded-For` itself: prod's `server.forward-headers-strategy: native` already resolves it, and a
  client-supplied left-hand entry is ignored (probed, see code_context).
- **D-03:** An IPv6 address is reduced to its /64 prefix before it is used as the key. One home
  connection normally holds a whole /64, so the full address would let one person rotate past the limit.
  An IPv4 address is used whole. (Claude's call, not asked.)
- **D-04:** Guessing spread over many addresses is accepted: there is no global or per-username limit,
  because that would let a stranger lock the manager out. The long random password covers it (SEC-09,
  Phase 156).

### How many tries, how long
- **D-05:** The limit is 5 failed logins. Failures 1 to 5 answer 401 as today; from the 6th attempt the
  address is refused, even with the correct password.
- **D-06:** The refusal lasts 15 minutes from the 5th failure and then ends by itself. Attempts made
  while refused are not counted and do not extend it.
- **D-07:** Failures short of the limit are forgotten 15 minutes after the latest one, so occasional typos
  over days never add up to a lock.
- **D-08:** A successful MANAGER login clears that address's count. A successful VIEWER login does not:
  otherwise anyone holding the shared viewer password could log in as the viewer between guesses and
  never reach the limit. (Claude's call, not asked; it narrows "5 in a row".)
- **D-09:** The count lives in memory in the backend: no table and no new dependency. The service runs
  with `--max-instances=1`, and losing the counts on a restart or deploy is accepted. Expired entries
  are dropped so the map cannot grow without bound.
- **D-10:** Parallel requests cannot beat the limit: an attempt is counted atomically before the password
  is checked (bcrypt is slow enough to matter), not after.

### What a refused person sees
- **D-11:** A refused login answers 429 through the existing `ResponseStatusException` to
  `GlobalExceptionHandler` JSON path, and the password is not checked at all.
- **D-12:** `LoginPage.tsx` shows its own message on a 429, in the existing root error line: "Too many
  failed attempts. Try again in 15 minutes." No countdown and no remaining-tries hint. Every other error
  keeps "Invalid username or password."
- **D-13:** No UI-SPEC: this is one string in an error line that already exists. Plan with `--skip-ui`.

### New session id on login
- **D-14:** A login that arrives with an existing session gets a different session id, and the old id
  gives no authenticated access (`GET /api/auth/me` with it answers 401).
- **D-15:** Being signed in on several devices keeps working. `SecurityConfig` sets `maximumSessions(1)`,
  but the hand-written login never triggers it (probed). The fix must not start enforcing it, for example
  by wiring Spring's composite session strategy into `login`.

### Tests
- **D-16:** One regression test per behavior, no new guard suite and no new Testcontainers IT unless
  nothing lighter can show it: (a) the 6th attempt is refused with the correct password while another
  address still logs in; (b) the refusal ends after 15 minutes, using a controllable clock, never a sleep;
  (c) a viewer login does not clear the count and a manager login does; (d) the session id changes and the
  old one is dead; (e) `LoginPage` shows the D-12 text on a 429 and the old text on a 401. Each is seen red
  against the unfixed code first.
- **D-17:** Both gates run before the phase closes: `cd backend && ./mvnw -B verify` (Docker needed), and
  `cd frontend && npm run lint && npm run test && npm run build`.

### Claude's Discretion
- Class names and layout, the clock mechanism, `changeSessionId()` versus invalidate-and-recreate, and
  whether 429 also carries a `Retry-After` header.
- Whether limit and duration are constants or properties. Constants are enough unless a test needs more.

### Folded Todos
- **App hardening after the public flip**, item 2 only (login brute force): it is SEC-07. The todo stays in
  `pending/` with `resolves_phase: 156`, where its remaining items finish.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope
- `.planning/ROADMAP.md` § "Phase 154: Login Hardening": goal and success criteria
- `.planning/REQUIREMENTS.md`: SEC-07, SEC-08
- `.planning/todos/pending/2026-12-24-app-hardening-after-public-source.md`: item 2, the origin of SEC-07

### Rules
- `CLAUDE.md` § "Testing & Verification" (calibration, both test gates) and § "Authentication"

### Code
- `backend/src/main/java/com/futbold/auth/AuthController.java`
- `backend/src/main/java/com/futbold/config/SecurityConfig.java`
- `backend/src/main/java/com/futbold/config/GlobalExceptionHandler.java`
- `backend/src/main/resources/application-prod.yml`
- `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java`
- `backend/src/test/java/com/futbold/TestSecurityConfig.java`
- `frontend/src/features/auth/LoginPage.tsx`
- `frontend/src/lib/queryClient.ts`

No external specs.

</canonical_refs>

<code_context>
## Existing Code Insights

### Probed on 2026-12-26
A temporary local backend with a throwaway Postgres and `forward-headers-strategy=native`:
- Logging in again with an existing cookie returned no `Set-Cookie`: the id is kept today, so SEC-08 is real.
- Two logins as the same user both stayed valid, so `maximumSessions(1)` is not enforced.
- `X-Forwarded-For: 1.2.3.4, 203.0.113.7` resolved to `203.0.113.7`, so a spoofed left entry is ignored.
  An IPv6 entry resolved to itself.
- Not shown locally: that Cloud Run appends the real client address as the last entry. Phase 156's live
  check covers it.

### Reusable Assets
- `ResponseStatusException` with `GlobalExceptionHandler` already yields `{"error": ...}` for any status.
- `ApiError` (`@/api/client`) carries `status`, so `LoginPage`'s `onError` can branch on 429.
- `ViewerAuthorizationTest` is the pattern for a `@WebMvcTest` slice against the real `SecurityConfig`.
  It mocks `AuthenticationManager`, so a login test has to stub it or wire a real one.

### Established Patterns
- ITs run under the permit-all `TestSecurityConfig`, so they cannot show that an old session id is refused
  by the real rules. `/api/auth/me` returns its own 401 either way.
- `LoginPage` has no test file yet. `shouldRedirectOn401` ignores a 429, so `queryClient.ts` needs no change.
- Backend tests mocking `AuthController`'s constructor arguments need updating if it gains a dependency.

### Integration Points
- `AuthController.login`: the check before `authenticate`, the count around it, the id change after it.
- `LoginPage.onSubmit`'s `onError`.

</code_context>

<specifics>
## Specific Ideas

- Message text: "Too many failed attempts. Try again in 15 minutes."

</specifics>

<deferred>
## Deferred Ideas

None. Discussion stayed within phase scope.

### Reviewed Todos (not folded)
- App hardening, items 1 and 3 to 5, and the first public deploy log audit: Phase 156.
- Spring Boot 4 upgrade, Postgres 18 revisit, gsd-core `milestone_name` monitor: out of scope for v7.1.

</deferred>

---

*Phase: 154-Login Hardening*
*Context gathered: 2026-12-26*
