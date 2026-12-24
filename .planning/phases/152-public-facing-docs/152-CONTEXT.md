# Phase 152: Public-Facing Docs - Context

**Gathered:** 2026-12-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Two documents for a stranger who lands on the repository: a new root `SECURITY.md` (SEC-06) and a pass
over `README.md` (DOC-37). The pass covers the README's opening, a new try-it path on synthetic data
through `scripts/seed-demo.sh`, and outsider-facing wording elsewhere in the README. Neither document
refers to the real team. This is not a rewrite: the architecture, deploy, license and position-mapping
material stays. The screenshots under `docs/images/` are not retaken, and nothing under `frontend/` or
`backend/` changes. No CONTRIBUTING.md and no issue or PR templates (operator call 2026-12-17). The
`SECURITY.md` reporting route goes live only when Phase 153 enables private vulnerability reporting
(OPS-34), and the repo is private until then.

</domain>

<decisions>
## Implementation Decisions

### Try-it route (DOC-37, SC-3)
- **D-01:** The try-it path runs Compose Postgres plus the dev-mode backend and frontend:
  `docker compose up -d postgres`, then create `futbold_demo`, then start the backend with
  `./mvnw spring-boot:run` and `SPRING_DATASOURCE_URL` pointing at `futbold_demo` (Flyway applies the
  schema), then `bash scripts/seed-demo.sh`, then the frontend with `npm run dev`. `docker-compose.yml`,
  `scripts/seed-demo.sh` and `scripts/seed-demo.sql` are not changed. Compose Postgres is chosen over
  Homebrew because its `futbold` role is a superuser, so `CREATE DATABASE` works and the createdb
  ownership snag recorded in RETROSPECTIVE.md does not arise. The section names what it needs: Docker,
  Java 21, Node and `psql` on PATH.
- **D-02:** The order respects `seed-demo.sh`'s preconditions: the database must exist and carry the
  Flyway schema before the seed runs (the script refuses otherwise, and prints the backend command
  itself). The planner picks the exact create-database command. Whatever it picks must work against the
  Compose container with `psql` from the host on `localhost:5432`.
- **D-03:** Branding uses a one-time prefix, `VITE_TEAM_NAME='Riverbend FC' npm run dev`, so the
  header, login page and cards match the seeded club and the screenshots, and `.env.local` is never
  written. This is the prefix form CLAUDE.md recommends over `export`.
- **D-04:** The section ends with one cleanup line that drops `futbold_demo`, and says that re-running
  `seed-demo.sh` resets the data. This matches CLAUDE.md's "`futbold_demo` is throwaway" rule.
- **D-05:** The try-it path is its own `## Try It` section, placed after `## Screenshots` and before
  `## Prerequisites`. It states its own tool list (D-01) and may link to Prerequisites for versions.
  The login it ends on is the default `admin` / `admin` (README § First Login).

### README opening (DOC-37, SC-2)
- **D-06:** The opening says the app is self-hosted and single-team: one soccer team per deployment,
  run by its manager, not a multi-club service. It names no age group and says nothing that points
  to the real team.
- **D-07:** One short line on how the project is maintained: a personal project kept up by one person,
  issues welcome, outside pull requests not expected. This fits the no-CONTRIBUTING call and Phase 153
  turning issues on.
- **D-08:** SubTime is presented as optional: matches and stats can be entered by hand, and SubTime CSV
  import fills them in automatically. The opening must not read as if the app needs SubTime.
- **D-09:** The pass also clears GSD-internal wording a stranger meets in the README, such as phase
  numbers ("until Phase 125") and decision ids, replacing them with dates or plain words. No
  restructuring, and the sections' technical content stays. The "Built with GSD" section stays
  (`.planning/` remains tracked; Phase 150 untracked nothing).
- **D-10:** The Spring Boot badge reads 3.4, but `backend/pom.xml` pins `3.5.16`. Fix it to 3.5 as a
  small wording fix (CLAUDE.md rule 2(b), cheap prose case). Any other badge or version claim the pass
  finds wrong is fixed the same way.

### SECURITY.md content (SEC-06, SC-1)
- **D-11:** Scope is the code in this repository: the application, scripts, workflows and Dockerfiles.
  It says plainly that there is no public demo instance to test against, and it names no host (the
  Cloud Run hostnames were scrubbed in v6.2). Testing someone else's deployment is not invited.
- **D-12:** Supported version is `main` only, as SEC-06 states. Fixes land on `main`.
- **D-13:** Response expectations: one maintainer, best effort, no SLA, no bounty, no promise of a CVE
  or published advisory. No email address anywhere (SEC-06).
- **D-14:** A short list of known non-issues. The local-dev defaults (`admin`/`admin` in
  `docker-compose.yml`, the `futbold`/`futbold` database credentials) are for local use and must be
  changed in a real deployment. The private player link is a bearer token by design. Dependency
  findings that only show up in scanners are already gated by the trivy `security-scan` job. Each
  claim must be checked against the code before it is written.
- **D-15:** The reporting route is a direct link to the repository's Security tab ("Report a
  vulnerability") plus the click path in words. It also says not to open a public issue for a
  vulnerability.

### Try-it proof (SC-3, SC-4)
- **D-16:** SC-3 is proven by running the README's Try It commands verbatim in a throwaway clone of the
  committed HEAD (outside the repo, e.g. the session scratchpad), as their own Compose project so the
  operator's dev database volume is never touched. Machine evidence: the seed's printed row counts and
  an API read showing the Riverbend players. Then one short human browser check: log in at
  `http://localhost:5173` with `admin` / `admin` at desktop width and see the Riverbend FC roster at
  `/roster`. The exact commands run are recorded in the SUMMARY. If a command as written fails, the
  README is fixed and the run repeats. The run is never patched by hand.
- **D-17:** The proof runs on the README's documented ports (5432, 8080, 5173) so it follows the steps
  as written. If anything already holds those ports, the executor reports what it found. It stops
  only processes it started itself, and asks before touching anything else. Afterwards it tears down
  its own Compose project and drops `futbold_demo` (D-04).
- **D-18:** SC-4's "no reference to the real team" check runs the untracked v6.2 expressions list
  (`local/134-expressions.txt`, plus `local/134-expressions-broad.txt`) against `README.md` and
  `SECURITY.md` on this machine. Only the hit count is recorded (expected 0), never a value, in the same
  counts-only style as Phase 150. The full 42-row `local/134-measure.py` run is not repeated.
- **D-19:** SC-4's path check is `bash scripts/__tests__/doc-links.test.sh` in a clean throwaway
  worktree of the committed HEAD (CLAUDE.md close-procedure step 4 method), not the working tree.
  Whether `SECURITY.md` joins that suite's `SCAN_FILES` is for the planner to decide: it is a live doc,
  so adding it is the expected default if it cites any repo path.

### Process steps and multi-rule decisions
- **D-20 [informational]:** The frontend and backend test gates do not apply, because nothing under
  `frontend/` or `backend/` changes. If the plan touches any file there, the CLAUDE.md gates apply as
  written.

### Claude's Discretion
- The exact prose of the opening, the maintenance line and SECURITY.md, within D-06..D-15.
- The create-database command in D-02, and whether the backend start command comes from
  `seed-demo.sh`'s own printed hint (`SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=...`).
- Whether SECURITY.md's link is an absolute URL or a relative one that works on GitHub.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope
- `.planning/ROADMAP.md` § "Phase 152: Public-Facing Docs": goal, SC-1..4, and the scope note below them
- `.planning/REQUIREMENTS.md`: SEC-06, DOC-37, and Out of Scope (no CONTRIBUTING/templates, no homepage link)
- `.planning/todos/completed/2026-11-05-make-repo-public-with-license.md`: the milestone's source of record (steps 3–5)

### Files this phase edits or creates
- `README.md`: the file under revision
- `SECURITY.md`: new, at the repo root

### Try-it path inputs (read, not edited)
- `scripts/seed-demo.sh`: guard, create-database and schema preconditions, and the backend hint it prints
- `scripts/seed-demo.sql`: the fabricated "Riverbend FC" dataset
- `docker-compose.yml`: Compose Postgres service, credentials, port 5432
- `backend/src/main/resources/application-local.yml`: local datasource defaults
- `frontend/.env.example`: the branding variables

### Checks
- `scripts/__tests__/doc-links.test.sh`: SC-4 path gate (`SCAN_FILES`)
- `scripts/__tests__/seed-demo.test.sh`: existing seed guard suite (unchanged)
- `CLAUDE.md` § "Git history: rewritten in v6.2" and § "Close procedure" step 4 (clean-checkout method)
- `.planning/phases/150-pre-flip-sweep-exposure-review/150-EXPOSURE-REVIEW.md`: counts-only record style, and that no path was untracked

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/seed-demo.sh`: already creates `futbold_demo` when missing, checks schema writability,
  refuses on a missing schema with the exact backend command, and prints row counts after seeding.
  The try-it steps should lean on its messages, not duplicate its checks.
- `docs/images/*.png`: the README screenshots were captured on this same Riverbend dataset (Phase 73),
  so the try-it path produces what the screenshots show.

### Established Patterns
- One-time env prefix for branding (CLAUDE.md § "Shell env BEATS `.env.local`").
- Counts-only records for anything scrub-related (Phases 134–136, 150).
- The doc-link gate runs in a clean checkout, never the working tree.

### Integration Points
- The Vite dev server proxies `/api` to `:8080`, so the dev-mode frontend reaches the dev-mode backend
  with no extra config.
- The Compose backend's datasource URL points to `futbold`, which is why the try-it path uses the
  dev-mode backend (D-01).

</code_context>

<specifics>
## Specific Ideas

- The README already shows "Riverbend FC" screenshots, so the try-it path should end on the same view a
  stranger has just seen above it.
- SECURITY.md should be short. A solo-maintainer policy, not an enterprise template.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within the phase's scope.

### Reviewed Todos (not folded)
- `2026-11-05-make-repo-public-with-license.md`: already the milestone's source of record. It moves to
  `completed/` in Phase 153 (DOC-38), so it is not folded here.
- `2026-12-22-upgrade-spring-boot-4.md`, `2026-11-20-revisit-postgres-18-upgrade.md`,
  `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: keyword matches only. They are
  backend, infrastructure and tooling work outside this docs phase, and they stay pending.

</deferred>

---

*Phase: 152-public-facing-docs*
*Context gathered: 2026-12-23*
