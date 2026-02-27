# Stack Research

**Domain:** Soccer team management web app
**Researched:** 2026-02-27
**Confidence:** HIGH (core framework/infra), MEDIUM (auth/library versions — verify before use)

## Recommended Stack

### Backend

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Spring Boot | 3.x | REST API framework | Battle-tested Java framework; excellent for relational data-heavy apps; strong ecosystem |
| Java | 21 (LTS) | Language | Latest LTS; virtual threads via Project Loom; Spring Boot 3.x requires Java 17+ |
| Spring Security | 6.x | Authentication | Integrated with Spring Boot; handles manager session/JWT; token-based player access |
| Spring Data JPA | 3.x | DB access layer (default) | Bundled with Spring Boot; Hibernate under the hood; good for CRUD-heavy domain |
| PostgreSQL | 16+ | Database | Relational model fits players/matches/tournaments/stats; strong for aggregate queries |
| Apache Commons CSV | 1.x | CSV parsing | Standard Java CSV library; parse SubTime exports server-side |
| Maven or Gradle | latest | Build tool | Either works; Gradle faster for incremental builds |

> **DB access layer note:** Spring Data JPA is the default recommendation. If SQL control is preferred, jOOQ is the alternative — decide before the DB schema phase.

### Frontend

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| React | 19.x | UI library | Largest ecosystem; component model fits complex tables/forms |
| Vite | 6.x | Build tool + dev server | Fast HMR; replaces CRA; standard for React SPAs |
| TypeScript | 5.x | Language | Type-safe API contracts between React and Spring Boot REST responses |
| Tailwind CSS | v4.x | Styling | Utility-first; fast iteration on data tables and forms |
| shadcn/ui | latest | UI components | Accessible primitives: tables, forms, dialogs, select — all needed here |
| React Router | v7.x | Client-side routing | SPA routing between manager views and player views |
| TanStack Query | v5.x | Server state management | Data fetching, caching, refetching from Spring Boot API |
| react-hook-form + Zod | 7.x + 3.x | Forms + validation | Match creation, player profiles, manual stat editing |
| PapaParse | 5.x | CSV preview (browser) | Client-side CSV parse for import preview step before sending to API |
| date-fns | 3.x | Date utilities | Match scheduling display, standings date ranges |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Vitest | Frontend unit tests | Test CSV preview logic, standings calculations |
| Playwright | E2E tests | Import flow, standings, bracket rendering |
| ESLint + Prettier | Frontend code quality | Standard React/TS config |
| JUnit 5 | Backend unit tests | Test CSV parsing, stat aggregation, standings logic |
| Testcontainers | Backend integration tests | Spin up real Postgres for repository tests |
| Docker Compose | Local dev | Run Postgres locally alongside Spring Boot |

## Installation

```bash
# Backend — Spring Initializr
# Dependencies: Spring Web, Spring Security, Spring Data JPA, PostgreSQL Driver, Validation

# Frontend
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npx shadcn@latest init
npm install @tanstack/react-query react-router-dom
npm install react-hook-form zod @hookform/resolvers
npm install papaparse date-fns
npm install -D @types/papaparse
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Spring Data JPA | jOOQ | If you want full SQL control and type-safe queries without ORM magic |
| Spring Security | Auth0 / Keycloak | If enterprise SSO needed; overkill for single-manager app |
| PostgreSQL (local/Neon) | H2 (in-memory) | H2 for tests only — never production |
| TanStack Query | Redux Toolkit Query | If complex global state needed beyond server cache; not needed here |
| Vite | Create React App | CRA is deprecated — never use |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Create React App | Deprecated since 2023 | Vite |
| Moment.js | Deprecated; large bundle | date-fns |
| H2 in production | In-memory; data lost on restart | PostgreSQL |
| Spring Boot 2.x | EOL; requires older Java | Spring Boot 3.x |
| Axios (unless preferred) | Fetch API + TanStack Query covers it | Native fetch + TanStack Query |

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| Spring Boot 3.x | Java 17+ (21 recommended) | Java 21 LTS preferred for virtual threads |
| Spring Security 6.x | Spring Boot 3.x | Security 5.x does NOT work with Boot 3.x |
| React 19 | Vite 6.x | Compatible; verify shadcn/ui supports React 19 |
| Tailwind v4 | shadcn/ui latest | Use `npx shadcn@latest` for v4 compatibility |

## Sources

- Spring Boot 3.x docs — framework version confirmed
- Vite 6 release — build tool version confirmed
- PapaParse — stable dominant library
- TanStack Query v5 — stable release
- Auth.js/Spring Security — training data (verify current stable versions before auth phase)

---
*Stack research for: soccer team management web app (Spring Boot + React/Vite)*
*Researched: 2026-02-27*
