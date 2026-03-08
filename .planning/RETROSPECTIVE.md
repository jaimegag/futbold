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

## Milestone: v1.0 — Full Product

**Shipped:** 2026-03-08
**Phases:** 3 (2–4) | **Plans:** 20 | **Tasks:** ~60
**Timeline:** Mar 2 → Mar 8, 2026 (6 days)

### What Was Built

1. **Tournament + Match management** — full CRUD for tournaments (league/cup) and matches; Flyway V2 event model; W/D/L derived at read time; squad picker; GOAL/YELLOW_CARD/RED_CARD/SUBSTITUTION events with assists and own-goals
2. **Stats + Standings** — per-match stats, position minutes, manual override; season aggregate stats page (three-tab filter); live league standings + cup bracket; Flyway V3 migration (EVENT_DERIVED source, round column, team_standings, external_matches)
3. **CSV Import Pipeline** — pure static CsvParser with TDD (8 tests); two-phase parse/confirm API; MATCHED/AMBIGUOUS/UNRECOGNIZED player name matching; selective re-import wipe (only CSV_IMPORT-sourced data wiped); Flyway V4 migration
4. **CSV Import UI** — 3-step ImportDialog (upload → preview → re-import warning); ImportPreviewTable with per-row name-mapping dropdowns; AMBIGUOUS gate; editable opponent/date pre-filled from CSV

### What Worked

- **Canonical CRUD pattern scaled cleanly.** DataTable + Dialog + TanStack Query established in v0.1 was used without modification through Phase 4. Zero re-invention.
- **Schema-first investment from v0.1 paid forward.** Phases 2–4 never blocked on missing tables or FK constraints — just migrations for new columns and computed-at-read-time patterns.
- **Read-time computation for standings and aggregate stats.** Avoiding cached totals eliminated all sync bugs upfront. Standings always correct after any result change.
- **Two-phase CSV import design.** parse/confirm separation naturally prevented accidental writes. Preview-first matches user mental model perfectly.
- **Pure static CsvParser.** Zero Spring context overhead in unit tests. TDD red/green cycle confirmed the parser before any integration work. The 8 tests caught the verbose-block-skip logic early.
- **SUMMARY.md per plan.** Rich context hand-off between plans — especially valuable across 20 plans where earlier decisions (e.g. ConfirmRequest structure) needed to be visible in later plans without re-reading all code.

### What Was Inefficient

- **Phase 3 ROADMAP plan list was stale.** ROADMAP showed 6 plans for Phase 3 but the phase had 8 (plans 07, 08 were added during execution). The progress table became inconsistent. Phase plans added mid-execution should update ROADMAP immediately.
- **Human verification checkpoint left as WIP.** Phase 4 was code-complete but the "human verification pending" checkpoint was never formally closed — the complete-milestone was deferred. The previous complete-milestone attempt exhausted context before completing. A lighter-weight human verification marker (not a full WIP commit) would be cleaner.
- **No milestone audit performed.** The `/gsd:audit-milestone` step was skipped. For a 20-plan milestone this is a real risk — cross-phase integration assumptions (e.g., CSV import correctly hitting the stats written in Phase 3) were not formally verified end-to-end.
- **STATE.md phase status was stale.** State showed Phase 3 as "◑ In progress | 2/6 plans" even after all 8 plans completed. STATE.md fell out of sync during execution and was not updated by the executor.

### Patterns Established

- `source` column on stats and events tables — `CSV_IMPORT | MANUAL | EVENT_DERIVED` — enables selective wipe on re-import without touching manually-entered data
- Two-phase import API (parse → confirm) as the standard for any bulk write operation requiring preview
- Pure static parser class (no Spring) as the standard for format-specific parsing logic — unit testable in isolation
- `resolveNameToId` as module-level function (not inside component) to avoid stale closure bugs when called from event handlers
- Multi-step Dialog state machine: `step` useState drives conditional rendering over a single Dialog component

### Key Lessons

1. **Audit cross-phase integration before calling a multi-phase milestone done.** `/gsd:audit-milestone` exists for exactly this — don't skip it when 20 plans span 3 phases with data flowing between them.
2. **Update ROADMAP plan counts immediately when plans are inserted.** Stale plan counts in ROADMAP create confusion in progress tracking and make the complete-milestone readiness check unreliable.
3. **Human verification checkpoints should be lighter-weight.** A "pending human verification" WIP commit creates ambiguous state. Better: note it in SUMMARY.md, close the plan, and let the manager verify at their own pace without blocking the milestone.
4. **STATE.md phase status needs an executor update step.** The executor closes plans but doesn't always update the STATE.md phase status table. Add this as an explicit step in the execute-phase workflow.

### Cost Observations

- Model mix: 100% sonnet (balanced profile)
- Sessions: ~10 distinct sessions across 3 phases + complete-milestone
- Notable: 20 plans across 6 days — averaged ~3 plans/day including planning overhead

---

## Cross-Milestone Trends

| Metric | v0.1 | v1.0 |
|--------|------|------|
| UAT pass rate (first run) | 8/12 (67%) | n/a (no formal UAT) |
| Gap closure plans needed | 3 | 0 (known gaps: human verification pending) |
| Avg plan duration | ~5 min | ~8 min |
| Phases | 1 | 3 |
| Plans | 6 | 20 |
| LOC | ~2,081 | ~9,736 |
