---
phase: 152-public-facing-docs
plan: 03
subsystem: docs
tags: [readme, try-it, docker-compose, seed-demo, riverbend-fc]
requires:
  - phase: 152-public-facing-docs
    provides: plan 152-01's SECURITY.md (links README.md#try-it) and plan 152-02's outsider README opening
provides:
  - README `## Try It` section (Compose Postgres, dev-mode backend and frontend, in-container seed, Riverbend FC login, one cleanup line)
  - proof that the committed Try It text runs exactly as written in a throwaway clone and serves the fabricated roster
affects: [153-flip-and-settings]
actuals:
  tokens: 623
  tasks: 3
  commits: 1
plan_head_before: 85e0479162d0f0c2d6cfa0b9fac37dad279b9083
plan_head_after: 9b8327bc9aabc20dbf69509ce036b3380ff3828c
tech-stack:
  added: []
  patterns:
    - "A README run-through is proved by extracting its command lines mechanically from the committed text and running them in a throwaway clone under its own Compose project"
key-files:
  created: []
  modified:
    - README.md
key-decisions:
  - "option-a: host psql creates and drops futbold_demo, and the unchanged scripts/seed-demo.sh runs inside the Postgres container, because its loopback guard refuses a connection forwarded through Docker's port mapping (T-73-01-02 guard left as strict as it was)"
  - "No env file and no env-template copy: the dev server proxies /api to port 8080 and VITE_TEAM_NAME='Riverbend FC' is a one-shot prefix"
  - "Proof stack stopped by recorded PID (plus the launcher/wrapper chain leading to each launcher) and torn down with its own Compose project only; the operator's Homebrew Postgres and futbold volumes were never touched"
requirements-completed: [DOC-37]
coverage:
  - id: D1
    description: "README has a `## Try It` section between Screenshots and Prerequisites that starts Compose Postgres, creates futbold_demo, runs the backend so Flyway builds the schema, seeds inside the container, starts the frontend with the Riverbend FC brand and ends with one cleanup line"
    requirement: DOC-37
    verification:
      - kind: other
        ref: "TRY_IT_TEXT_OK verify command (heading order, every required command and phrase, no env-template copy, drop command exactly once)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The committed Try It commands, extracted mechanically, ran exactly as written in a clone of the committed README under Compose project futbold-try-it; the seed printed 19/2/5/60/5 rows and an authenticated read through the Vite proxy returned 19 players, 12 active, including Owen Marsh"
    requirement: DOC-37
    verification:
      - kind: other
        ref: "SEED_COUNTS_OK, API_READ_OK, VERBATIM_SO_FAR_OK, OWN_PROJECT_OK (Task 2) and VERBATIM_OK (Task 3)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The operator saw the Riverbend FC login page and roster on the proof stack at desktop width"
    requirement: DOC-37
    verification: []
    human_judgment: true
    rationale: "A person has to see the rendered, branded roster; the automated checks prove the data and the API, not what the browser shows. Operator replied approved."
  - id: D4
    description: "Teardown removed only what the proof started, and README.md and SECURITY.md read 0 against both v6.2 lists with doc-links green in a clean worktree"
    verification:
      - kind: other
        ref: "TEARDOWN_OK, SCRUB_ZERO_OK, DOC_LINKS_CLEAN_OK, PHASE_BOUNDARY_OK (Task 3)"
        status: pass
    human_judgment: false
duration: 11min
completed: 2026-12-23
status: complete
---

# Phase 152 Plan 03: README Try It Path Summary

**README `## Try It` runs Compose Postgres, the dev-mode backend and frontend and the unchanged seed script (inside the Postgres container, where its loopback guard passes) to the Riverbend FC roster, proved by running the committed text verbatim in a throwaway clone and tearing down only what that run started**

## Performance

- **Duration:** about 11 min of executor time across the three task segments (waits for operator decisions excluded); the Try It text and the proof run were committed at 21:51 local
- **Tasks:** 3 (one decision, one tracer, one auto)
- **Files modified:** 1 (README.md: 34 insertions, 0 deletions)

## Accomplishments

- `## Try It` sits directly after `## Screenshots` and before `## Prerequisites`: five numbered steps and one cleanup line, using the README's existing 3-space-indented bash fences. Step 3 carries the sentence `Running this step again resets the demo data.` and gives the one-clause reason the seed runs inside the container.
- The proof ran every README command line verbatim, with no retry and no patch, in a clone of the committed README under Compose project `futbold-try-it`. The seed printed its five counts, an authenticated read through the Vite proxy returned the expected players, and the operator saw the Riverbend FC roster.
- Teardown removed the proof's own processes, containers, network, volume, clone and launcher scripts; the Docker volume list matches its pre-proof snapshot exactly.
- README.md and SECURITY.md read 0 hits against both v6.2 lists, and doc-links is green in a clean worktree, so SECURITY.md's `README.md#try-it` link now resolves.

## Task Commits

1. **Task 1: Choose how Try It seeds the Compose database** - no tracked change; operator chose `option-a`, recorded in `local/152/decision.txt`
2. **Task 2: Tracer, Try It text and proof run** - `9b8327bc` (docs)
3. **Task 3: Teardown and final SC-4 checks** - no tracked change (checks and teardown only)

**Plan metadata:** the `docs(152-03)` completion commit that carries this SUMMARY, STATE.md, ROADMAP.md and REQUIREMENTS.md.

## The decision taken

Task 1: `option-a`. The planning probe showed `scripts/seed-demo.sh` refuses a host-side run against Compose Postgres, because its step-4b guard accepts only a loopback server address and Docker's port forwarding makes the server report its container address. Host `psql` therefore creates and drops `futbold_demo` (D-02), and the seed runs in the container via `docker compose cp scripts postgres:/tmp/` plus `docker compose exec -T postgres bash /tmp/scripts/seed-demo.sh`. `docker-compose.yml`, `scripts/seed-demo.sh` and `scripts/seed-demo.sql` are unchanged.

## Proof attempts

One attempt. Every README command line ran verbatim on the first try against a clone at `9b8327bc` (`CLONE_HEAD` equal to the repo HEAD at that time); no README fix was needed and no fresh clone was cloned.

## The commands as run

Contents of `local/152/commands-run.txt`, identical to the committed README's Try It command lines (VERBATIM_OK):

```
docker compose up -d --wait postgres
psql postgresql://futbold:futbold@localhost:5432/postgres -c "CREATE DATABASE futbold_demo;"
(cd backend && SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo ./mvnw spring-boot:run)
docker compose cp scripts postgres:/tmp/
docker compose exec -T postgres bash /tmp/scripts/seed-demo.sh
(cd frontend && npm install && VITE_TEAM_NAME='Riverbend FC' npm run dev)
psql postgresql://futbold:futbold@localhost:5432/postgres -c "DROP DATABASE futbold_demo;" && docker compose down
```

## Evidence

- **Seed counts** (`local/152/seed-output.txt`): `players: 19`, `tournaments: 2`, `matches: 5`, `player_match_stats: 60`, `match_events: 5` (SEED_COUNTS_OK, no guard refusal).
- **API read result** (API_READ_OK): players via the Vite proxy `19 12 true` (19 players, 12 active, Owen Marsh present).
- **Browser check:** approved by the operator. At desktop width, http://localhost:5173/login and the header read "Riverbend FC"; the roster at /roster listed fabricated players starting with Owen Marsh #1 and Theo Blackwood #2; no real name appeared. The orchestrator had dry-run the same walk beforehand (login 200, `admin` / `admin` auth 200, frontend process env carried `VITE_TEAM_NAME`).
- **Scrub (counts only):** `README.md: narrow 0, broad 0`; `SECURITY.md: narrow 0, broad 0` (SCRUB_ZERO_OK).
- **doc-links, clean throwaway worktree of HEAD (DOC_LINKS_CLEAN_OK):** `PASS: scan set is non-empty (16 files)` and `Results: 7 passed, 0 failed`. The worktree was removed; `git worktree list` shows only the main worktree.
- **Teardown (TEARDOWN_OK):** no listener on 8080 or 5173, none of the four recorded PIDs alive, no `futbold-try-it` container or volume, clone gone, Docker volume list identical to `local/152/volumes-before.txt` (141 names). Processes were stopped by TERM in the order vite (22758), then its npm and launcher chain, then the backend java (22529), then its mvnw and launcher chain; every recorded PID and wrapper had exited without KILL. `docker compose down -v` was run from the clone under project `futbold-try-it` only. Launcher scripts, `backend.log` and `frontend.log` were deleted.
- **PHASE_BOUNDARY_OK:** no email-shaped string or mail link in README.md or SECURITY.md; nothing changed under `frontend/`, `backend/` or `docs/images/`, nor in `docker-compose.yml`, `scripts/seed-demo.sh` or `scripts/seed-demo.sql` since `a00a6305`; no tracked CONTRIBUTING.md or issue/PR template; no GSD phase or decision id in the README; `seed-demo.test.sh` passes. The frontend and backend test gates do not apply (D-20).

## Files Created/Modified

- `README.md` - new `## Try It` section (34 lines)
- `local/152/` (untracked, kept for the verifier) - `decision.txt`, `volumes-before.txt`, `try-it-state.txt`, `readme-commands.txt`, `commands-run.txt`, `seed-output.txt`

## Decisions Made

- Chose `option-a` over keeping everything in the container (`option-b`), so `psql` stays on the tool list and D-02's host-side create and drop wording holds.
- Left the seed script's loopback guard untouched; the in-container route is the documented reason, stated in one clause in step 3.
- `psql` is on the README's Try It tool list for option-a; the Prerequisites section carries the versions.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. The proof passed on its first attempt.

## Named Residuals

- **docker-compose.yml commented viewer lines (carried from 152-02).** Its commented `VIEWER_USERNAME` / `VIEWER_PASSWORD` lines say uncommenting them creates a local viewer account, but the default `local` profile already creates one. Reason carried: D-01 keeps `docker-compose.yml` unchanged in this phase. Suggested follow-up: a `/gsd-quick` fix after Phase 152.

## Operator Reminder

The operator's own Homebrew Postgres was not touched (it was already stopped for the proof, per D-17 the executor never starts or stops it). Restart it with `brew services start postgresql@16` when the phase is done. Port 5432 was held only by the proof's `futbold-try-it` Compose Postgres during the run and is free again.

## Known Stubs

None.

## Threat Flags

None. The plan adds no endpoint, auth path or schema; the proof run touched only its own Compose project.

## Next Phase Readiness

- Phase 152 has all three plans summarised; phase verification and UAT come next. `local/152/` evidence stays for the verifier and is deletable afterwards.
- Phase 153 (flip and settings) can rely on SECURITY.md's `README.md#try-it` link resolving.

## Self-Check: PASSED

- `README.md` carries `## Try It`; commit `9b8327bc` is an ancestor of HEAD.
- `local/152/{decision,volumes-before,try-it-state,readme-commands,commands-run,seed-output}.txt` exist; `backend.log`, `frontend.log`, the clone and both launcher scripts are gone.

---
*Phase: 152-public-facing-docs*
*Completed: 2026-12-23*
