# Milestones

## v0.1 — Roster Management (Shipped: 2026-03-02)

**Phases:** 1 | **Plans:** 6 | **Tasks:** 15
**Timeline:** Feb 27 → Mar 1, 2026 (3 days)
**LOC:** ~2,081 (Java + TypeScript/TSX) | **Files changed:** 78

### Delivered

Full-stack roster management — manager can add, edit, deactivate, reactivate, and permanently delete players, with photo upload, position badges, and a clean React UI backed by a Spring Boot REST API and Postgres.

### Key Accomplishments

1. **Full-stack scaffold** — Spring Boot backend + React/Vite frontend + Docker Compose + Flyway V1 migration creating all 9 tables (players, tournaments, matches, squads, stats, events, access tokens) upfront
2. **Player REST API** — JPA entity, repository, service, controller with DTOs; integration tests via Testcontainers (skip-on-no-Docker); 409 on duplicate jersey number
3. **Roster UI** — TanStack Table with avatar/badge/action columns, React Hook Form + Zod validation dialog, TanStack Query mutation hooks with cache invalidation
4. **Full lifecycle** — deactivate, reactivate (no confirm), permanent delete (confirm guard) — all UAT-verified across backend and frontend
5. **UX polish** — dialog form resets cleanly on every open (`open` in useEffect deps); avatar colors guaranteed distinct for up to 12 players via index-based palette (birthday-paradox fix)

### Decisions Made

- Full 9-table schema in V1 migration — avoid expensive FK retrofitting in later phases
- Local dev DB via Homebrew postgresql@16 (Docker Desktop not installed)
- Tailwind v4 with `@tailwindcss/vite` plugin; shadcn/ui new-york style, slate base
- `disabledWithoutDocker=true` on `@Testcontainers` — tests skip gracefully without Docker
- `z.number()` + `valueAsNumber` over `z.coerce.number()` — Zod v4 coerce breaks RHF v5 FieldValues
- DataTable + Dialog + TanStack Query as canonical CRUD pattern for all future phases
- Index-based avatar colors instead of name hash — eliminates birthday-paradox at 7+ players

### UAT Results

- 12 tests run, 8 passed first time, 4 gaps diagnosed and fixed (reactivate, delete, form reset, avatar colors)

---
