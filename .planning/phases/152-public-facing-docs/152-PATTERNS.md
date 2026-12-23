# Phase 152: Public-Facing Docs - Pattern Map

**Mapped:** 2026-12-23
**Files analyzed:** 3 (README.md edit, SECURITY.md new, doc-links.test.sh possible edit)
**Analogs found:** 3 / 3 (docs-only; analogs are in-repo prose and one test array)

## File Classification

| File | Role | Data Flow | Closest Analog | Match Quality |
|------|------|-----------|----------------|---------------|
| `README.md` (opening, `## Try It`, wording, badge) | doc | n/a | README.md itself (`### Option B`, `## Prerequisites`, `### First Login`) | exact |
| `SECURITY.md` (new, root) | doc (policy) | n/a | `docs/POSITION-MAPPING.md` (tone/structure only); no policy analog | role-match |
| `scripts/__tests__/doc-links.test.sh` (maybe) | test | batch | itself, `SCAN_FILES` lines 134-141 | exact |

## Pattern Assignments

### `README.md`

**Current structure** (headings): `# Futbold`, Features (11), Architecture (24), Screenshots (30), Prerequisites (44), Configuration (53), Run Locally (72; Option A 74, Option B 97, First Login 125), Testing (129), Deploy (160), Deploy to GCP Cloud Run (168), Railway (paused) (180), Built with GSD (187), License (193). Insert `## Try It` between line 41 (end of screenshot tables) and line 44 (`## Prerequisites`).

**Opening to replace** (lines 3-3; line 4 blank, badges 5-9):
```
A web application for a soccer team manager to run their entire team — roster, tournaments, matches, stats, and standings — in one place. Stats flow in automatically from [SubTime](https://www.subtimeapp.com/) CSV exports. Players can view their own stats via a private read-only link with Stats, Card and Pitch views.
```
D-06/D-07/D-08: add self-hosted/single-team wording, one maintenance line, SubTime optional (manual entry works; CSV import fills in automatically). Keep the badge block.

**Badge fix** (line 5): `Spring_Boot-3.4` -> `Spring_Boot-3.5` (`backend/pom.xml` line 12: `<version>3.5.16</version>`). Other badges: Java 21, React 19, PostgreSQL 16 (compose `postgres:16`) look right. Also line 28 says "Spring Boot 3" (fine).

**GSD-internal wording to clean (D-09):** only one phase-number hit found: line 182, "Railway was the secondary deployment until Phase 125 (October 2026)" -> drop "Phase 125". No `D-NN` ids in README. Line 189/191 (Built with GSD, CLAUDE.md pointer) stay per D-09. Re-grep `Phase [0-9]|D-[0-9]` after editing.

**Style analog for the Try It steps** (README lines 97-123, Option B: numbered list, fenced bash blocks, indented under the number):
```
2. Run the backend:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
```
**Login line to reuse** (line 127): "The default manager credentials are `admin` / `admin`." Link to `[First Login](#first-login)`.

**Facts for the Try It commands** (verified from read-only inputs):
- Compose service `postgres`: image `postgres:16`, `POSTGRES_USER/PASSWORD/DB` all `futbold`, port `5432:5432`, volume `postgres_data`, healthcheck `pg_isready -U futbold -d futbold`. `docker compose up -d postgres` starts only it.
- `scripts/seed-demo.sh` defaults: `DEMO_DATABASE_URL=postgresql://futbold:futbold@localhost:5432/futbold_demo`, `DEMO_ADMIN_URL=.../postgres`. It auto-creates `futbold_demo` if missing (lines 79-84, falls back to `createdb -O futbold futbold_demo`). Because the backend must migrate the DB before seeding, create the DB first. Simplest host command that works against Compose: `psql postgresql://futbold:futbold@localhost:5432/postgres -c "CREATE DATABASE futbold_demo;"` (owner = futbold, superuser role, so no ownership snag). Alternative: run `bash scripts/seed-demo.sh` once, let it create the DB and refuse on the missing schema (exit 1), but that is a failing step; prefer explicit create.
- Backend hint the seed prints on missing schema (seed-demo.sh line 113), the command to copy verbatim:
  `(cd backend && SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo ./mvnw spring-boot:run)`
- Seed prints (lines 142-150) `Seed applied to futbold_demo. Row counts:` then `players:`, `tournaments:`, `matches:`, `player_match_stats:`, `match_events:` counts. This is the SC-3 machine evidence.
- Frontend: `cd frontend && npm install && VITE_TEAM_NAME='Riverbend FC' npm run dev` (D-03; no `.env.local` copy needed, check that `npm run dev` runs without `.env.local`).
- Cleanup (D-04): `psql postgresql://futbold:futbold@localhost:5432/postgres -c "DROP DATABASE futbold_demo;"` plus `docker compose down`. Backend must be stopped first or DROP fails (open connections); say so. Re-running `seed-demo.sh` resets data (it TRUNCATEs).
- Tool list (D-01): Docker, Java 21, Node, `psql` on PATH. `psql`/`pg_dump` major 16 is required only for the DB-migration scripts, not seed-demo; do not over-claim.

### `SECURITY.md` (new)

**Analog:** none for policy docs in-repo. Tone: `docs/POSITION-MAPPING.md` (plain, second-person, short sections, relative links such as `[When an import is refused](#when-an-import-is-refused)`). Keep it short (specifics: "solo-maintainer policy"). Suggested sections: Supported versions (`main` only), Reporting a vulnerability (Security tab -> "Report a vulnerability", click path in words, do not open a public issue, no email), Scope (this repo's code, scripts, workflows, Dockerfiles; no public demo instance; no host named), Response (best effort, no SLA/bounty/CVE promise), Known non-issues.

**Claims to verify against code before writing D-14** (findings so far):
- `admin`/`admin` is not only in `docker-compose.yml` (`MANAGER_USERNAME: admin`, `MANAGER_PASSWORD: admin`): `backend/src/main/resources/application.yml` lines 47-48 default to `${MANAGER_USERNAME:admin}` / `${MANAGER_PASSWORD:admin}`. So the wording should say "the default manager credentials" (application default and compose), not only compose.
- `futbold`/`futbold` DB credentials: docker-compose.yml lines 5-7 and `application-local.yml` (planner to confirm the file's values; not re-read here).
- Player link bearer token: route is `/players/:id?token=` (README/CLAUDE.md); confirm in `PlayerViewController` that access is by token only.
- trivy gate: `security-scan` job in both workflows runs `scripts/security-scan.sh`; `.trivyignore.yaml` carries triaged entries.
Any repo path SECURITY.md cites (e.g. `scripts/security-scan.sh`, `docker-compose.yml`) must resolve, which is why it joins `SCAN_FILES`.

### `scripts/__tests__/doc-links.test.sh`

**SCAN_FILES pattern** (lines 134-141), add `SECURITY.md` to the first loop:
```bash
SCAN_FILES=()
for f in CLAUDE.md README.md .planning/ROADMAP.md .planning/STATE.md; do
  [[ -f "$f" ]] && SCAN_FILES+=("$f")
done
```
-> `for f in CLAUDE.md README.md SECURITY.md .planning/...`. The `[[ -f ]]` guard makes an absent file harmless. Check header comment near line 55 and the `ALLOW_ABSENT` array (line 121) need no change. If SECURITY.md cites no repo path, skip the edit (D-19). Run the suite in a clean throwaway worktree (CLAUDE.md close step 4), not the working tree.

## Shared Patterns

### One-time env prefix, never `.env.local`
**Source:** CLAUDE.md "Shell env BEATS `.env.local`". **Apply to:** Try It frontend step. Use `VITE_TEAM_NAME='Riverbend FC' npm run dev`.

### Throwaway demo DB
**Source:** CLAUDE.md "`futbold_demo` is throwaway". **Apply to:** Try It cleanup line.

### Privacy
**Apply to:** README.md and SECURITY.md. No real team/player names, no hostnames, no email. SC-4 check: run `local/134-expressions.txt` and `local/134-expressions-broad.txt` against both files, record only hit counts (counts-only, as Phase 150's `150-EXPOSURE-REVIEW.md`).

### Cheap prose fixes
**Source:** CLAUDE.md rule 2(b). Badge 3.4 -> 3.5 and "Phase 125" removal are fixed in place, no test needed.

## No Analog Found

| File | Role | Reason |
|------|------|--------|
| `SECURITY.md` | policy doc | No existing security-policy doc in repo or `docs/`; use D-11..D-15 directly |

## Metadata

**Analog search scope:** `README.md`, `docs/`, `scripts/seed-demo.sh`, `docker-compose.yml`, `scripts/__tests__/doc-links.test.sh`, `backend/pom.xml`, `application.yml`
**Files scanned:** ~8
**Pattern extraction date:** 2026-12-23
