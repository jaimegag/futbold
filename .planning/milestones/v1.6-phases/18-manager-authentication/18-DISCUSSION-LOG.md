# Phase 18: Manager Authentication - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-28
**Phase:** 18 - Manager Authentication
**Areas discussed:** Auth mechanism, Session lifetime, Frontend auth state, Logout placement

---

## Auth Mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| Session cookie | Spring Security server-side session; httpOnly cookie. Simple, secure, instant logout. | ✓ |
| JWT in httpOnly cookie | Stateless JWT; revocation harder | |
| JWT in localStorage | XSS risk; not recommended | |

**User's choice:** Session cookie
**Notes:** Clean fit for single-manager app; no token storage complexity.

---

### CSRF Protection

| Option | Description | Selected |
|--------|-------------|----------|
| Disable CSRF | Single-origin app; no cross-site forms; keeps frontend clean | ✓ |
| Enable CSRF with header token | More correct but adds boilerplate | |

**User's choice:** Disable CSRF

---

### Credential Storage

| Option | Description | Selected |
|--------|-------------|----------|
| Env vars only | MANAGER_USERNAME + MANAGER_PASSWORD in application.yml; no DB migration | ✓ |
| DB table | Flyway V12 migration; enables future multi-manager | |

**User's choice:** Env vars only

---

## Session Lifetime

| Option | Description | Selected |
|--------|-------------|----------|
| Until logout | No auto-expiry; re-login only on explicit logout or server restart | ✓ |
| 7 days | Expire after 7 days inactivity | |
| 24 hours | Expire daily | |

**User's choice:** Until logout
**Notes:** Private single-user tool; convenience wins over forced re-login.

---

## Frontend Auth State

### Session check approach

| Option | Description | Selected |
|--------|-------------|----------|
| Session check on app load | GET /api/auth/me on mount; AuthContext; ProtectedRoute | ✓ |
| 401 interceptor only | Assume logged in until API call fails | |

**User's choice:** Session check on app load

---

### Loading state

| Option | Description | Selected |
|--------|-------------|----------|
| Blank / minimal loading state | Nothing renders until auth known; no flash of content | ✓ |
| Loading spinner | Full-screen spinner | |

**User's choice:** Blank / minimal loading state

---

### Post-login redirect

| Option | Description | Selected |
|--------|-------------|----------|
| Roster page | Always /roster after login | ✓ |
| Original destination | Redirect back to where they came from | |

**User's choice:** Roster page

---

## Logout Placement

| Option | Description | Selected |
|--------|-------------|----------|
| User icon + dropdown | User avatar/icon right side of nav; dropdown with Log out | ✓ |
| Plain logout link | Simple link at far right of nav | |

**User's choice:** User icon + dropdown
**Notes:** Extensible for future profile settings.
