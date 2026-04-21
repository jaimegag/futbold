# Phase 28: Session Auth in Prod - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-17
**Phase:** 28-session-auth-in-prod
**Areas discussed:** Root cause certainty, Fix scope, Test strategy

---

## Root Cause Certainty

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, confirmed SameSite issue | Saw in devtools that SameSite=Lax + /api/auth/me returns 401 in prod | |
| Hypothesis only — not confirmed | Haven't debugged in the browser; know login works but buttons don't appear | ✓ |
| Confirmed, but more than SameSite | Debugged and found additional issues (CORS, Railway stripping cookies, etc.) | |

**User's choice:** Hypothesis only — root cause not yet confirmed in devtools.

**Follow-up — diagnose first?**

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — diagnose first, then fix | Plan includes a UAT-style step: check Set-Cookie header in prod before writing code | ✓ |
| No — apply SameSite fix and see | SameSite=Lax is most likely culprit; ship fix and iterate if wrong | |

**User's choice:** Diagnose first — plan must include a prod diagnosis step before any code is written.

---

## Fix Scope

| Option | Description | Selected |
|--------|-------------|----------|
| Cookie fix only | SecurityConfig CORS already looks correct; keep scope tight to cookie | |
| Cookie fix + verify CORS env vars | Also confirm ALLOWED_ORIGIN Railway env var is set to exact frontend domain | ✓ |

**User's choice:** Cookie fix + verify CORS env vars — check ALLOWED_ORIGIN in Railway while in prod.

---

## Test Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Manual UAT on Railway only | Deploy, log in, confirm Edit + Get Link visible on /players/{id} | ✓ |
| Add IT for session cookie attributes | IT asserts Set-Cookie has SameSite=None; Secure in response headers | |
| Both — IT + Railway UAT | IT as regression guard + manual UAT for end-to-end browser verification | |

**User's choice:** Manual Railway UAT only — no new integration tests.

---

## Claude's Discretion

- Order of operations within the plan (diagnosis → code fix → deploy → UAT)
- Whether to log the confirmed root cause in PROJECT.md Key Decisions after UAT

## Deferred Ideas

None.
