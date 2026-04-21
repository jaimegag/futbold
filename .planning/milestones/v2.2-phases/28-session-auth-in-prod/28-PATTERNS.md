# Phase 28: Session Auth in Prod - Pattern Map

**Mapped:** 2026-04-17
**Files analyzed:** 1 (modified)
**Analogs found:** 1 / 1

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `backend/src/main/resources/application-prod.yml` | config | request-response | `backend/src/main/resources/application-local.yml` | role-match |

## Pattern Assignments

### `backend/src/main/resources/application-prod.yml` (config, request-response)

**Analog:** `backend/src/main/resources/application-local.yml`

This is the only file that changes in Phase 28. The fix adds Spring Boot's standard session cookie properties under the `server:` block, which already exists in `application-prod.yml`.

**Existing `application-prod.yml` structure** (lines 1-19 — full file as of phase start):
```yaml
server:
  forward-headers-strategy: native

spring:
  datasource:
    url: ${DATABASE_JDBC_URL}

app:
  allowed-origin: ${ALLOWED_ORIGIN}
  r2:
    account-id: ${R2_ACCOUNT_ID}
    access-key-id: ${R2_ACCESS_KEY_ID}
    secret-access-key: ${R2_SECRET_ACCESS_KEY}
    bucket-name: ${R2_BUCKET_NAME}
    public-url: ${R2_PUBLIC_URL}

manager:
  username: ${MANAGER_USERNAME}
  password: ${MANAGER_PASSWORD}
```

**Base session config pattern from `application.yml`** (lines 31-34 — shows the YAML key hierarchy to follow):
```yaml
server:
  servlet:
    session:
      timeout: 604800s
```

**Target addition — cookie properties to add under the existing `server:` block:**
```yaml
server:
  forward-headers-strategy: native
  servlet:
    session:
      cookie:
        same-site: none
        secure: true
```

**Why `secure: true` is safe in prod** (from `application-prod.yml` line 2):
- `server.forward-headers-strategy: native` is already present — Spring trusts `X-Forwarded-Proto: https` from Railway's reverse proxy, so the `Secure` flag resolves correctly even though the app itself speaks HTTP internally.

**Why this must NOT go in `application.yml`** (base config constraint):
- Local dev uses plain `http://localhost` — `SameSite=None` requires `Secure=true`, which requires HTTPS. Adding these to the base config would break local login. Prod-only placement in `application-prod.yml` is mandatory.

---

## Shared Patterns

### CORS — credentials must be allowed for SameSite=None to matter

**Source:** `backend/src/main/java/com/futbold/config/SecurityConfig.java` lines 38-44

```java
config.setAllowedOrigins(Arrays.asList(allowedOriginRaw.split(",")));
config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
config.setAllowedHeaders(List.of("*"));
config.setAllowCredentials(true);
```

`setAllowCredentials(true)` is already set. The `ALLOWED_ORIGIN` Railway env var must be the **exact** frontend domain — no trailing slash, no wildcard (wildcards are illegal when `allowCredentials=true`). Verify this value in Railway during the diagnosis step.

### Frontend credentials pattern — `credentials: 'include'` already correct

**Source:** `frontend/src/api/auth.ts` lines 19-27

```typescript
fetch(`${BASE}/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password }),
  credentials: 'include',
}).then(r => handleResponse<AuthUser>(r)),

fetch(`${BASE}/me`, { credentials: 'include' }).then(r => handleResponse<AuthUser>(r)),
```

All fetch calls already use `credentials: 'include'`. No frontend changes are needed — the browser will automatically send the JSESSIONID cookie once `SameSite=None; Secure` is set by the server.

### Auth state resolution path

**Source:** `frontend/src/contexts/AuthContext.tsx` lines 17-22

```typescript
useEffect(() => {
  authApi.me()
    .then(u => setUser(u))
    .catch(() => setUser(null))
    .finally(() => setIsLoading(false));
}, []);
```

`AuthProvider` calls `GET /api/auth/me` on mount. Once the JSESSIONID cookie is included in cross-origin requests (after the SameSite fix), this call will return 200 and `user` will become non-null, making Edit/Get Link buttons visible in `PlayerDetailPage`.

---

## No Analog Found

None — the one modified file (`application-prod.yml`) has a direct structural analog in `application.yml` and `application-local.yml`.

---

## Metadata

**Analog search scope:** `backend/src/main/resources/`, `backend/src/main/java/com/futbold/config/`, `backend/src/main/java/com/futbold/auth/`, `frontend/src/contexts/`, `frontend/src/api/`
**Files scanned:** 7
**Pattern extraction date:** 2026-04-17
