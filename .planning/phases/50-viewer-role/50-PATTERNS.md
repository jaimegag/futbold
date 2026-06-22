# Phase 50: Viewer Role - Pattern Map

**Mapped:** 2026-06-20
**Files analyzed:** 9 new/modified files
**Analogs found:** 9 / 9

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `backend/src/main/java/com/futbold/config/SecurityConfig.java` | config | request-response | self (extend) | exact |
| `backend/src/main/java/com/futbold/auth/AuthController.java` | controller | request-response | self (extend) | exact |
| `backend/src/main/resources/application.yml` | config | — | self (extend) | exact |
| `frontend/src/api/auth.ts` | utility | request-response | self (extend) | exact |
| `frontend/src/contexts/AuthContext.tsx` | provider | request-response | self (extend) | exact |
| `frontend/src/hooks/useCanWrite.ts` | hook | — | `frontend/src/hooks/useAuth.ts` | role-match |
| `frontend/src/components/layout/AppNav.tsx` | component | — | self (extend) | exact |
| `frontend/src/App.tsx` | config | — | self (extend) | exact |
| Feature pages: `RosterPage.tsx`, `TournamentPage.tsx`, `MatchesPage.tsx`, `MatchDetailPage.tsx`, `TournamentDetailPage.tsx`, `columns.tsx` | component | CRUD | `frontend/src/features/roster/RosterPage.tsx` | exact |

---

## Pattern Assignments

### `backend/src/main/java/com/futbold/config/SecurityConfig.java` (config, request-response)

**Analog:** self — `backend/src/main/java/com/futbold/config/SecurityConfig.java`

**Current imports pattern** (lines 1–20):
```java
package com.futbold.config;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
```

**Current `userDetailsService` bean — single MANAGER user** (lines 64–72):
```java
@Bean
public UserDetailsService userDetailsService(PasswordEncoder passwordEncoder) {
    var manager = User.builder()
        .username(managerUsername)
        .password(passwordEncoder.encode(managerPassword))
        .roles("MANAGER")
        .build();
    return new InMemoryUserDetailsManager(manager);
}
```

**Changes needed:**

1. Add `@Value` fields for optional viewer creds (mirror manager pattern):
```java
@Value("${viewer.username:}")
private String viewerUsername;

@Value("${viewer.password:}")
private String viewerPassword;
```

2. Register optional viewer in `userDetailsService` — add only when both creds non-blank:
```java
@Bean
public UserDetailsService userDetailsService(PasswordEncoder passwordEncoder) {
    var manager = User.builder()
        .username(managerUsername)
        .password(passwordEncoder.encode(managerPassword))
        .roles("MANAGER")
        .build();
    List<org.springframework.security.core.userdetails.UserDetails> users = new ArrayList<>();
    users.add(manager);
    if (viewerUsername != null && !viewerUsername.isBlank()
            && viewerPassword != null && !viewerPassword.isBlank()) {
        var viewer = User.builder()
            .username(viewerUsername)
            .password(passwordEncoder.encode(viewerPassword))
            .roles("VIEWER")
            .build();
        users.add(viewer);
    }
    return new InMemoryUserDetailsManager(users);
}
```

3. Replace the current catch-all `.requestMatchers("/api/**").authenticated()` rule with method + role matchers inside `filterChain`. Place these **before** the terminal `authenticated()` fallback:
```java
.authorizeHttpRequests(auth -> auth
    // public endpoints — unchanged
    .requestMatchers("/api/auth/login", "/api/auth/me", "/api/auth/logout").permitAll()
    .requestMatchers("/api/player/**").permitAll()
    .requestMatchers("/api/files/**").permitAll()
    // import is MANAGER-only entirely (D-02)
    .requestMatchers("/api/import/**").hasRole("MANAGER")
    // write methods (POST/PUT/PATCH/DELETE) require MANAGER
    .requestMatchers(HttpMethod.POST,   "/api/**").hasRole("MANAGER")
    .requestMatchers(HttpMethod.PUT,    "/api/**").hasRole("MANAGER")
    .requestMatchers(HttpMethod.PATCH,  "/api/**").hasRole("MANAGER")
    .requestMatchers(HttpMethod.DELETE, "/api/**").hasRole("MANAGER")
    // GETs and everything else: any authenticated user (MANAGER or VIEWER)
    .requestMatchers("/api/**").authenticated()
    .anyRequest().permitAll()
)
```
Add `import org.springframework.http.HttpMethod;` to the imports.

---

### `backend/src/main/java/com/futbold/auth/AuthController.java` (controller, request-response)

**Analog:** self — `backend/src/main/java/com/futbold/auth/AuthController.java`

**Current `/me` endpoint** (lines 48–55):
```java
@GetMapping("/me")
public ResponseEntity<Map<String, String>> me() {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }
    return ResponseEntity.ok(Map.of("username", auth.getName()));
}
```

**Current `/login` response** (line 42):
```java
return ResponseEntity.ok(Map.of("username", authentication.getName()));
```

**Changes needed:** Extract the role from `Authentication.getAuthorities()` and include it in both `/me` and `/login` responses. Spring Security stores roles as `ROLE_MANAGER` / `ROLE_VIEWER` in authorities; strip the `ROLE_` prefix for the JSON payload:
```java
private String extractRole(Authentication auth) {
    return auth.getAuthorities().stream()
        .map(a -> a.getAuthority())
        .filter(a -> a.startsWith("ROLE_"))
        .map(a -> a.substring(5))          // strip "ROLE_" prefix → "MANAGER" or "VIEWER"
        .findFirst()
        .orElse("VIEWER");                 // safe default
}
```

Updated `/me` return:
```java
return ResponseEntity.ok(Map.of(
    "username", auth.getName(),
    "role",     extractRole(auth)
));
```

Updated `/login` return:
```java
return ResponseEntity.ok(Map.of(
    "username", authentication.getName(),
    "role",     extractRole(authentication)
));
```

---

### `backend/src/main/resources/application.yml` (config)

**Analog:** self — `backend/src/main/resources/application.yml`

**Current manager block** (lines 49–51):
```yaml
manager:
  username: ${MANAGER_USERNAME:admin}
  password: ${MANAGER_PASSWORD:admin}
```

**Change needed:** Add optional viewer block immediately after (empty defaults — if unset, no viewer user is registered):
```yaml
viewer:
  username: ${VIEWER_USERNAME:}
  password: ${VIEWER_PASSWORD:}
```

---

### `frontend/src/api/auth.ts` (utility, request-response)

**Analog:** self — `frontend/src/api/auth.ts`

**Current `AuthUser` type** (lines 6–8):
```typescript
export interface AuthUser {
  username: string;
}
```

**Change needed:** Add role field:
```typescript
export type UserRole = 'MANAGER' | 'VIEWER';

export interface AuthUser {
  username: string;
  role: UserRole;
}
```

No changes to `authApi.login` or `authApi.me` call sites — the extra field is transparently deserialised from the existing responses once the backend emits it.

---

### `frontend/src/contexts/AuthContext.tsx` (provider, request-response)

**Analog:** self — `frontend/src/contexts/AuthContext.tsx`

**Current file** (lines 1–29 — small file, reproduced in full):
```typescript
import { createContext, useState, useEffect, type ReactNode } from 'react';
import { authApi, type AuthUser } from '@/api/auth';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    authApi.me()
      .then(u => setUser(u))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
```

**No structural change needed** — `AuthUser` now carries `role`, so `user.role` is available to any consumer of `useAuth()` once `frontend/src/api/auth.ts` is updated. The context interface and provider body are unchanged.

---

### `frontend/src/hooks/useCanWrite.ts` (hook — NEW FILE)

**Analog:** `frontend/src/hooks/useAuth.ts` (same pattern: context consumer, returns a derived boolean)

**`useAuth` analog** (lines 1–8 of `frontend/src/hooks/useAuth.ts`):
```typescript
import { useContext } from 'react';
import { AuthContext } from '@/contexts/AuthContext';

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
```

**New hook — copy the same import + context pattern:**
```typescript
import { useAuth } from '@/hooks/useAuth';

/**
 * Returns true when the current user has write access (ROLE_MANAGER).
 * Returns false for ROLE_VIEWER or unauthenticated (though unauthenticated
 * users should never reach manager routes).
 */
export function useCanWrite(): boolean {
  const { user } = useAuth();
  return user?.role === 'MANAGER';
}
```

This is the single gating primitive for all feature pages and AppNav (D-05). Keeps role checks DRY — components never inspect `user.role` directly.

---

### `frontend/src/components/layout/AppNav.tsx` (component — modify)

**Analog:** self — `frontend/src/components/layout/AppNav.tsx`

**Current `NAV_ITEMS` constant** (lines 23–30):
```typescript
const NAV_ITEMS = [
  { to: '/roster', label: 'Roster' },
  { to: '/tournaments', label: 'Tournaments' },
  { to: '/matches', label: 'Matches' },
  { to: '/stats', label: 'Stats' },
  { to: '/cards', label: 'Cards' },
  { to: '/import', label: 'Import' },
] as const;
```

**Current imports** (lines 1–18, relevant subset):
```typescript
import { useLogout } from '@/features/auth/useAuthMutations';
```

**Changes needed:**

1. Add `useCanWrite` import:
```typescript
import { useCanWrite } from '@/hooks/useCanWrite';
```

2. Inside `AppNav()` function body, call the hook:
```typescript
const canWrite = useCanWrite();
```

3. Filter the Import nav item for viewers — the nav items array becomes dynamic. Replace the static `NAV_ITEMS.map(...)` loop with a filtered version:
```typescript
const visibleNavItems = NAV_ITEMS.filter(
  item => item.to !== '/import' || canWrite
);
```
Then map over `visibleNavItems` in both the desktop nav and mobile Sheet nav.

4. Add the "Read-only" badge near the user area (D-04). Place it **inside the `ml-auto` div**, before the `DropdownMenu`, visible only when `!canWrite`:
```tsx
{!canWrite && (
  <span className="text-xs font-medium text-muted-foreground border rounded-full px-2 py-0.5 mr-2">
    Read-only
  </span>
)}
```
In the mobile Sheet, add the same badge in the header area next to the team name:
```tsx
{!canWrite && (
  <span className="text-xs font-medium text-muted-foreground border rounded-full px-2 py-0.5">
    Read-only
  </span>
)}
```

**Test file analog:** `frontend/src/components/layout/AppNav.test.tsx` — existing test mocks `useAuthMutations`; the new test will also mock `useCanWrite`. Pattern for new viewer-specific test:
```typescript
vi.mock('@/hooks/useCanWrite', () => ({ useCanWrite: () => false }));
// then assert Import link is absent and "Read-only" badge is present
```

---

### `frontend/src/App.tsx` (config — modify)

**Analog:** self — `frontend/src/App.tsx`

**Current import route** (line 44):
```typescript
<Route path="/import" element={<ImportPage />} />
```

**Change needed:** Gate the `/import` route to MANAGER only. Since `ProtectedRoute` only checks authentication (not role), add a thin `ManagerRoute` wrapper component. **Do NOT inline an IIFE in the route `element` that calls `useAuth()`** — hooks cannot be called inside a callback/IIFE (violates the React Rules of Hooks and fails `eslint-plugin-react-hooks`). Define a proper component instead, mirroring the existing `ProtectedRoute` pattern:

```typescript
// Add alongside ProtectedRoute import:
import { useAuth } from '@/hooks/useAuth';
```

Define a small `ManagerRoute` component in the same file:
```typescript
function ManagerRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (user?.role !== 'MANAGER') return <Navigate to="/roster" replace />;
  return <>{children}</>;
}
```
Then use:
```tsx
<Route path="/import" element={<ManagerRoute><ImportPage /></ManagerRoute>} />
```
The `ManagerRoute` component pattern mirrors `ProtectedRoute` (file: `frontend/src/components/auth/ProtectedRoute.tsx` lines 1–11).

---

### Feature pages with write controls (component — modify)

**Analog:** `frontend/src/features/roster/RosterPage.tsx` (representative), `frontend/src/features/roster/columns.tsx`

All feature pages that expose write controls follow the same pattern. The gating is identical across all of them — add `useCanWrite`, then conditionally render or omit the write UI.

**Pattern: RosterPage.tsx — "Add player" button** (lines 76–78):
```tsx
<Button onClick={() => { setEditingPlayer(null); setFormOpen(true); }}>
  Add player
</Button>
```
Becomes:
```tsx
{canWrite && (
  <Button onClick={() => { setEditingPlayer(null); setFormOpen(true); }}>
    Add player
  </Button>
)}
```

**Pattern: RosterPage.tsx — table with action callbacks** (lines 81–88):
```tsx
<PlayerTable
  players={players}
  onEdit={handleEdit}
  onDeactivate={handleDeactivate}
  onReactivate={handleReactivate}
  onDelete={handleDelete}
  onGetLink={(player) => setGetLinkPlayer(player)}
/>
```
For viewer, pass `undefined` (or no-op) for write action props so `columns.tsx` can conditionally hide the actions column. Preferred approach: pass `canWrite` as a prop to the table/column builder:
```tsx
<PlayerTable
  players={players}
  canWrite={canWrite}
  onEdit={handleEdit}
  onDeactivate={handleDeactivate}
  onReactivate={handleReactivate}
  onDelete={handleDelete}
  onGetLink={(player) => setGetLinkPlayer(player)}
/>
```

**Pattern: columns.tsx — actions column** (lines 58–100): The entire `actions` column def is write-only. With `canWrite` threaded into `buildColumns`:
```typescript
export function buildColumns(actions: ColumnActions, canWrite: boolean): ColumnDef<Player>[] {
  const cols: ColumnDef<Player>[] = [
    // ... photo, jerseyNumber, name, positions columns unchanged ...
  ];
  if (canWrite) {
    cols.push({
      id: 'actions',
      header: '',
      cell: ({ row }) => { /* existing Edit/Deactivate/Delete buttons */ },
    });
  }
  return cols;
}
```

**Pattern: TournamentPage.tsx — "Add tournament" button** (lines 57–59):
```tsx
<Button onClick={() => { setEditingTournament(null); setFormOpen(true); }}>
  Add tournament
</Button>
```
Becomes:
```tsx
{canWrite && (
  <Button onClick={() => { setEditingTournament(null); setFormOpen(true); }}>
    Add tournament
  </Button>
)}
```

**Pattern: MatchesPage.tsx — "Add match" button** — same `{canWrite && <Button>}` pattern applies.

**The `PlayerForm`, `TournamentForm`, `MatchForm` Dialogs** — only ever opened when `canWrite` is true (the open state is always triggered by a manager-only button click), so no changes needed inside the form components themselves.

---

## Shared Patterns

### useCanWrite — primary gating primitive
**Source:** `frontend/src/hooks/useCanWrite.ts` (new file — see above)
**Apply to:** `AppNav.tsx`, `App.tsx`, `RosterPage.tsx`, `TournamentPage.tsx`, `MatchesPage.tsx`, `MatchDetailPage.tsx`, `TournamentDetailPage.tsx`, and any future page with write controls
```typescript
import { useCanWrite } from '@/hooks/useCanWrite';
// inside component:
const canWrite = useCanWrite();
// usage:
{canWrite && <Button>Add ...</Button>}
```

### Import pattern for useAuth (existing shared pattern)
**Source:** `frontend/src/hooks/useAuth.ts` lines 1–8
**Apply to:** `useCanWrite.ts`, any component that reads `user.role` directly
```typescript
import { useAuth } from '@/hooks/useAuth';
```

### Spring Security method-matcher pattern (new for this phase)
**Source:** `backend/src/main/java/com/futbold/config/SecurityConfig.java` `filterChain` bean
**Apply to:** SecurityConfig only
```java
import org.springframework.http.HttpMethod;
// in filterChain authorizeHttpRequests:
.requestMatchers(HttpMethod.POST, "/api/**").hasRole("MANAGER")
.requestMatchers(HttpMethod.PUT,  "/api/**").hasRole("MANAGER")
// ... etc
```

### Role extraction from Spring Security Authentication
**Source:** `backend/src/main/java/com/futbold/auth/AuthController.java` (new helper)
**Apply to:** `AuthController.me()` and `AuthController.login()` responses
```java
private String extractRole(Authentication auth) {
    return auth.getAuthorities().stream()
        .map(a -> a.getAuthority())
        .filter(a -> a.startsWith("ROLE_"))
        .map(a -> a.substring(5))
        .findFirst()
        .orElse("VIEWER");
}
```

### InMemoryUserDetailsManager optional-user pattern
**Source:** `backend/src/main/java/com/futbold/config/SecurityConfig.java` `userDetailsService` bean
**Apply to:** SecurityConfig only — mirrors single-user pattern but collects into a list
```java
List<UserDetails> users = new ArrayList<>();
users.add(manager);
if (viewerUsername != null && !viewerUsername.isBlank() && ...) {
    users.add(viewer);
}
return new InMemoryUserDetailsManager(users);
```

### AppNav test mock pattern (for new viewer tests)
**Source:** `frontend/src/components/layout/AppNav.test.tsx` lines 7–9
**Apply to:** Updated `AppNav.test.tsx`
```typescript
// Existing mock — keep as-is:
vi.mock('@/features/auth/useAuthMutations', () => ({
  useLogout: () => ({ mutate: vi.fn(), isError: false }),
}));
// Add for viewer tests:
vi.mock('@/hooks/useCanWrite', () => ({ useCanWrite: () => false }));
// (or () => true for manager variant)
```

---

## No Analog Found

All files in this phase have close analogs in the codebase. No entries.

---

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/`, `backend/src/test/java/com/futbold/`, `frontend/src/`
**Files scanned:** 16
**Pattern extraction date:** 2026-06-20
