# Retrospective: Futbold

Living retrospective — one section per milestone, cross-milestone trends at bottom.

---

## Milestone: v0.1 — Roster Management

**Shipped:** 2026-03-02
**Phases:** 1 | **Plans:** 6 | **Tasks:** ~15

### What Was Built

1. Spring Boot + React + Postgres full-stack scaffold — 9-table Flyway schema covering all 5 phases
2. Player REST API — entity, repository, service, controller, DTOs, integration tests
3. Roster UI — TanStack Table, React Hook Form + Zod dialog, TanStack Query mutation hooks
4. Full roster lifecycle — add, edit, deactivate, reactivate, permanent delete
5. UX polish — form resets on every dialog open, avatar colors distinct for 12+ players

### What Worked

- **Schema-first approach paid off immediately.** All 9 tables in V1 migration means Phase 2 starts with a ready schema — no migration debt.
- **Canonical CRUD pattern established.** DataTable + Dialog + TanStack Query mutations is now the template for every future CRUD feature. Consistent and discoverable.
- **Wave-based parallel execution.** Plans 01-04 and 01-05 ran in parallel in ~3 min combined. The executor pattern scales well.
- **UAT-first gap closure.** Running verify-work before calling phase "done" caught 4 real issues. The diagnosis-then-plan cycle was efficient — root causes were precise, fixes were surgical.
- **Upfront research on constraints.** Knowing Docker wasn't installed before writing tests saved a broken CI story.

### What Was Inefficient

- **Avatar color fix needed two attempts.** djb2-XOR was verified for 6 specific names, but birthday-paradox probability was never checked. A 10-second calculation would have shown that 6/12 slots with 7 players still collides 89% of the time. Should validate statistical properties before calling hash improvements "fixed."
- **UAT gaps were preventable by spec.** Reactivate and delete were in the success criteria on the roadmap but not in the original plan scope. Earlier requirement-to-plan traceability check would have caught the omission before UAT.
- **Roadmap Phase Overview table broke** during plan completion updates — the table row format for Phase 1 ended up malformed. CLI should guard against this.

### Patterns Established

- `open` in useEffect deps for Radix Dialog form reset — canonical pattern for all future dialog forms
- `PALETTE[index % PALETTE.length]` for avatar colors — index-based, not name-hash
- `z.number()` + `valueAsNumber` for numeric form inputs (Zod v4 + RHF v5 compatibility)
- `disabledWithoutDocker=true` on `@Testcontainers` for dev-machine-safe tests
- `ResponseStatusException` at service layer → GlobalExceptionHandler → JSON error — no custom exception classes
- `DataIntegrityViolationException` caught at service layer for 409 Conflict on unique constraints

### Key Lessons

1. **Verify statistical properties of hash functions, not just happy-path samples.** P(all distinct) = Π(n-i)/n for i=0..k-1 — compute this before declaring a hash fix sufficient.
2. **Trace roadmap success criteria to plan tasks before execution.** "Manager can reactivate" was in the phase goal but not in any plan's task list. Run a 30-second diff.
3. **The canonical CRUD pattern (DataTable + Dialog + TanStack Query) should be documented in CLAUDE.md** so future executors inherit it automatically without re-discovering it.

### Cost Observations

- Model mix: 100% sonnet (balanced profile)
- Sessions: ~4 distinct sessions (plan-phase, execute-phase, verify-work, complete-milestone)
- Notable: Parallel wave execution (~3 min for 2 plans) vs sequential would have been ~6 min

---

## Cross-Milestone Trends

| Metric | v0.1 |
|--------|------|
| UAT pass rate (first run) | 8/12 (67%) |
| Gap closure plans needed | 3 |
| Avg plan duration | ~5 min |
| Phases | 1 |
| Plans | 6 |
| LOC | ~2,081 |
