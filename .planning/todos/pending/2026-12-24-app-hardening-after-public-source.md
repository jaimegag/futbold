---
created: 2026-12-24T00:00:00.000Z
title: Check the live app's login and player-link protection now that the source is public
area: security
resolves_phase: null  # post-flip follow-up, filed during Phase 153 execution; not mapped to a phase yet
status: >-
  OPEN. Filed 2026-12-24 at the operator's request, just before the Phase 153 visibility flip.
  Once the repository is public, anyone can read how login and the player link work, so the
  app's protection rests only on secrets and runtime controls, not on the code being hidden.
  A quick read while filing found that the player token is `UUID.randomUUID()`
  (`playerview/PlayerAccessToken.java`), which is 122 random bits from SecureRandom, so
  guessing a link is not realistic. The same read found no login rate limiting or lockout
  anywhere under `backend/src/main/java` (no grep hit for ratelimit, bucket4j, loginAttempt
  or lockout).
do_at: >-
  Soon after the flip. Not a blocker for it: the endpoints were guessable before, and the
  manager password has always been the real control.
audit_acknowledged:
  milestone: v7.0
  at: 2026-12-25
---

## Check

1. **Manager and viewer passwords.** Confirm the `MANAGER_*` and `VIEWER_*` passwords set on the
   live Cloud Run service are long and random, not anything that appears in the repository, in
   `.env.example` or in the docs. Rotate them if in doubt. This is the cheapest and biggest win.
2. **Login brute force.** `POST` to the Spring Security login has no throttle. Pick the
   smallest fix, sized to one manager user (CLAUDE.md calibration):
   - a per-IP or per-username failed-attempt counter with a short lockout in the auth flow, or
   - Cloud Armor or a rate limit in front of the backend service, if that turns out cheaper.
   Whichever is chosen, add one regression test that proves the Nth failed attempt is refused.
3. **Player link.** The token strength is fine (see status). Confirm that a revoked or
   regenerated token stops working right away, and that the 404 for an unknown token gives no
   timing or message difference that reveals whether a player id exists.
4. **Session cookie.** Confirm JSESSIONID is `Secure`, `HttpOnly` and `SameSite` on the live
   frontend origin, and that CORS allows only the frontend origin.
5. **Secret scanning.** After the flip, open the repository's Security tab and confirm GitHub
   secret scanning reports nothing. Triage any alert per CLAUDE.md rule 2(b).

Record what was found and what changed, and close this todo.
