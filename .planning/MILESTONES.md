# Milestones

## v7.1 Post-Public Safety (Shipped: 2026-12-29)

**Phases completed:** 3 phases (154–156), 8 plans, 20 tasks

**Goal:** Harden the live app and repository now that the source is public, and close the v7.0 debt. No
new features.

**Stats:** 64 commits before the close commits; milestone started 2026-12-25, shipped 2026-12-29.
Outside `.planning/`, 18 files +613 / −103 (the new `LoginThrottle`, `AuthController` and their tests;
`LoginPage` and its first tests; `scripts/ci-check-maven-config.sh` and its suite; both Dockerfiles;
`docker-compose.yml` and the new `frontend/nginx.compose.conf`; `docs/CLOUD-RUN-SETUP.md`, the READMEs
and CLAUDE.md). No Flyway migration, so **V19** is still next. Git range: tag `v7.0` → tag `v7.1`.

**Security posture:** trivy 0.76.1, DB 2026-12-30 — 0 fixable HIGH/CRITICAL; 6 accepted not-affected (.trivyignore.yaml); 1 unfixed HIGH/CRITICAL (PASSED on the first close scan. Entries re-reviewed: the five Spring entries matched live findings whose only OSS fix is Spring Framework 7 / Boot 4, `backend/src` still uses none of the APIs they name, and all five stay; CVE-2023-54404 matched nothing on this DB and the nested dev-only zod 3.25.76 is still in the lockfile, so it stays)

**Requirements:** 11/11 satisfied: SEC-07, SEC-08 (Phase 154); TEST-32, DOC-39, DOC-40 (Phase 155);
SEC-09, SEC-10, SEC-11, OPS-36, OPS-37, OPS-38 (Phase 156). The audit first read `tech_debt` with three
items (W1 to W3) and returned **`passed`** once all three were closed the same day (11/11 requirements,
3/3 phases, 10/10 integration, 3/3 flows, all three phases Nyquist-compliant).

**Closeout:** `verified_closeout`. All three phases read `passed` in `init.manager`. The open-artifact
audit listed three rows of a version table in Phase 155's `deferred-items.md`; all three were already
fixed by plan 155-03 (`196e90bb`), so the rows were marked `resolved`, not acknowledged. Known
verification overrides: 0 newly acknowledged, 3 carried forward from a prior close (see STATE.md Deferred
Items). After the archive move, 154, 155 and 156 had their `covered_files` repointed and re-fingerprinted
(byte-identical to the digest commits).

**Known gaps (non-blocking):** none against requirements, and no tech debt or named residuals. Accepted
risks are in each phase's SECURITY.md (AR-154-01..03, AR-155-01..03, AR-156-01..03).

**Key accomplishments:**
- After 5 failed logins an address is refused with a 429 for 15 minutes while the manager can still log in from elsewhere, and the login page says so (SEC-07).
- A login that arrives with a session gets a new session id, and the old one gives no access (SEC-08).
- The `backend/.mvn/` check also reds on the split, `--define` and failure-hiding flags, closing R-151-01 and R-151-02; both Dockerfiles' CVE comments match the amd64 bases, and the Maven Central download is accepted for good (TEST-32, DOC-39, DOC-40).
- Actions logs expire after 7 days, and secret scanning and push protection are on with 0 alerts (OPS-36, OPS-37).
- The first deploy since the repository went public is live from `f5abb712`; both public run logs were audited by counts with 0 private values (OPS-38).
- Both live passwords were rotated, and player-link revocation, the session cookie, CORS and the login lock were confirmed on the live site (SEC-09, SEC-10, SEC-11).

---

## v7.0 Go Public (Shipped: 2026-12-25)

**Phases completed:** 4 phases (150–153), 14 plans, 38 tasks

**Goal:** Make the repository public safely, and make it presentable to a stranger.

**Stats:** 131 commits before the close commits; milestone started 2026-12-17, shipped 2026-12-25.
Outside `.planning/`, 23 files +576 / −107 (`ci-cloudrun.yml` and `ci-railway.yml`; the new
`scripts/ci-check-maven-config.sh` and its suite; `SECURITY.md`, `README.md`, `docker-compose.yml`;
setup docs, the `scripts/__tests__/` README and suites; `.trivyignore.yaml`, CLAUDE.md). No Flyway
migration, so **V19** is still next. Git range: tag `v6.6` → tag `v7.0`.

**Security posture:** trivy 0.76.1, DB 2026-12-25 — 0 fixable HIGH/CRITICAL; 6 accepted not-affected (.trivyignore.yaml); 1 unfixed HIGH/CRITICAL (the first close scan could not run: a transient Docker 500 pulling the buildkit image; the second was FOUND: spring-beans 6.2.19 CVE-2026-59282 and spring-webmvc 6.2.19 CVE-2026-59313, both fixed only in Spring Framework 7.0.9 / Boot 4, triaged not-affected in quick task 261224-jo5 because no handler binds a command object and no functional or SSE endpoint exists; then PASSED. Entries re-reviewed: the five Spring entries matched live findings whose only OSS fix is Boot 4, and stay; CVE-2023-54404 matched nothing on this DB and the nested dev-only zod 3.25.76 is still in the lockfile, so it stays; the sqlite-libs CVE-2026-119586 entry lapsed as planned, because the image now ships 3.54.1-r1, and was removed)

**Requirements:** 12/12 satisfied: PUB-01, PUB-02, PUB-03 (Phase 150); TEST-31 (Phase 151); SEC-06,
DOC-37 (Phase 152); PUB-04, OPS-32, OPS-33, OPS-34, OPS-35, DOC-38 (Phase 153). The audit returned
**`tech_debt`** (12/12 requirements, 4/4 phases, 10/10 integration, 3/3 flows). Its first run flagged
Phase 150 with no VALIDATION.md or SECURITY.md; both were written (`c13cbb80`, `ff647ca9`), which
caught and fixed one regression (`d2fe2bcf`), and the re-audit (`e65c5bfc`) read all four phases
Nyquist-compliant.

**Closeout:** `override_closeout`. All four phases read `passed` in `init.manager`. The
open-artifact audit listed 3 pending todos, all acknowledged by operator call. Known verification
overrides: 3 newly acknowledged, 2 carried forward from a prior close (see STATE.md Deferred Items).
After the archive move, 150, 151, 152 and 153 had their `covered_files` repointed and re-fingerprinted
(byte-identical to the digest commits).

**Known gaps (non-blocking):** none against requirements. Tech debt carried to a cleanup phase next
milestone, each with its reason in `v7.0-MILESTONE-AUDIT.md`: R-151-01 (`--define=test=…` and a split
`-D test=…` uncaught), R-151-02 (`--fail-never` / `-Dmaven.test.failure.ignore=true` unclaimed), the
backend image fetching Maven from Central on every build, and commit `bab25d2a` having no CI run on
record (the first post-flip dispatch covers it; see the deploy-log todo).

**Key accomplishments:**
- A full sweep of the 3,600 rewritten pre-v6.2 commit ids reads 0 fetchable on GitHub, both controls passing; recorded by counts only (PUB-01).
- The tracked planning tree, CLAUDE.md and `mockup/` were scanned for four categories and fixed by operator disposition (254 files at HEAD); branding moved from variables to secrets and CI masks the Cloud Run hosts; SEED-001 precondition 7 recorded (PUB-02, PUB-03).
- A fail-closed `scripts/ci-check-maven-config.sh` runs first in `test-backend` of both workflows and names the file and flag on any skip-shaped token in `backend/.mvn/`; IN-03 closed (TEST-31).
- A 31-line `SECURITY.md` routes reporters to GitHub private vulnerability reporting; the README opens for an outsider and its `## Try It` path, run verbatim in a throwaway clone, seeds the synthetic Riverbend FC data (SEC-06, DOC-37).
- After every pre-flip workflow run was deleted and the operator approved a one-screen checklist, the repository went public on 2026-12-24; a logged-out request and the unauthenticated API read it back (PUB-04).
- Fork-PR approval for all outside contributors, a `main` ruleset blocking force-push and deletion with no bypass, issues on and discussions off, private vulnerability reporting on, and the description and 15 topics are set and read back; no live doc calls the purge pending (OPS-32..35, DOC-38).

---

## v6.6 Backend Hygiene (Shipped: 2026-12-16)

**Phases completed:** 4 phases (146–149), 12 plans, 29 tasks

**Goal:** Pay down the backend defaults nobody revisited, and close R-143-01. No new features.

**Stats:** 160 commits before the close commits; milestone started 2026-12-09, shipped 2026-12-16.
Outside `.planning/`, 54 files +1,700 / −215 (the Maven wrapper files, both deploy workflows,
`backend/Dockerfile` and `frontend/Dockerfile`; the five `@ConfigurationProperties` records,
`SecurityConfig`, `StorageConfig`, `WebConfig` and the yml files; `StatsService`, the new
`ImportLogService`, `PlayerViewService` and `MatchEventRepository`; `queryKeys.ts` and the mutation
hooks; `TopPerformersTable`; their tests; docs, scripts, `.trivyignore.yaml` and CLAUDE.md). No Flyway
migration, so **V19** is still next. Git range: tag `v6.5` → tag `v6.6`.

**Security posture:** trivy 0.76.1, DB 2026-12-17 — 0 fixable HIGH/CRITICAL; 4 accepted not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL (the first close scan was FOUND: vite 7.3.7, CVE-2026-140097, bumped to 7.3.8; sqlite-libs 3.54.1-r0, CVE-2026-119586, triaged not-affected because r1 is not yet on Alpine v3.24 and the image has no sqlite3 CLI; both in quick task 261216-vov, then PASSED. Entries re-reviewed and kept: the two spring-webmvc entries matched live findings whose only OSS fix is Spring Framework 7 / Boot 4; CVE-2023-54404 matched nothing on this DB, and the nested dev-only zod 3.25.76 is still in the lockfile; the new sqlite-libs entry is pinned to r0 and lapses once r1 ships)

**Requirements:** 12/12 satisfied: BLD-01, BLD-02, BLD-03, DOC-36 (Phase 146); CONF-04, CONF-05,
CONF-06, CONF-07 (Phase 147); BE-01, BE-02, PERF-01 (Phase 148); A11Y-02 (Phase 149). The audit
returned **`passed`** (12/12 requirements, 4/4 phases, 12/12 integration, 6/6 flows, all four phases
Nyquist-compliant).

**Closeout:** `verified_closeout`. All four phases read `passed` in `init.manager`, and the
open-artifact audit found nothing new. Known verification overrides: 0 newly acknowledged, 3 carried
forward from a prior close (see STATE.md Deferred Items). Phase 146 read `stale` twice during the close
(commit `63f08d10` edited CLAUDE.md, then quick task 261216-vov edited `backend/Dockerfile` and
`frontend/package-lock.json`) and was re-verified both times (`78aa15f8`, `00b4c8c1`), not
re-fingerprinted. After the archive move, 146, 147, 148 and 149 had their `covered_files` repointed and
re-fingerprinted (byte-identical to the digest commits).

**Known gaps (non-blocking):** none against requirements. IN-03 (a skip flag in
`backend/.mvn/maven.config` would reach CI's pinned `verify`) is a named residual with its reason in
`v6.6-MILESTONE-AUDIT.md`, recorded as CLAUDE.md cannot-cover item 4. The repo stays private: the
GitHub Support purge requested 2026-11-13 is still pending; make-public steps 3–5 stay blocked.

**Key accomplishments:**
- A committed script-only Maven wrapper pins Maven 3.9.16 by URL and sha256 for local runs, both deploy workflows (`./mvnw --batch-mode verify`) and the backend image, which builds on `eclipse-temurin:21-jdk-alpine`; docs, scripts and CLAUDE.md say `./mvnw` (BLD-01..03, DOC-36).
- R2, manager/viewer credentials with the allowed origin, and the upload dir bind through `@ConfigurationProperties` records with a fail-loud check that names a missing key but never its value; no `@Value` is left, and the dead `app.r2` prod block and `app.team.*` keys are deleted (CONF-04..07).
- UAT on Phase 147 found the player page stale after a save; a write-to-reader matrix of every mutation closed that class through nine documented query-key prefix roots and 37 invalidations (147-03..05).
- `StatsService.getStats` and the import-log list (new `ImportLogService`) run in read-only service transactions with no `@Transactional` controller; the lazy-init branch was deleted after a prod count of `0|0` (BE-01, BE-02).
- The player-view match history loads events in one query per request: 2 + M statements down to 3, measured first (PERF-01).
- The "+N more" / "Show less" toggle has a 24px tap box from `py-1 -my-1`, layout unchanged, measured at 390px and 360px; closes R-143-01 (A11Y-02).

---

## v6.5 Residuals & Publish Prep (Shipped: 2026-11-29)

**Phases completed:** 3 phases (143–145), 7 plans, 25 tasks

**Goal:** Close every carried-forward item that does not wait on something outside the repo. No new
features.

**Stats:** 82 commits before the close commits; milestone started 2026-11-25, shipped 2026-11-29.
79 files +8,411 / −241 overall, most of it `.planning/`; outside `.planning/`, 27 files +1,154 / −203
(`StatsPage`, `AggregateStatsTable`, `TopPerformersTable` and their tests; the token tournament reads
in `PlayerViewController`, `TournamentService`/`TournamentRepository` and `PlayerViewControllerIT`;
`backend/pom.xml`; the three import scripts, the new `scripts/lib/pg-major.sh`, both deploy workflows,
four `scripts/__tests__/` files, `docs/DB-MIGRATION.md` and CLAUDE.md). No Flyway migration, so
**V19** is still next. Git range: tag `v6.4` → tag `v6.5`.

**Security posture:** trivy 0.76.1, DB 2026-11-29 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL (all three ignore entries re-reviewed and kept: the two spring-webmvc entries matched live findings whose only OSS fix is Spring Framework 7 / Boot 4, and `backend/src` still uses none of the vulnerable classes; CVE-2023-54404 matched nothing on this DB, and the nested dev-only zod 3.25.76 is still in the lockfile, so the entry stays. The first close scan was COULD NOT RUN, a Docker Desktop 500 while booting buildkit; re-run once Docker could pull again, PASSED)

**Requirements:** 9/9 satisfied: STAT-28, STAT-29 (Phase 143); VIEW-21, LIC-4 (Phase 144); OPS-30,
OPS-31, DOC-35, TEST-29, TEST-30 (Phase 145). The audit returned **`passed`** on its first run (9/9
requirements, 3/3 phases, 3/3 integration, 3/3 flows, all three phases Nyquist-compliant).

**Closeout:** `verified_closeout`. All three phases read `passed` in `init.manager`, and the
open-artifact audit found nothing new. Known verification overrides: 0 newly acknowledged, 3 carried
forward from a prior close (see STATE.md Deferred Items). After the archive move, 143, 144 and 145
had their `covered_files` repointed and re-fingerprinted (byte-identical to the digest commits).

**Known gaps (non-blocking):** none against requirements. R-143-01 (the "+N more" toggle's tap area
is its text box) is a named residual with its reason in `v6.5-MILESTONE-AUDIT.md`. The repo stays
private: the GitHub Support purge requested 2026-11-13 is still pending; make-public step 6 is done,
steps 3–5 stay blocked.

**Key accomplishments:**
- The five token tournament reads now answer only for tournaments the token's player has a `match_squads` row in; every other id, existing or not, gets the identical `404 {"error":"Tournament not found"}` (VIEW-21, closes AR-142-01).
- `backend/pom.xml` now declares its own `<url>`, a single `<developer>` (id and name only) and a three-child `<scm>`, so the effective POM credits this project instead of Spring Boot (LIC-4).
- `db-import-local.sh`, `db-import-railway.sh` and `db-import-cloudsql.sh` now refuse a dump from a pg_dump newer than major 16, a header-less dump, and a pre-V18 export holding a `COPY public.player_positions` block, all before any database or proxy contact, using one library that is the only place the expected major is written.
- The `test-scripts` version step in both deploy workflows and the integration test's preflight now fail, naming the binary, the major found and the expected major, on a `psql` or `pg_dump` that is not the major written once in `scripts/lib/pg-major.sh`; the runbook, CLAUDE.md and the Postgres 18 todo agree with the shipped refusals, and a clean-checkout `doc-links.test.sh` red is fixed.
- The `/stats` sort now lives in `StatsPage`, so clearing every tournament or season and reselecting keeps it (STAT-28); the "+N more" / "Show less" toggle is named by its visible text, with the card and rank context as its accessible description, so macOS Voice Control can click it (STAT-29, G-143-2)

---

## v6.4 Mobile Stats Sort & Tournament Top Performers (Shipped: 2026-11-24)

**Phases completed:** 2 phases (141–142), 5 plans, 10 tasks

**Goal:** Let the `/stats` player cards on a phone be sorted, and show each tournament's top scorers
and assisters on its page to managers and token holders alike.

**Stats:** 70 commits before the close commits; milestone started 2026-11-23, shipped 2026-11-24.
62 files +8,400 / −169 overall, most of it `.planning/`; backend and `frontend/src`: 22 files
+1,373 / −128 (`AggregateStatsTable`, `StatsPage`, `TopPerformersTable`, `TournamentDetailPage`, the
token endpoint in `PlayerViewController` and its service and repository code, the mutation hooks'
invalidations, and their tests). No Flyway migration, so **V19** is still next. Git range: tag
`v6.3` → tag `v6.4`.

**Security posture:** trivy 0.76.1, DB 2026-11-24 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL (all three ignore entries re-reviewed and kept: the two spring-webmvc entries matched live findings whose only OSS fix is Spring Framework 7 / Boot 4, outside the current major; CVE-2023-54404 matched nothing on this DB, and the nested dev-only zod 3.25.76 is still in the lockfile, so the entry stays)

**Requirements:** 8/8 satisfied: STAT-25, STAT-26, STAT-27 (Phase 141); TOUR-07, TOUR-08, TOUR-09,
VIEW-19, VIEW-20 (Phase 142). The audit returned **`passed`** on its first run (8/8 requirements,
2/2 phases, 9/9 integration, 4/4 flows, both phases Nyquist-compliant), with no tech debt.

**Closeout:** `verified_closeout`. Both phases read `passed` in `init.manager`, and the open-artifact
audit found nothing new. Known verification overrides: 0 newly acknowledged, 3 carried forward from
a prior close (see STATE.md Deferred Items). Phase 142's verification records three Plan 02
must-have clauses as superseded by recorded review fixes, accepted at UAT. After the archive move,
141 and 142 had their `covered_files` repointed and re-fingerprinted (byte-identical to the digest
commits).

**Known gaps (non-blocking):** none against requirements. 141-REVIEW WR-01's second part (an empty
tournament selection resets the sort) is a named residual with its reason in
`141-REVIEW-DISPOSITION.md`. The repo stays private: the GitHub Support purge requested 2026-11-13 is
still pending.

**Key accomplishments:**
- Phone "Sort by" select and direction button on /stats driving the same TanStack sort as the desktop headers: never empty, one column, D-03 first directions, a Min/Game or % Min fourth tile, nulls-last, and a derived reset when the sorted column vanishes
- Real-browser proof on synthetic futbold_demo data that the /stats phone sort control fits on one line at 390 and 360, reorders and flips the cards, and keeps one sort across the md breakpoint both ways, with no source change needed
- Token-scoped `GET /api/player/{token}/tournaments/{id}/top-performers` returning only `{playerId, playerName, goals, assists}` for players with a goal or assist, built on the manager's own aggregate query so deactivated scorers are counted on both sides
- The existing Top Scorers and Top Assisters cards now close `/tournaments/:id` for managers (from `/api/stats` scoped to the tournament) and for token holders (from Plan 01's endpoint), through one narrow `TopPerformerRow` type and an opt-in `variant="section"` that leaves `/stats` byte-identical
- Top Performers proven in a real browser on synthetic data: last section, no overflow, stacked cards, an ellipsised 40-character name and a working 4-way tie toggle at 390px and 360px in manager and token mode, side by side at 1024px, plus the token endpoint proven through the running backend

---

## v6.3 Top 5 Performers, Import Fit & Housekeeping (Shipped: 2026-11-21)

**Phases completed:** 4 phases (137–140), 9 plans

**Goal:** Extend the Top Scorers and Top Assisters cards from 3 places to 5, make the CSV import
dialog fit a phone, and prepare the repo for going public (a license, clean archived verification
records) while assessing a Postgres 18 upgrade. The repo stays private until the GitHub Support
purge completes.

**Stats:** 101 commits before the close commits; milestone started 2026-11-15, shipped 2026-11-21.
97 files +11,962 / −869 overall, most of it `.planning/`; outside `.planning/`, 22 files +857 / −174
(the import dialog, preview and history tables and their tests, the Top Performers card, `LICENSE`,
`pom.xml`, `package.json`, the README, CsvParser/CsvImportService and CLAUDE.md). One more file at
the close: `frontend/Dockerfile` (libxml2, below). No Flyway migration, so **V19** is still next.
Git range: tag `v6.2` → tag `v6.3`.

**Security posture:** trivy 0.76.1, DB 2026-11-20 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL (the first close scan was FOUND on CVE-2026-86144, libxml2 2.13.9-r2 in the nginx:alpine frontend image; fixed at the close by upgrading to 2.13.9-r3 in `frontend/Dockerfile`, then re-scanned PASSED. All three ignore entries re-reviewed and kept: the spring-webmvc fix is still Spring Framework 7 only, and the nested dev-only zod 3.25.76 is still in the lockfile)

**Requirements:** 10/10 satisfied: STAT-22, STAT-23, STAT-24 (Phase 137); IMPT-22, IMPT-23
(Phase 138); LIC-01, LIC-02, LIC-03 (Phase 139); VER-01, OPS-29 (Phase 140). The audit returned
**`passed`** on its first run (10/10 requirements, 4/4 phases, 5/5 integration, 3/3 flows, all four
phases Nyquist-compliant); its info-level tech debt was paid down by quick task 261120-om4 before
the close.

**Closeout:** `override_closeout`, **only** from acknowledging 1 pending todo, the Postgres 18
revisit trigger that Phase 140's NO-GO filed (`resolves_phase: null`), which stays in
`todos/pending/`. All four phases read `passed` in `init.manager`. Known verification overrides: 1
newly acknowledged, 2 carried forward from a prior close (see STATE.md Deferred Items). After the
archive move, 137–139 had their `covered_files` repointed and re-fingerprinted (byte-identical to
the digest commits); 140's report reads `stale` as archived history, because the acknowledge marker
changed the todo it covers.

**Known gaps (non-blocking):** none against requirements. Named residuals: 139-REVIEW IN-02 (the
effective POM inherits url/developers/scm from the parent), tracked as step 6 of the make-public
todo. The repo stays private: the GitHub Support purge requested 2026-11-13 is still pending.

**Key accomplishments:**

- Top Scorers and Top Assisters list five places (1st–5th) with tie-sharing and "+N more" kept, by widening `RANK_ORDINALS`, with a tie-at-4th regression test; measured in Chrome at 1280, 390 and 360px on synthetic data.
- The CSV import's name-matching step restacks into a card per CSV row below `md`, the dialog scrolls as one area capped to `100dvh - 2rem`, and the browser check's three defects were fixed in the phase.
- The `/import` history table scrolls inside its own box on a phone and every file name wraps in full (G-138-4, from UAT).
- MIT declared in `LICENSE`, `frontend/package.json` (and the lockfile root), `backend/pom.xml` and the README; every committed image, font and fixture checked and operator-confirmed (`139-ASSET-RIGHTS.md`).
- The archived reports of phases 97, 100, 112, 124 and 136 re-verified against today's code and re-fingerprinted (`v4:sha256:`), all `passed` from a clean checkout.
- A Postgres 16 → 18 assessment across all six places ends in NO-GO; nothing upgraded, with a revisit trigger dated 2028-03-01 at the latest.

---

## v6.2 Minors' Data & Identity History Scrub (Shipped: 2026-11-15)

**Phases completed:** 3 phases (134–136), 17 plans

**Goal:** Take the real player names (minors), the real team name and the project-specific GCP
identity values out of HEAD and out of every commit in history, publish the rewritten history with
one approved force-push, and record what GitHub still serves for old SHAs.

**Stats:** 103 commits before the close commits; milestone started 2026-11-04, shipped 2026-11-15.
849 files +18,320 / −3,881 overall, almost all of it `.planning/` (the Phase 134 replacement-only
scrub of 84 planning files plus the phase records); outside `.planning/`, 15 files +141 / −57
(CLAUDE.md, the three scrubbed frontend tests, script suites, the two CI workflows and the frontend
Dockerfile). No Flyway migration, so **V19** is still next. Git range: tag `v6.1` → tag `v6.2`, both
on the rewritten history (pre-rewrite SHAs no longer resolve).

**Security posture:** trivy 0.76.1, DB 2026-11-15 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL (CVE-2023-54404 matched nothing on this DB; the nested dev-only zod 3.25.76 is still in the lockfile, so the entry stays)

**Requirements:** 11/11 satisfied: PRIV-01, PRIV-02 (Phase 134); PRIV-03, SEC-05, DOC-33
(Phase 135); DOC-34, OPS-24, OPS-25, OPS-26, OPS-27, OPS-28 (Phase 136). The first audit returned
`tech_debt`; option B closed every item on 2026-11-15 (Phase 134 code review with 13 of 15 findings
fixed in quick task 261114-wwi, 135/136 SECURITY.md at 18/18 and 24/24 closed, 135 VALIDATION
validated, 134/135/136 re-verified), and the re-audit returned **`passed`** (11/11 requirements,
3/3 phases, 7/7 integration, 3/3 flows).

**Closeout:** `override_closeout`, **only** from acknowledging 4 pending todos, all later-milestone
work and none a v6.2 deliverable (stale archived verification reports, making the repo public with
a license, a Postgres 18 upgrade exploration, the post-close `local/` scratch review). All three
phases read `passed` in `init.manager`. Known verification overrides: 4 newly acknowledged, 1
carried forward from a prior close (see STATE.md Deferred Items).

**Known gaps (non-blocking):** none against requirements. GitHub still serves 105 of 107 sampled
pre-rewrite commits by SHA; a Support purge was requested 2026-11-13 and is pending, and it is a
precondition for making the repo public. Named residuals: 134 IN-10/IN-11 (one-shot `local/`
tooling, rule 2(a)), 136 R1–R3 (rule 2(a)), and the owner/name in 32 tracked files, left for the
make-public work. Kept by design: `SQL_INSTANCE`, `WIF_POOL`, `WIF_PROVIDER` (135 D-01) and
`TEAM_ABBR` in lockfile integrity strings and binary blobs (AR-134-01).

**Key accomplishments:**

- A counts-only measurement engine and a pre-commit value gate in untracked `local/` count every name, team and GCP-identity needle across HEAD, every blob of every ref and every commit message, and never print a value.
- HEAD scrubbed with ordinary green commits: 3 frontend tests, 84 `.planning/` files and CLAUDE.md moved to the synthetic Riverbend FC set, with every test count equal to the pre-edit baseline (675 vitest, 201 Surefire, 119 Failsafe).
- History rewritten locally from a verified backup with filter-repo (196 expressions, a lockfile shield, 6 binary/fixture paths swapped for their HEAD blobs), and every tracked SHA citation repointed through the commit-map (DOC-33).
- `main` and all 43 tags force-pushed once, with approval, and Cloud Run CI/CD run 43317352331 built, scanned and deployed the rewritten `main` green; the manager confirmed the live `/roster`.
- Every operator-controlled old copy gone (backup, `.git/filter-repo/`, reflog, unreachable objects): all 26,771 local objects measure 0 in all 42 cells.
- CLAUDE.md records the rewrite ("Git history: rewritten in v6.2"), and two CI defects found on the way (PostgreSQL 16 client in `test-scripts`, libxslt in the frontend image) were fixed and pushed.

---

## v6.1 Security Posture & Dependency Upgrades (Shipped: 2026-11-01)

**Phases completed:** 5 phases (129–133), 20 plans, 27 tasks

**Goal:** Measure the security posture with trivy, upgrade the backend and frontend within their
majors until no fixable HIGH/CRITICAL finding is left untriaged, gate every deploy on a scan, and
pay down every carried-forward residual.

**Stats:** 183 commits before the close commits; milestone started 2026-10-24, shipped 2026-11-01.
125 files +111,008 / −2,168 overall, almost all of it `.planning/` (108 files, mostly the four
committed trivy JSON baselines); outside `.planning/`, 17 files +3,173 / −2,098, or 16 files
+537 / −91 without `frontend/package-lock.json`. No Flyway migration, so **V19** is still next. Git
range: tag `v6.0` → tag `v6.1`.

**Security posture:** trivy 0.76.1, DB 2026-11-01 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL

**Requirements:** 10/10 satisfied: SEC-01, SEC-04, DOC-32 (Phase 129); DEP-01, DEP-02
(Phase 130); DEP-03, DOC-31 (Phase 131); SEC-02, SEC-03 (Phase 132); DEBT-01 (Phase 133). The first
audit returned `tech_debt`; every item was fixed or re-verified on 2026-11-01 (IN-04 header gap,
131 SUMMARY requirement keys, four stale verifications refreshed) and the re-audit returned
**`passed`** (10/10 requirements, 5/5 phases, 5/5 integration, 2/2 flows).

**Closeout:** `verified_closeout`. All five phases read `passed` in `init.manager` and
`audit-open` found nothing open. Known verification overrides: 0 newly acknowledged, 2 carried
forward from prior closes (see STATE.md Deferred Items), still suppressed.

**Known gaps (non-blocking):** none against requirements. Named residuals: the four backstop edges
of the scan verdict rest on trivy flag semantics with no live sample (operator-accepted in
132-UAT); 133 IN-03, the gsd-core monitor todo, is untouched by decision D-10. SEED-001 stays
dormant: Phase 129 wrote a NO-GO on a history scrub, with seven preconditions to check before the
repo is ever made public.

**Key accomplishments:**

- A trivy baseline covers backend deps (125 findings), the frontend lockfile (163) and both runtime images, every finding triaged as fix, not-affected with a reason, or no-fix-upstream, under one DB snapshot.
- CLAUDE.md calibration rule 2 is split: the one-round limit bounds new guards and hardening only, and found defects (any review, verification, audit or UAT finding) are fixed by default; carrying one needs a written reason.
- Backend on Spring Boot 3.5.16 (from 3.4.3) with AWS SDK 2.57.3 (unused netty engine excluded), Cloud SQL connector 1.30.2, six BOM overrides and an Alpine brotli fix: findings 125 → 2, both spring-webmvc 7-only CRITICALs dispositioned not-affected; live on Cloud Run with an R2 photo re-upload confirmed.
- All 36 direct frontend dependencies at their latest within-major release: lockfile findings 158 → 2 (dev-only), image 1 → 0, gate green at 53 files / 673 tests, no visual regression at desktop or 390px; README now leads with Node.js 24 (20.19+ / 22.13+ also supported).
- `scripts/security-scan.sh` (sha256-pinned trivy, four targets, red on fixable HIGH/CRITICAL) is a `security-scan` job that `deploy` needs in both workflows, and the milestone Close procedure opens with a blocking step 0 posture scan, recorded per entry here.
- SEED-001 assessed (13 GCP identity values inventoried, NO-GO on a scrub), and all 8 carried-forward residuals were closed with re-checked reasons, including a `vi.resetAllMocks()` fix for a masked token-regenerate test.

---

> **Security posture line — required in every entry from v6.1 on.** Each milestone entry from v6.1 on carries exactly one `**Security posture:**` line: the line `bash scripts/security-scan.sh --posture` prints at the close (CLAUDE.md, Planning Directory Archive Policy, Close procedure step 0), added by hand once `/gsd-complete-milestone` has written the entry. It gives the trivy version, the vulnerability-DB date, the fixable HIGH/CRITICAL count (always 0, since a red scan blocks the close), the accepted not-affected entries in `.trivyignore.yaml`, and the unfixed HIGH/CRITICAL count, for example `**Security posture:** trivy 0.76.1, DB 2026-10-29 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 2 unfixed HIGH/CRITICAL`. A count of zero is written as 0, never left out. Entries before v6.1 predate this rule and carry no such line. gsd-core inserts each new entry directly under the `# Milestones` title, so this note can end up below the newest entry; it applies to every entry from v6.1 on, wherever it sits.

## v6.0 Roster Rework, Residuals & Railway Off (Shipped: 2026-10-23)

**Phases completed:** 6 phases (123–128), 20 plans, 51 tasks (counted from `<task>` blocks; the CLI tally of 43 undercounts)

**Goal:** Remove preferred positions end to end and drop their table, rebuild `/roster` around
actual positions, take Railway to $0 while keeping it restartable, and pay down the v5.9/v5.10
named residuals.

**Stats:** 210 commits before the close commits; milestone started 2026-10-17, shipped 2026-10-23.
190 files +19,082 / −666 overall; outside `.planning/`, 79 files in `backend/`, `frontend/`,
`docs/`, `scripts/`, `.github/`, README and CLAUDE.md +2,585 / −630. Flyway **V18** drops
`player_positions` (first migration to remove a table), so **V19** is next. Git range: tag `v5.10`
→ tag `v6.0`.

**Requirements:** 20/20 satisfied: POS-12, POS-13, POS-14 (Phase 123); ROST-19 to ROST-24
(Phase 124); OPS-21, OPS-22, OPS-23 (Phase 125); IMPT-21, TEST-27, CARD-27, MATCH-16, TEST-28,
DOC-29, DOC-30 (Phase 126); ROST-25 (Phase 127). OPS-22 was amended at Phase 125 discuss (dashboard
delete plus one `gh secret delete`, no script). Phase 128 was inserted from the first audit
(`tech_debt`) to clear review residuals and three stale verifications. The re-audit returned
**`passed`** (20/20 requirements, 6/6 phases, 5/5 integration, 5/5 flows, Nyquist compliant).

**Closeout:** `override_closeout`, caused **only** by the one acknowledgement below. All six phases
read `passed` in `init.manager`. Known verification overrides: 1 newly acknowledged, 2 carried
forward from a prior close (see STATE.md Deferred Items).

**Known gaps (non-blocking):** none against requirements. One dated operator check is still open:
confirm on or after 2026-10-28 that Railway billing shows no plan
(`todos/pending/2026-10-28-confirm-railway-billing-shows-no-plan.md`, Phase 125 named residual).
V18 dropped the table in the same deploy that stopped reading it, so the old revision raced the
drop for a moment. That was harmless for one manager, and the lesson ("ship a removal as two
deploys") is in CLAUDE.md § Database.

**Key accomplishments:**

- Preferred positions are gone end to end: the player form saves name and jersey only, `/roster`, the Stats tab and the player API drop them, prod's data was exported to an untracked local CSV, and Flyway V18 dropped `player_positions` in prod through a single Cloud Run deploy.
- `/roster` rebuilt around actual positions: group-coloured `PositionBadge`s, labeled outline action pills under a centred header, sortable "Last appeared" and "Joined" columns (null-last, jersey tiebreak), a mobile `Last: date · season` line, and a deactivated name that is plain text out of the tab order.
- Actual Positions on `/roster` now come from each player's own last season played (`lastSeasonPositionMinutes` on `GET /api/players`, one aggregate query), replacing the all-time breakdown request.
- Railway is off and costs nothing once the cancelled plan stops billing on 2026-10-28: `docs/RAILWAY-TEARDOWN.md`, the project, the `RAILWAY_TOKEN` secret and the DNS records are deleted, every doc and `ci-railway.yml` describes Railway as paused, and Cloud Run is the only live deploy.
- v5.9/v5.10 residuals closed: squad size locked once a tournament has matches (409 plus a disabled Edit field), attach-mode 7v7 refusal wording, NULL-as-7 test row, card tier tie-break on raw minutes, failed-Regenerate test, and position-mapping doc fixes.
- The v6.0 review residuals were cleared in Phase 128: list caches now refresh after match, squad, stats, import and season writes; the roster comparator is consistent; IT seeds use database-assigned ids; and every stale verification report was refreshed to `passed`.

---

## v5.10 Import Guard, Card Badges & Position Map (Shipped: 2026-10-16)

**Phases completed:** 3 phases (120–122), 3 plans, 11 tasks (counted from `<task>` blocks; the CLI tally of 3 undercounts)

**Goal:** Stop a 9v9 SubTime file being imported into a tournament of another format, keep the
trading card's position badges on one row, and write down how SubTime position labels translate
into stored app positions.

**Stats:** 71 commits before the close commits; milestone started 2026-10-14, shipped 2026-10-16.
50 files +5,662 / −62 overall; outside `.planning/`, 8 files in `backend/`, `frontend/`, `docs/`
and README +605 / −34. No schema change, so V18 is still next. Git range: tag `v5.9` → tag `v5.10`.

**Requirements:** 6/6 satisfied: IMPT-19, IMPT-20 (Phase 120); CARD-25, CARD-26 (Phase 121);
DOC-27, DOC-28 (Phase 122). The milestone audit returned **`tech_debt`** with 0 blockers (6/6
requirements, 3/3 phases, 5/5 integration, 4/4 flows). The Phase 121 items from its first pass were
resolved the same day: IN-01 docstring fixed (`ae86828a`), WR-01 closed by 121-UAT test 3, IN-03
skipped by the operator, and the stale verification header corrected and re-fingerprinted.

**Closeout:** `verified_closeout`. `audit-open` was clear and all three phases read `passed`.
Known verification overrides: 0 newly acknowledged, 2 carried forward from a prior close (see
STATE.md Deferred Items).

**Known gaps (non-blocking):** none against requirements. Deferred or record-only: 121 IN-02
(pre-existing tier ranking by rounded pct, frozen by D-03/CARD-26); 120 IN-01/IN-02 (operator
decisions D-120-06, D-120-04); `120-01-SUMMARY.md` uses `requirements-addressed`, so
`summary-extract` reads empty for it; an optional wording tweak to the mapping doc's two 11v11
sentences.

**Key accomplishments:**

- A 9v9 SubTime CSV (non-zero LF or RF minutes) confirmed into a 7v7 tournament is refused with a 400 before any write, in create and attach mode, naming the tournament's format; a real 7v7 export (GK, LB, RB, LM, CM, RM, ST) still imports with the unchanged 7v7 translation, pinned by a unit test. 11v11 is deliberately unguarded (D-120-03).
- PlayerTradingCard now shows at most 6 position badges (most raw minutes, GK→ST display order, pitch-order tie-break, no "+N", pct as share of all minutes), via a new pure `selectCardBadges` helper; six 3-letter badges fit on one row in a real browser with the original spacing, and tiers are computed after the cap.
- `docs/POSITION-MAPPING.md` gives a manager-facing table each for 7v7, 9v9 1-2-1-2-2-1 and 9v9 1-3-2-3 (25 mapped and 3 refused rows, each proven against `translate()`), explains the LM+RM merge, pass-through with the CF→ST exception, the formation default and the three refusals verbatim, notes 11v11 as pending a real export, and is linked from the README.

---

## v5.9 Position Roles, Formation Import & gsd-core 1.16 (Shipped: 2026-10-09)

**Phases completed:** 4 phases (116–119), 19 plans, 69 tasks (counted from `<task>` blocks; the CLI tally of 25 undercounts)

**Goal:** Make recorded positions match the roles the team plays in 7v7 and 9v9, let a 9v9 import
say which formation was played, move the toolchain to gsd-core 1.16.0 with every CLAUDE.md claim
about it re-checked, and close four residuals carried since v5.6.

**Stats:** 166 commits before the close commits, over 5 days (2026-10-05 → 2026-10-09). 127 files
+20,644 / −348 overall; outside `.planning/`, 33 files in `backend/`, `frontend/` and `scripts/`
+2,520 / −114. Two Flyway migrations (V16 position rewrite, V17 `matches.formation`), so V18 is
next. Git range: tag `v5.8` → tag `v5.9`.

**Requirements:** 14/14 satisfied: POS-09..11, IMPT-15, IMPT-16 (Phase 116); IMPT-17, IMPT-18
(Phase 117); TOOL-03, TOOL-04, DOC-25 (Phase 118); OPS-20, DOC-26, ROST-17, ROST-18 (Phase 119). The
milestone audit first returned **`tech_debt`**. The operator chose cleanup option A the same day:
116 WR-01 fixed (the import step now names the tournament's format, `884a672a`), IN-01..03 fixed
(`614a0f6b`), IN-04 skipped as designed fail-loud, and 116/117/118 **re-verified, not
re-fingerprinted** (`69299759`; 116 had gone stale on Phase 117's real source changes). The audit
was re-issued as **`passed`**: 14/14 requirements, 4/4 phases, 5/5 integration, 2/2 flows.

**Closeout:** `verified_closeout`. `audit-open` was clear and all four phases read `passed`.
Known verification overrides: 0 newly acknowledged, 2 carried forward from a prior close (see
STATE.md Deferred Items). Before the scan could run, two archived reports (Phases 61 and 75) had
their `status: verified` normalized to `passed`, because 1.16.0's `audit-open` rejects any value
outside `passed | gaps_found | human_needed` (`57886748`).

**Known gaps (non-blocking):** none against requirements. Accepted info-level residuals: a 60s
`matches.all` cache window after a 9→7→9 edit (a mismatch is still refused loudly by D-117-14);
`matches.formation` stays non-NULL in the column after 9→7 with no re-import (hidden at the API);
no committed test covers a same-session failed Regenerate (a verifier scratch proved it); IMPT-15's
wording does not mention the 1-3-2-3 carve-out; SUMMARY requirement keys vary between plans.

**Key accomplishments:**

- Stored match history and imports use the team's real roles. V16 rewrites LB/RB to LCB/RCB in 7v7 and 9v9 and CM to CDM in 9v9 only, proven through real Flyway on real Postgres. SubTime labels are translated once at confirm by the tournament's squad size, with a 400 when two labels would collapse into one code. LW and RW now read as red forwards in LW, ST, RW order.
- 9v9 imports are formation-aware. V17 adds a nullable, CHECK-constrained `matches.formation`, backfilled to `1-2-1-2-2-1`. A Formation picker shows only for 9v9 imports, and minutes land under the chosen formation's roles (1-3-2-3 keeps LB/RB and LW/RW and merges one LM+RM pair into CM). A CSV whose columns contradict the formation is refused with a 400 before any write (D-117-14).
- gsd-core 1.16.0 installed, with every CLAUDE.md and memory claim about it re-verified, updated or retired, the standing probes re-run, and `gates.confirm_transition: false` set so the transition prompt no longer stalls a close.
- A fresh GCP project bootstraps end to end. The first throwaway run failed at the Workload Identity pool create (PERMISSION_DENIED, IAM propagation lag). `bootstrap-gcp.sh` now waits, bounded, for WIF permissions, and a second throwaway project showed Cloud SQL backups enabled before it was deleted (OPS-20).
- A reopened Get Link dialog can no longer mint a second token: create holds "Generating..." through the MutationCache, and Regenerate holds the disabled confirm step through a per-player `isRegenerating` gate. The roster avatar gains a layout-neutral 44px tap target, and README's CI wording now matches what `test-frontend` runs.

---

## v5.8 Backups & Test Types (Shipped: 2026-10-04)

**Phases completed:** 2 phases (114–115), 3 plans, 6 tasks

**Goal:** Make a rebuilt GCP project come up with Cloud SQL backups on, get the frontend test files
type-checked, and prove CI's type-check on a real runner.

**Stats:** 47 commits before the close commits, over 2 days (2026-10-03 → 2026-10-04). Outside
`.planning/`: `scripts/bootstrap-gcp.sh` +4, `docs/CLOUD-RUN-SETUP.md` +35/−3, and 11 frontend files
+32/−16 (a new `tsconfig.test.json`, the rest test fixtures). No backend or schema change, so V16 is
still free. Git range: tag `v5.7` → tag `v5.8`.

**Requirements:** 5/5 satisfied: OPS-19, DOC-24 (Phase 114) and TEST-24..26 (Phase 115). The
milestone audit returned **`tech_debt`** with 0 blockers: 5/5 requirements, 2/2 phases, 5/5
integration, 2/2 flows, Nyquist compliant on both phases. Both pre-close items were resolved before
the close. Phase 115 went stale after quick task 261004-5ta (`8d08b31c`, a real source change) and
was **re-verified** (16/16). ADV-1, a CI proof that predated that change, was closed by Cloud Run
run 37257715183 at `79929403`.

**Closeout:** `verified_closeout`. `audit-open` was clear and both phases read `passed`.
Known verification overrides: 0 newly acknowledged, 2 carried forward from a prior close (see
STATE.md Deferred Items).

**Known gaps (non-blocking):** none against requirements. Named residuals from the audit: the live
fresh rebuild on a throwaway GCP project was never run (optional human item); backup atomicity with
instance creation is server-side and unverified; the no-same-basename test-pair rule is guarded by a
comment only, by design; IN-02's forward-compat `src/**/*.d.ts` glob was kept by operator decision.

**Key accomplishments:**

- `bootstrap-gcp.sh` now creates `futbold-db` with `--backup-start-time=10:00` (daily automated backups, default 7 retained), and `CLOUD-RUN-SETUP.md` documents the setting, a describe/list verify step, the same flag in the manual create fallback, and a patch row for an existing instance with backups off.
- New `frontend/tsconfig.test.json` (third `tsc -b` reference) type-checks all 46 frontend test files; the 17 latent errors it exposed in 7 files are fixed with intent-matching fixtures and double-casts, and the lint/test/build gate is green.
- One Cloud Run CI/CD `workflow_dispatch` on pushed main (`a5c3d33a`) ran `test-frontend` and its `Type-check` (`npx tsc -b`) step green on a real GitHub runner, over the tree that carries Plan 01's `tsconfig.test.json` (TEST-26). After quick task 261004-5ta removed a same-basename `.ts`/`.tsx` test pair, run 37257715183 at `79929403` re-proved it on the final tree.

---

## v5.7 Roster Photo Link & Docs Refresh (Shipped: 2026-10-02)

**Phases completed:** 2 phases (112–113), 4 plans, 5 tasks

**Goal:** Make a player's photo or initials on `/roster` open their player page the way the name
does, and bring README and CLAUDE.md back in line with the product through v5.6, with screenshots
retaken on the synthetic dataset.

**Stats:** 53 commits before the close commits, over 3 days (2026-09-30 → 2026-10-02). Product code
is 4 frontend files: +173 / −8, most of it `PlayerTable` tests. Docs: README +58 lines, CLAUDE.md 2
lines, six screenshots (two new). Both CI workflows changed one line each (type-check). No backend or
schema change, so V16 is still free. Git range: tag `v5.6` → tag `v5.7`.

**Requirements:** 9/9 satisfied: ROST-13..16 (Phase 112) and DOC-19..23 (Phase 113). The milestone
audit returned **`tech_debt`** with 0 blockers: 9/9 requirements, 2/2 phases, 5/5 integration, 4/4
flows, Nyquist compliant on both phases. The debt was 5 README review warnings plus info notes. Quick
task 261002-0rt paid all of it down before the close. WR-01's real defect was that CI's type-check
checked zero files; it is now `npx tsc -b` in both workflows (`a1f4f8be`). The README/CLAUDE.md
fixes landed in `276bb6c0`.

**Closeout:** `override_closeout`. It comes **only** from one acknowledged pending todo,
`2026-10-02-frontend-test-files-never-type-checked.md` (`resolves_phase: null`; filed after the
audit as a next-milestone candidate). Verification freshness: 113 had gone `stale` because the quick
task edited README.md/CLAUDE.md after verification. It was **re-verified, not just re-fingerprinted**
(still 5/5, no regressions, `766adf0f`), so 112 and 113 both read `passed`. The same commit fixed a
red `doc-links.test.sh` at `12a779f3` (that todo cited a not-yet-existing file as a path).
Known verification overrides: 1 newly acknowledged, 2 carried forward from a prior close (see
STATE.md Deferred Items).

**Known gaps (non-blocking):** none against requirements. Named residuals from the audit:
the `tsc -b` workflow change is unproven on a real runner until the next push; "V16 is next" in
CLAUDE.md goes stale with the next migration; test files are not type-checked (the acknowledged
todo); README's frontend command also runs `vite build`, which CI runs only in the deploy image.
Phase 112, by design: 36px phone avatar hit area, deactivated name link still focusable.

**Key accomplishments:**

- A player's photo or initials on `/roster` now opens `/players/{id}` in both the desktop table and the phone card stack. `PlayerAvatarLink` is aria-hidden and tab-skipped, so there is still one tab stop per player. Deactivated players get no link. Six red-checked tests cover it.
- All six README screenshots were retaken on the synthetic Riverbend FC dataset, adding Match Timeline and Pitch View. Each one was name-checked against the seed allowlist, and `futbold_demo` was dropped afterwards.
- README updates: the intro names Stats / Card / Pitch, there are ten Features bullets, Node.js 20.19+/22.13+, a gsd-core link, both runbook links and a new Testing section. CLAUDE.md now gives the public route as `/players/:id?token=` and says V16 is the next migration.
- CI's frontend type-check now actually checks the app (`tsc -b`, 102 files instead of 0), proven by a red-check.

---

## v5.6 Player Page Responsive Polish (Shipped: 2026-09-30)

**Phases completed:** 2 phases (110–111), 5 plans, 11 tasks

**Goal:** Close the player page's two layout rough edges: the Tournament filter dropdown cropped
below 360px, and Pitch bubbles that did not scale with the pitch at wide viewports. Also give the
Player link dialog's Copy button visible success/failure feedback.

**Stats:** 86 commits before the close commits, over 4 days (2026-09-27 → 2026-09-30). Product code
is 8 frontend files: +920 / −99, most of it `GetLinkDialog` tests. No backend or schema change, so
V16 is still free. Git range: tag `v5.5` → tag `v5.6`.

**Requirements:** 4/4 satisfied: VIEW-16, VIEW-17, VIEW-18 and SHARE-03 (VIEW-18 was added at
Phase 110 UAT, when the operator reversed "/stats unchanged"). The first milestone audit returned
**`tech_debt`**: Phase 111 was missing its VALIDATION, SECURITY and UI-REVIEW files, and 7 review
notes were open. All of it was closed before the close: review IN-02/04/05/06/08 fixed in
`f0ab294f`, Nyquist tests C12–C16 added in `a272e582`, and the three files written. The re-audit
returned **`passed`**: 4/4 requirements, 2/2 phases, 5/5 integration, 4/4 flows, Nyquist compliant
on both phases.

**Closeout:** `verified_closeout`. The pre-close audit found one open item: the G-111-4 debug
session, still at `diagnosed` after its fix shipped. It was resolved and moved to
`.planning/debug/resolved/` (`e68bcb0c`) rather than acknowledged. **2 previously acknowledged items
are carried forward** (one todo, one seed, from earlier closes). Verification freshness was clean:
110 and 111 both read `passed`.

**Known gaps (non-blocking):** none. Named residuals in Phase 111, deliberately not filed as todos:
IN-07 (a second Generate can fire after close/reopen mid-request; transient error only), IN-03
(screen readers also announce the revert to "Copy", a UI-SPEC choice), the combined step-4 360px
measurement, and C8's mock-queue order dependence.

**Key accomplishments:**

- The `/players/{id}` Tournament filter moves onto its own row below `md`, the way `/matches` does, and was proven crop-free at 320/360/390px in a real browser without touching the shared `MultiSelectDropdown`.
- The position pitch card now has one card-relative (cqw) sizing at every width, on both the player page and `/stats`. The viewport gate, sizing prop and desktop px formula were deleted, not bypassed (110-03, after the operator reversed "/stats unchanged" at UAT).
- The Copy button in the Player link / QR dialog shows a checkmark and "Copied" for 2 seconds, or an inline "Couldn't copy" alert with the link selected for a manual copy. No toast library was added.
- The dialog fits at 360px in both label states, including for a long unbroken player name. Proven by real-browser measurement against the dialog's content box, and pinned by 25 red-checked unit tests.

---

## v5.5 Player View Polish & Pitch (Shipped: 2026-09-27)

**Phases completed:** 2 phases (108–109), 3 plans, 7 tasks

**Goal:** Give the token view a real player heading and a header that fits at phone widths, and add
a Pitch view (position minutes on the `/stats` pitch graphic) to every player page, with one shared
By Tournament / By Season / All Time filter across Stats, Card and Pitch.

**Stats:** 45 commits before the close commits, over 2 days (2026-09-26 → 2026-09-27). Product code
is 10 frontend files: +1,424 / −134. No backend or schema change, so V16 is still free. Git range:
tag `v5.4` → tag `v5.5`.

**Requirements:** 6/6 satisfied: VIEW-10 through VIEW-15 (VIEW-15 was added at Phase 109
discussion). The milestone audit returned **`tech_debt`**: 6/6 requirements, 2/2 phases, 7/7
integration, 4/4 flows, Nyquist compliant on both phases. Both 108 debt items were resolved before
close (re-verified 14/14; WR-01 fixed in `fa05a1de`).

**Closeout:** `override_closeout`. Known verification overrides: **1 newly acknowledged, 2 carried
forward** (see STATE.md Deferred Items). The override comes only from the pending todo
`2026-09-27-tournament-dropdown-cropped-below-360px.md`. It was found in 109 UAT, predates v5.5
(`resolves_phase: null`), and is not a 109 regression. Verification freshness was clean: 108 and 109
both read `passed`.

**Known gaps (non-blocking):** the `MultiSelectDropdown` popover is cropped on the right below 360px
(the todo above). It is shared with `/cards`, `/stats` and `/matches`.

**Key accomplishments:**

- Token-mode header now shows the player's name as an h1-weight heading with a muted `#N` beneath it, and the Tournaments/My Card nav control moved onto the player row so the team name gets the full header width and wraps instead of truncating.
- A page-level shared filter now drives a Stats/Card/Pitch toggle on every player page, with Pitch rendering the player's own position minutes on the extracted /stats pitch card at trading-card width.
- Stats now renders from the same filtered response Card and Pitch use — switching tournaments or seasons changes the totals and position bars everywhere, and one selection is proven to survive every view switch.

---

## v5.4 v5.3 Residuals & GSD Notes Refresh (Shipped: 2026-09-26)

**Phases completed:** 3 phases (105–107), 5 plans, 9 tasks

**Goal:** Pay down the v5.3 accessibility and maintainability residuals on the stats podium and the
match timeline, and re-check the stale gsd-core claims in CLAUDE.md against the installed 1.14.0
tree.

**Stats:** 68 commits before the close commits, over 3 days (2026-09-24 → 2026-09-26). The only
product code changed is 4 frontend files (`TopPerformersTable`, `MatchEventTimeline`, and their
tests): +307 / −61. No backend or schema change, so V16 is still free. Git range: tag `v5.3` → tag
`v5.4`.

**Requirements:** 7/7 satisfied: STAT-20, STAT-21, TEST-23, MATCH-13, MATCH-14, MATCH-15, DOC-18.
The milestone audit returned **`passed`**: 7/7 requirements, 3/3 phases, 4/4 integration surfaces,
2/2 flows. Nyquist is compliant on 105 and 106. 107 is docs-only and has no test surface.

**Closeout:** `verified_closeout`. Known verification overrides: **0 newly acknowledged, 2 carried
forward** from prior closes (see STATE.md Deferred Items). The pre-close audit found two pending
residual todos. The operator chose to resolve them rather than acknowledge them:

- `e1c4a147` fixed two misleading MatchEventTimeline comments.
- `512746cb` fixed four Phase 107 named residuals in CLAUDE.md.

These changes touched files covered by the 106 and 107 verifications, so both were re-verified
against the diff and re-fingerprinted. The frontend suite passed 528/528. The doc-links check
passed 6/0 in a clean worktree.

**Known gaps (non-blocking):** none tracked as todos. Phase 105's podium toggle knowingly fails
WCAG 2.5.3 label-in-name (operator decision D-04, pinned by a code comment). Revisit it only if a
voice-control user reports it.

**Key accomplishments:**

- Every podium "+N more"/"Show less" toggle now has an accessible name that includes its card and
  rank value, plus `aria-expanded`. The unused `PerformerRank.place` field is gone, and the
  name-sort test title no longer claims "case-insensitive". There is no visible change.
- MatchEventTimeline's empty and hidden-only messages now come from one `TimelineMessage`
  sub-component on a single render path. A polite `sr-only` live region announces "N substitutions
  hidden", and its DOM position stays the same across the toggle.
- The substitutions-only, toggle-off state was confirmed in a real browser at 1280px and 390px on a
  throwaway match. The throwaway was then removed, and a database snapshot proved it.
- All six stale gsd-core claims in CLAUDE.md were re-probed against the installed 1.14.0 source,
  and none of the "not re-checked" markers remain. The `status: planning` mechanism and the
  under-select warning were corrected, and one gap-closure round was run.

---

## v5.3 Stats Podium, Timeline Filter & Card Cleanup (Shipped: 2026-09-24)

**Phases completed:** 3 phases (102–104), 4 plans, 11 tasks

**Goal:** Make the stats and match views more informative, and pay down the trading-card filter
debt (CARD-F1) together with its known defects.

**Stats:** 65 commits before the close commits, over 3 days (2026-09-22 → 2026-09-24). 16 non-planning files changed,
+1,743 / −293. Git range `71dc16cb..HEAD` (tag `v5.2` → tag `v5.3`).

**Requirements:** 6/6 satisfied: STAT-18, STAT-19, CARD-23, CARD-24, MATCH-12, ROST-12. The milestone
audit returned **`tech_debt`**: 6/6 requirements, 3/3 phases, 6/6 integration, 3/3 flows, Nyquist
compliant on all three phases, no blockers.

**Closeout:** `override_closeout`. Known verification overrides: **6 newly acknowledged, 3 carried
forward** from prior closes (see STATE.md Deferred Items). The override comes **only** from the six
info-level audit residuals, which were filed as todos in `8d03f66c`. **Verification freshness was
clean**, the first close since v4.4 where that holds. Phases 102 and 103 read `stale` at the start
of the close. For each one, `git diff` against its verification commit was empty for every covered
file except `.planning/REQUIREMENTS.md`, which later plan closes edit. `14f84866` dropped that
file from all three reports' `covered_files`. It recomputed the digests with
`verification.fingerprint` and recorded a `covered_files_note:` in each report. After that, all
three read `passed`. **Prevention:** CLAUDE.md now has a "Verification fingerprints" rule telling
`gsd-verifier` never to list REQUIREMENTS.md/ROADMAP.md/STATE.md there. That fixes the root cause
behind the v5.1 and v5.2 staleness overrides.

**Known gaps (non-blocking):** six info-level residuals, all tracked as pending todos. Four are
accessibility/wording items: the podium "+N more" aria-label, `PerformerRank.place` being unused,
the "case-insensitive" test title, and a missing aria-live count on the substitutions toggle. One
is the hidden-only substitutions branch, which has only vitest coverage and no browser check. The
last is a maintainability note on `MatchEventTimeline`'s return paths.

**Key accomplishments:**

- ROST-12 closed by diagnosis, with no source change: six real-browser close-path readings of the `PlayerForm` dialog all show `data-state=closed` after commit and a full unmount ≥1.2s later. That is expected Radix Presence exit-animation behaviour, not a defect.

- `rankPlayers` pure helper drives a three-rank (1st/2nd/3rd) leaderboard on both Top Performers cards, with a per-rank "+N more"/"Show less" control that caps each rank at 3 names and resets on data change.
- One `useStatsFilterDefaults` hook (keyed one-shot refs, resetKey-based render-phase reset) replaces the three duplicated stats-filter seeding blocks and fixes a real cached-player-switch defect (WR-02/CARD-24), with `/stats` gaining the D-04 empty-tournament All Time fallback.
- A viewer-visible "Show substitutions" checkbox on `/matches/:id` that hides every SUBSTITUTION event (OUT-only included) via a single `isSubstitution` predicate, filtered before the existing timed/untimed partition, with state owned by `MatchEventsSection` and never persisted to the events cache.

---

## v5.2 Filter Defaults, Roster Ordering & Validation Backfill (Shipped: 2026-09-22)

**Phases completed:** 2 phases (100–101), 7 plans, 16 tasks

**Goal:** Fix two filter/ordering defaults that read wrong, and close the validation-traceability
ledger carried forward since v4.2.

**Stats:** 60 commits over 3 days (2026-09-20 → 2026-09-22), 9 non-planning files changed,
+866 / −58 in code; 44 files and +7,556 / −142 counting planning. Git range `1c510023..16b3e11c`.

**Requirements:** 5/5 satisfied — CARD-21, CARD-22, ROST-11, TEST-22, DOC-17. Milestone audit
returned **`gaps_found`** with three `blocker`-severity entries, **all three on Phase 100 and all
three closed in place before this close** — no closure phase, no new requirement. Re-scored after
closure: 5/5 requirements, 2/2 phases, 3/3 integration, 4/4 flows.

**Closeout:** `override_closeout`. Known verification overrides: **3 newly acknowledged, 2 carried
forward** from prior closes (see STATE.md Deferred Items). Phase 101 read `verification: stale` at
close. Diagnosed, not re-stamped, and the cause is exact: the **only** commit since its digest was
refreshed (`fab09a4b`) is `16b3e11c`, and the **only** file that commit touched is
`.planning/v5.2-MILESTONE-AUDIT.md` — which sits in Phase 101's own `covered_files`. Zero source
files, zero phase artifacts. Re-verification was considered and **declined on structure**, not
convenience: `covered_files` also lists `.planning/STATE.md`, `ROADMAP.md`, `REQUIREMENTS.md` and
`MILESTONES.md`, every one of which this close rewrites or deletes, so a fresh digest provably
could not survive the close — the same finding as the v5.1 close, reached independently. Phase 100
reads `verification: passed`.

**The audit's three blockers, and why they matter more than their disposition.** All three were
retroactive *coverage* gaps on Phase 100 — the phase that shipped the frontend code:

| Blocker | Closed by | Evidence |
|---|---|---|
| `P100-SECURITY-MISSING` — a 10-threat register (2 `high`) authored at plan time, never verified | `/gsd-secure-phase 100` | `100-SECURITY.md`, `threats_open: 0` (`0dca7da0`) |
| `P100-VALIDATION-MISSING` — `nyquist_validation` active, classification MISSING | `/gsd-validate-phase 100` | `100-VALIDATION.md`, `status: validated` (`40f90cd2`) |
| `P100-VERIFICATION-STALE-ON-SOURCE` — verified against a tree `cf2c6623` had already replaced | verifier re-run at HEAD | `100-VERIFICATION.md`, `status: passed`, 5/5 (`497fc92b`) |

**What made them invisible:** `.planning/STATE.md` explicitly listed "TWO OPEN ITEMS before
`/gsd-complete-milestone`" — and **both were about Phase 101**. Phase 100's identical pair was
tracked nowhere: not in STATE.md, not in ROADMAP.md, not in its own VERIFICATION.md. No phase-level
gate could see it; the milestone audit is the only layer that did. Phase 100 also closed with UAT
13/13 (`89bdd83e`) and a 6-pillar UI audit at 23/24 (`40a5b89a`).

**Known gaps (non-blocking):** `nyquist_compliant: false` on **both** phases' `VALIDATION.md`,
which classifies as PARTIAL per `audit-milestone` §5.5 — a reported distinction, not a gate.
**CARD-F1** (two duplicate three-way filter implementations plus three copy-pasted season-seeding
blocks) is deferred by design and confirmed **non-divergent** at HEAD — dormant debt, not an active
defect. **TEST-F1** (keep writing a `VALIDATION.md` per phase) is a habit, not a gate: TEST-22
cleared the backlog without installing enforcement. Three pending todos carry forward, all
`resolves_phase: null`; one of them, the `PlayerForm` dialog-mounted observation, was **filed at
this close** because it lived only inside `100-03-SUMMARY.md` and would otherwise have archived
untracked.

**Key accomplishments:**

- CardsPage's tab bar and the trading card's Select both now source their option order from one shared `STATS_FILTER_OPTIONS` module, default to By Tournament, preselect the active-flagged tournament via the existing `defaultTournamentSelection` helper, and fall back to All Time when their tournament list resolves empty — matching `/stats`'s unmodified reference implementation exactly.
- CARD-21/CARD-22 and ROADMAP criteria 1-2 now state the shipped By Tournament / By Season / All Time order and By Tournament default with a D-100-10 footnote, and the mandatory frontend gate (lint/test/build) is confirmed green — the plan's dev-server startup and all seven real-browser/dev-database human-check items are deliberately deferred to the orchestrator and human operator, per an explicit scope instruction for this run.
- Mechanical D-101-02 triage of all ten TEST-22 phases, measuring a flag count of 1 (Phase 83/TOOL-02) and confirming the inline D-101-03 route for plan 101-04.
- Deep-audited the one flagged requirement from plan 101-01's triage (Phase 83/TOOL-02), judged it a named RESIDUAL rather than a closeable gap, finalized the ten-phase ledger, and corrected the last live copy of the stale six-phase Nyquist-traceability set in MILESTONES.md.

---

## v5.1 Positions, Import Fixes & Mobile Polish (Shipped: 2026-09-19)

**Phases completed:** 4 phases (96–99), 11 plans, 25 tasks

**Goal:** Fit the position vocabulary and CSV import to the team's 9v9 reality, and clear a handful
of player- and manager-facing rough edges.

**Stats:** 115 commits over 4 days (2026-09-16 → 2026-09-19), 34 non-planning files changed,
+1,335 / −208. Git range `39e1ea9e..08c13d30`.

**Requirements:** 8/8 satisfied — POS-07, POS-08, IMPT-13, IMPT-14, CARD-20, STAT-17, ROST-10,
TEST-21. Milestone audit **tech_debt with 0 blockers** — 8/8 requirements satisfied, 4/4 phases
passed, 8/8 integration paths wired, 4/4 E2E flows.

**Closeout:** `override_closeout`. Known verification overrides: 0 newly acknowledged, 2 carried
forward from prior closes (see STATE.md Deferred Items). All four phases read
`verification: stale` at close. That was **diagnosed, not re-stamped**: every phase's
`covered_files` includes `.planning/REQUIREMENTS.md`, which every phase close edits, so closing any
phase invalidates every earlier phase's digest — and Phase 99's own close invalidated its own. All
four `VERIFICATION.md` files read `status: passed` on disk. Re-verification was considered and
**declined on evidence**: the archive step moves each phase's own PLAN/SUMMARY out from under its
digest and `git rm`s `REQUIREMENTS.md`, so freshness provably cannot survive the close. Checked
against v5.0's archived phases — all four were re-verified at their own close, and today every one
of their non-`REQUIREMENTS` covered paths reads DEAD.

**Known gaps (non-blocking, from the milestone audit):** Phase 98 carries a stale inline comment;
Phase 98 has no `98-UAT.md` (both of its human checks were discharged in-session and recorded in
`98-VERIFICATION.md` and STATE.md); and the verification-freshness state described above. The
broken-windows ledger is clear — open 0, waived 1, fixed 2.

**Key accomplishments:**

- 16-code position vocabulary (LCM/RCM advanced midfielders added, flanking CAM on the pitch, matrix, and picker) plus a two-entry `POSITION_CODE_TRANSLATION` map that turns SubTime CSV `LF`/`RF` rows into `LCM`/`RCM` at the preview-DTO build, TDD-proven with a new `CsvImportServiceTest`.
- Committed two anonymized SubTime CSV fixtures — a new 9v9 fixture proving the LF/RF-to-LCM/RCM translation end-to-end against real-shaped data, and a refresh of the aging `test-game.csv` onto the current-format 7v7 export — closing a real PII exposure (real children's first names in a committed fixture) and a zero-coverage gap on the SubTime format actually emitted today.
- Parser fork accepts a `Sub: X OUT` line with no incoming player as a null-playerIn substitution event, rendered in the match timeline as a downward-arrow "Player off" row, with both grammar boundaries (neither-marker, IN-only) pinned by tests.
- Deleted the client-side "player on required" rule from the substitution validator so it matches the backend's player-off-only contract, and gave the On: select a "None" placeholder so an empty incoming-player choice reads as deliberate.
- Both auth modes now resolve the trading card's By Tournament filter through the identical player-scoped `findByPlayerSquadMembership` query — a new session-gated `GET /api/players/{playerId}/view/tournaments` mirrors the existing token route with zero new service or repository code.
- Pitch dots on the Stats page now scale in `cqw` units below a 640px viewport (byte-unchanged above it), and the roster table's Actions header is right-aligned to sit exactly over its row buttons — both fixed via TDD with mechanism-only tests, both visual claims deferred to an end-of-phase real-browser check.
- Permuted the 16-code position vocabulary to the D-99-01 pitch order across both stacks and both drift guards in one mirrored edit, and recorded the D-96-07 supersession in writing.
- `columnRank()` now derives from `POSITIONS.indexOf()` instead of a hand-maintained `COLUMN_RANK` map, and Test E is rebuilt on the three D-99-07 flip pairs with an observed fail-first RED proof against the pre-phase order.
- `PlayerResponse.positions` is now a sorted `List<String>` (enum-ordinal order) instead of a `Set<String>` in HashSet iteration order, pinned by an IT assertion that discriminates sort-before-map from sort-after-map.
- All five order-sensitive surfaces confirmed canonical in Chrome against futbold_demo, with roster/player-view parity proven side by side on an 8-position player and the real dev database provably untouched

---

## v5.0 Player-Facing Views, Stats Defaults & Matches Rework (Shipped: 2026-09-14)

**Phases completed:** 4 phases, 16 plans, 41 tasks

**Requirements:** 9/9 satisfied. Milestone audit **passed** — 9/9 requirements, 4/4 phases, 9/9 integration seams, 4/4 E2E flows, 0 blockers.

**Closeout:** verified_closeout. Known verification overrides: 0 newly acknowledged, 3 carried forward from a prior close (see STATE.md Deferred Items).

**Key accomplishments:**

- A manager marks exactly one tournament active from a tournaments-list row action, enforced at-most-one by a Postgres partial unique index (V15), surfaced as an Active badge on desktop and mobile.
- `GET /api/stats/seasons` now reads `tournaments.season` via a new `TournamentRepository.findDistinctSeasons()`, replacing the stat-sourced query that silently hid any season whose tournament had zero imported stat rows — proven by staging exactly that gap against the live dev database before writing any code.
- The Stats page's "By Tournament" dropdown now opens on the manager-flagged active tournament via one exported pure `defaultTournamentSelection` helper, falling back unchanged to the newest-created tournament when nothing is flagged — pinned by 7 unit tests covering every STAT-15 edge.
- Deleted the DialogContent viewport-width override that made the dialog ~195px wide at 390px, added `min-w-0` to the surviving table wrapper, and replaced the six-column breakdown table with a one-card-per-match stack below `sm` — the two independent causes of the UX-14 overflow defect are both fixed; only the live-browser proof (D-16) remains, explicitly deferred to the orchestrator's browser-capable session.
- A token holder now sees a tournaments list scoped to matches they actually played in, reached from their own player view, with the global manager list, `/api/player/{token}/seasons`, and every write control left untouched.
- A token holder can now open a tournament's detail view — standings, matches and bracket — fully read-only at the same URL a manager uses, via four new unscoped GETs mirrored under the existing token prefix.
- A token user can no longer click through to match detail from any of the three surfaces they can reach — the tournament's desktop match table, its mobile card stack, and the cup bracket's per-match link — while a manager and the session VIEWER role keep exactly today's navigating behaviour, all proven by negative vitest assertions across three test files plus one whole-page cross-site render.
- Second `MultiSelectDropdown` (Tournament) added beside Season on `/matches`, options constrained to the season slice so a zero-row combination can never be built, impossible selections pruned from the URL on season change, and the shared dropdown trigger fixed to actually truncate.
- `isFilteredEmpty` empty-state branch ships and is fully tested (30 tests in MatchesPage.test.tsx, all green), but the D-03 live-browser proof of UX-15 is deferred — this executor has no Chrome tooling, so the staged `futbold_demo` (6 tournaments, 4 seasons, 13 matches) and both dev servers are left running for a follow-up session instead of being torn down.
- Added a required `fieldLabel` prop to the shared `MultiSelectDropdown` that composes an sr-only field-identity span with the visible value, replacing the `aria-labelledby` override that silently dropped the selected value from every filter trigger's accessible name across all four surfaces (`/matches`, `/stats`, `/cards`, `PlayerTradingCard`).
- Harvested a partial, honestly-recorded live-browser observation of G-94-4's accessible-name truth into 94-UAT.md, and filed the two code-review residuals (IN-01, IN-03) this gap-closure round deliberately did not absorb — no source changed.

---

## v4.4 Stats Product Pass & Guard Right-Sizing (Shipped: 2026-09-07)

**Phases completed:** 4 phases (88–91), 15 plans, 40 tasks

**Goal:** Give the Stats page a real product treatment — starting with rethinking how position
minutes are shown — and right-size the guard suite so a `brew upgrade` cannot take down both
deploys.

**Stats:** 137 commits over 7 days (2026-09-01 → 2026-09-07), 123 files changed,
+21,556 / −1,960. Git range `d241204..daec855`.

**Requirements:** 12/12 satisfied — TEST-15..19, STAT-11..14, DOC-14..16. Milestone audit
**passed**: 12/12 requirements cross-referenced across three sources, 4/4 phases verified with
`behavior_unverified: 0` and `overrides_applied: 0`, integration clean, no broken flows, 0 orphans.

**Closeout:** `verified_closeout`. Known verification overrides: 0 newly acknowledged, 3 carried
forward from a prior close (see STATE.md Deferred Items).

**Nyquist:** 4/4 phases carry a `VALIDATION.md` — the first milestone where that is true. Three
(88, 89, 90) record `nyquist_compliant: false` **deliberately and decision-backed**, as a
consequence of the calibration rules that bound guard growth and were Phase 89's entire subject;
reporting them as coverage failures would invert the milestone's intent. Phase 90's was
reconstructed from artifacts (7 PLAN/SUMMARY pairs + VERIFICATION.md) after the fact rather than
written during the phase. Phase 91's was added post-audit (`2359ec6`, `daec855`), closing the one
real gap the audit found.

**Key accomplishments:**

- `require_parser()` now accepts any mikefarah `yq` that answers three pinned capability probes correctly instead of hard-pinning `version v4.`, proven green under a real mktemp-shimmed v5.0.0 banner and still fail-closed on absence and on a wrong-flavour tool.
- Every live doc claim that 88-01's capability-probe widening falsified — two CLAUDE.md sections, five README.md mentions, both CI workflow comments (matched pair), a STATE.md carried-forward gap, and a pending todo's sequencing section — now describes the parser by capability instead of a pinned `yq` v4 major, with all three affected guard suites still green.
- AggregateStatsTable rewritten to render through BrandTable (maroon header, SortableHeader) at md+ with a `data-testid="stats-cards"` mobile card stack below md, closing the phase's tracer slice.
- TopPerformersTable rewritten from an unstyled three-column `<table>` into a row of stat cards (44px `tabular-nums` figure per category) with tied players stacked as individual avatar rows and a rendered empty state.
- PositionBreakdownTable now renders a heat matrix (restyled onto app-light chrome) or a per-player pitch diagram, switched by a segmented control, with a second `%`/`% + min` value toggle — both views on the same unchanged per-row colour scale.
- Reseeded `futbold_demo` and proved a demo-datasource backend + frontend running (STAT-14 setup); restated ROADMAP criterion 4 and REQUIREMENTS.md STAT-13 to the property Phases 90-01/02/03 actually built (STAT-13 documentation half, D-08) — live phone-width screenshot capture is deferred to phase-end UAT because this executor's context has no browser-automation tool access.
- Retired the LWB/RWB wing-back position codes and replaced them with LW/RW winger codes across every layer — Flyway migration, backend enum, both drift guards, frontend type union, badge grouping, and pitch coordinates — while also closing review finding CR-01 in the demo seed.
- Closed the three remaining UAT findings on the Actual Positions section: the matrix header now renders in a fixed defense-to-offense order (D-13) instead of reshuffling by minutes, pitch-view dots are coloured by position group through the roster's own map (G-90-3b), and the `% + min` minutes line inherits the percentage figure's colour instead of a muted tone (G-90-3c).
- Static pitch bubble colour (D-15), closing UAT test 6 / gap G-90-3e.
- New `## Planning Directory Archive Policy` section in CLAUDE.md (closed classification table + numbered close procedure) plus two proven-load-bearing `ALLOW_ABSENT` entries and the tracked `.planning/milestones/quick/` archive destination — all landed in one green commit, no directory moved.
- Archived 5 completed quick-task files to `.planning/milestones/quick/`, deleted the stale `.planning/research/` copy and the 21-file `.planning/ui-reviews/` directory (human-approved), and repointed STATE.md's three Quick Tasks links — all landing in one commit with `doc-links.test.sh` green (6 passed, 0 failed) against the real clean-checkout state.

### Known Gaps

None blocking. Recorded debt, carried into scoping:

- **`failsafe-binding.test.sh` remains the one plainly disproportionate suite.** TEST-18 replaced
  the global line ceiling with per-suite proportionality rather than shrinking the file — the
  correct order, but not paydown. Roughly half the suite is a test *of* the guard (mutation
  appliers, fixture helpers, corpus drivers) rather than the verdict logic deciding pass/fail.
  Recorded paydown direction: the corpus machinery, never the verdict functions.
- **All four phases' `REVIEW.md` frontmatter reads `status: issues_found` with non-zero counts**
  though every finding was fixed and committed (each traced to its fix commit in the audit).
  `--fix` does not reconcile the review file it acted on, so an auditor reading frontmatter alone
  would conclude the milestone shipped with one critical and five warnings open. A gsd-core
  behaviour, not a repo defect.
- **Nyquist traceability:** phases 79, 81, 82, 83, 84, 85, 87, 92, 94 and 95 had real automated
  coverage but no `VALIDATION.md` (86 is a deliberate partial). **v5.2 Phase 101 (TEST-22) closed
  this as the retroactive audit**, not deferred it — measurement-first: a ten-phase mechanical
  triage found exactly one flagged requirement (Phase 83/TOOL-02), the deep pass on it recorded
  a named residual rather than a closed gap (see `101-VALIDATION-LEDGER.md`'s Triage Result and
  Deep-Pass Outcome sections), and the other nine phases were already clean with fresh passing
  test evidence recorded in the same ledger.
- **Documentation drift from Phase 87's CR-01** — the archived `87-01-PLAN.md` still describes the
  superseded pre-CR-01 badge mechanism. Recorded rather than silently rewritten; a shipped plan is
  a historical record.
- **gsd-core defect 2** (`milestone_name` read path) — reconfirmed on 1.12.0, standing monitor
  only per the 2026-08-22 operator decision. The 1.12.0 stale-hooks false positive is locally
  patched with a one-liner that does not survive an upgrade.

### Process Outcomes

- **Phase 90 needed 4 gap-closure plans on top of its 4 planned ones**, every gap found by
  phone-width UAT in a real browser and none reachable from jsdom — including a WCAG contrast
  failure (3.90:1 against a 4.5:1 bar) on the *largest* dots, a player's primary position. Two
  wrong measurements preceded the right one; both are recorded in `90-08-SUMMARY.md` so the method
  is not repeated.
- **Phase 91's own subject bit it.** The phase writing the archive policy shipped a
  `doc-links.test.sh` citation reading 6/0 in the working tree and 5/1 in a clean checkout — past
  an executor verify *and* a code review — because `git rm` leaves the emptied directory on local
  disk. That suite gates `deploy` in both workflows. The close procedure now mandates a throwaway
  `git worktree add --detach` run, and this close followed it.
- **This close archived `.planning/sketches/` for the first time**, exercising the classification
  table Phase 91 wrote. Sketches 001–009 went to `.planning/milestones/v4.4-sketches/`; the version
  prefix records *when* the directory was archived, not which milestone each sketch belongs to
  (001–005 are v4.0-era card work). `MANIFEST.md` is the provenance of record.
- **Two v4.3 ⚠️ Revisit decisions closed inside v4.4** — the bypass corpus's `offenders >= 1`
  driver and its 48-vs-26 over-enumeration. Phase 88's residuals (R-88-01, the line-ceiling
  exceedance) were handed forward and closed in Phase 89. Nothing from that chain carries into v4.5.

---

## v4.3 Test Gate Integrity & Debt Paydown (Shipped: 2026-08-31)

**Phases completed:** 4 phases (84–87), 28 plans, 77 tasks

**Timeline:** 2026-08-22 → 2026-08-31 (9 days, 208 commits, 143 files changed, +31,825 / −439;
35 non-planning files, +4,347 / −210)

**Delivered:** Made the deploy gates actually gate what they claim, and cleared the accumulated
todo backlog. Over half the scope was one defect shape — *gates that do not gate* — which v4.2
kept finding one instance at a time. The seven `*IT.java` Testcontainers classes had **not run in
CI since 2026-08-17**; Failsafe is now bound with `failIfNoTests=true`, so all seven execute under
`mvn --batch-mode verify`, gate both deploy workflows, and a zero-IT run fails loudly. Every
`*.test.sh` on disk is invoked by both workflows, executable, and self-checks its **runtime**
assertion count. The guard pinning all of this **parses** `backend/pom.xml` and the workflow files
with `yq` rather than matching their text (D-08), backed by a 48-id bypass corpus run through the
same shipped verdict functions the live check calls. The two deploy paths can no longer drift on
backend origin or Cloud Run min-instances, the importers reject libpq connection-overriding query
parameters before opening a connection, and three carried frontend defects are closed. No new
product surface, by design.

**Closeout:** override_closeout. Audit `passed` — 12/12 mapped requirements satisfied (plus 2
satisfied before milestone start), cross-phase integration 6/6 wired, 3/3 E2E flows complete, zero
blockers, zero orphans. Integration was verified by **running** the suites rather than reading the
planning docs: all 12 `*.test.sh` green, frontend `lint` clean, `build` green at 2,375 modules,
`vitest --no-file-parallelism` 36 files / 329 tests.

**Known verification overrides:** 3 newly acknowledged, 2 carried forward from a prior close
(see STATE.md "Deferred Items — Acknowledged at Milestone Close"). All 3 are backlog rather than
milestone gaps: two pending todos both explicitly scoped `do_at: v4.4` (the `scripts/__tests__`
line-cap rework, and archiving all finished artifacts under `milestones/`), plus dormant SEED-002
(global `/matches` view rework).

**Nyquist coverage:** 0 compliant, 1 partial (86 — four behaviors deliberately manual-only per
CLAUDE.md calibration rules 2 and 5; forcing compliance would mean building the mutation-testing
and line-count checkers this project has explicitly declined), 3 without a VALIDATION.md (84, 85,
87 — all have real automated coverage, only the traceability doc is absent).

### Known Gaps

Named residuals, open by design under calibration rule 2 (one gap-closure round per phase, then
record and close):

- **NR-87-01 — CLOSED 2026-08-31, operator-approved.** `ImportHistoryTable.test.tsx` was 70 lines
  guarding a 54-line component at v4.3 close, breaching `87-02-PLAN.md`'s `smaller than the
  component it guards` must_have; closed the same day by merging two class-constant cases with no
  assertion dropped (`87-SECURITY.md`). Reconciled in Phase 89 (TEST-19): re-derived at 53 lines.
- **Documentation drift from Phase 87's CR-01** — `87-01-PLAN.md`'s must_haves and prose, and the
  archived ROADMAP's Wave-1 plan line, still describe the superseded pre-CR-01 badge mechanism
  (`max-w-` + `text-ellipsis` directly on the Badge, truncating element asserted to *be* the
  badge). The shipped code and test use the opposite polarity, so a reader of the plan alone would
  reconstruct the broken mechanism. Recorded rather than silently rewritten.
- **Phase 84's seven residuals**, all independently confirmed fail-closed or out-of-repo-reach:
  `container.env` and image-baked `ENV`; a third-party Action writing `$GITHUB_ENV` from inside
  itself; a local `mvn verify` with a test-skipping flag; the parent-POM `pluginManagement`
  inheritance no repo guard can see; WR-07 (a shadow second `<execution>` reds for the wrong
  reason); the `[self] D-08` assertion being weaker than advertised (the corpus is the guarantee,
  not that check); and **`yq` v5 breaking the suite everywhere** via `require_parser()`'s hard v4
  pin — the one accident-class item in the set, and the cheapest thing carried into v4.4.
- **No rule in the guard suite has ever executed on a cold CI runner.** The +78s D-01/D-02
  measurement (30s → 108s for `test-backend`) is from commit `272d458`, which predates every
  hardening round. It evidences the binding runs all seven ITs and the build's wall-clock — nothing
  more.
- **R-86-01-b / R-86-01-c** — percent-encoded key coverage is one asserted entry (`%68ost=`), not
  a sub-matrix; the abort message carries no terminal escape bytes by construction (it interpolates
  only the matched canonical keyword) but this is unasserted by choice.
- **`scripts/__tests__/` sat at a 6,027-line hard ceiling at v4.3 close**, of which
  `failsafe-binding.test.sh` alone was 2,266 against a 4,451-line backend. That global ceiling was
  superseded by Phase 89's per-suite proportionality rule (D-89-11) — see CLAUDE.md calibration
  rule 3, which names `failsafe-binding.test.sh` directly rather than comparing it to any shared
  budget.

### Process Outcomes

Two things this milestone paid for that outlast its requirements:

- **CLAUDE.md's test/guard calibration rules.** Phase 84 needed 17 plans and four adversarial
  rounds, and every bypass closed after round 2 required *deliberately editing `backend/pom.xml` or
  a workflow file to defeat your own deploy gate* — treating the repo owner as the attacker. The
  resulting five rules now OVERRIDE generic exhaustiveness on this repo: guard accidents and
  regressions, never owner sabotage; one gap-closure round per phase, then named residuals; a guard
  may not outgrow what it guards; threat registers scale to the app; don't build a checker for the
  checker.
- **The computed-`display` truncation rule, learned expensively.** Phase 87 shipped a **broken**
  UX-11 fix (CR-01): `truncate` is inert on shadcn's `<Badge>` because `badgeVariants` opens with
  `inline-flex`, making a bare text child an anonymous flex item that `text-overflow` never clips.
  The plan had *explicitly prohibited* the working inner-span fix, reasoning from the tag
  (`<span>`, not `<button>`) instead of the computed `display`. The durable form asserts the
  **negative** — the truncating element is *not* the flex container — because the original test
  asserted the positive and stayed green through the entire defect.

**Key accomplishments:**

- A real cold Railway CI/CD dispatch (run 32923081416) proved `test-backend` passes end-to-end with Failsafe bound — 108s wall clock, all seven ITs green — and CLAUDE.md, STATE.md, and the source todo are all rewritten to state that reality with the run id as evidence.
- All four reproduced silent-unbind bypasses in `failsafe-binding.test.sh` (CR-01 pluginManagement relocation, CR-02 maven skip-flag, IN-05 wrong-step `shell: bash`, WR-01 config-checksum divergence) are now individually proven RED-on-mutation and GREEN-on-revert — the suite grew from 33 to 42 assertions, with `permissions: contents: read` added to both `test-backend` jobs and three dangling todo citations repointed.
- Extracted the D-03 quarantine ledger into `ledger_offenders()`, proved all three offender verdicts plus the accept verdict against a synthetic mktemp-scoped fixture, and proved both directions of the guard's sensitivity by stubbing it to always-0 and always-1 — closing 84-VERIFICATION.md's only `behavior_unverified` item with an automated proof instead of a manual one.
- Made the D-06 backend-failure classifier's INFRASTRUCTURE verdict reachable on a real log (WR-02), stopped it misrouting a genuine assertion failure mentioning an HTTP 500 to "re-run" (WR-03), neutralised a workflow-command marker in evidence excerpts (IN-04), and closed three smaller defects (WR-04, IN-02, IN-03) — every fixture verdict assertion is now proven to discriminate between neighbouring verdicts, not just to pass.
- Replaced the pom plugin-membership and workflow verify-line decisions in `failsafe-binding.test.sh` with real structural parses via mikefarah `yq` v4, closing both bypasses reproduced in `84-VERIFICATION.md` by construction rather than by one more grep pattern.
- Migrated all remaining pom and workflow structural assertions in `failsafe-binding.test.sh` off text/regex matching onto the D-08 parser spine, collapsing 50 assertions into 19 (zero coverage lost — every old check survives as its own assertion or as an offender code inside one of three new aggregate parsed-document verdicts), and shipped a self-enforcing assertion that makes reintroducing text-matching a hard RED.
- Corrected the D-06 classifier's two signature families against real captured Testcontainers logs (CR-01, WR-05) and closed the D-03 ledger's fully-qualified-`@Disabled` blind spot (WR-04), both proven in both directions with real evidence, RED-on-mutation, and diff-clean reverts.
- In-process README-vs-live-count self-check landed in `_helpers.sh` and proven end-to-end on `identity-scrub.test.sh`, including adversarial RED-on-drift proof.
- Deleted the 98-line central `[D-14]` re-run loop from `ci-wiring.test.sh` (52 → 40 assertions, ~28.6s → ~1.8s), replaced it with one `verify_own_assertion_count` call site, and set the README figure from the observed run.
- All nine remaining DB-free bash test suites now call the same `verify_own_assertion_count` helper from `_helpers.sh`, across all three distinct tail shapes, with zero change to any reported assertion count.
- The twelfth and last CI-wiring suite now calls the shared self-check on its normal completion path, with both the Docker-down skip-path silence and the Docker-up green-path (57 == README) proven by real, observed runs — not reasoned from the source.
- Two live mutations (an unwired probe suite, a stripped exec bit) each drove `ci-wiring.test.sh` to exit 1 with the exact predicted `FAIL:` lines, then were fully reverted — replacing the inherited "already satisfied" claim in REQUIREMENTS.md with a real RED/GREEN observation.
- Rewrote ROADMAP.md's two invalidated Phase 85 criteria in-phase with their superseded wording's provenance on record, retired both folded todos on 85-05's adversarial evidence rather than an inherited claim, and proved the D-09 line-budget gates plus a full green 12-suite sweep with real, freshly-run commands.
- `_parse_db_url` now refuses host/hostaddr/port/dbname/service query parameters case-insensitively before either prod importer opens a connection, closing the gap where libpq honoured `?host=` at connect time even though derivation already displayed the right target.
- `scripts/deploy-cloudrun.sh` now runs the same `ci-verify-backend-origin.sh` fail-closed gate CI already ran, unconditionally in a new section 5b immediately before the frontend Docker build — proven by a stubbed-`gcloud` golden capture (41 assertions) that pins both the pass path and the fail-closed abort, with the local script's own missing-export bug fixed along the way.
- `ci-wiring.test.sh` gained a `[RUN-06]` grep/awk parity block (no yq) proving backend/frontend `--min-instances` can't silently drift between `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml`, landing `scripts/__tests__/` at exactly the 6,019-line ceiling — then ROADMAP criteria 2/3/4 and the three REQUIREMENTS.md descriptions were restated in place to match what Phase 86 actually shipped.
- Bounded the `/matches/{id}` tournament badge — shipped as an inner `<span class="truncate block min-w-0">` inside a capped Badge after CR-01 found the original `text-ellipsis`-on-the-Badge mechanism inert (`badgeVariants` is `inline-flex`), with the test asserting the truncating element is **not** the flex container — and added a navigation-type-keyed `ScrollToTop` component that resets scroll on PUSH/REPLACE while preserving it on POP.
- Both import tables now read as the roster treatment via BRAND_TABLE_HEADER_CLASS/BRAND_TABLE_ROW_CLASS applied in place (never a BrandTable swap), pinned by two thin styling tests, with ROADMAP criterion 3 and UX-13 restated to the property actually delivered.

---

## v4.2 Debt Paydown, Ops Hardening & UX Fixes (Shipped: 2026-08-22)

**Phases completed:** 6 phases, 18 plans, 49 tasks

**Timeline:** 2026-08-05 → 2026-08-22 (17 days, 166 commits, 145 files changed, +22,461 / −583)

**Closeout:** override_closeout. Audit `passed` — 14/14 requirements satisfied, cross-phase
integration 14/14 wired, 4/4 E2E flows complete, zero blockers.

**Known verification overrides:** 10 newly acknowledged, 0 carried forward from a prior close
(see STATE.md "Deferred Items — Acknowledged at Milestone Close"). All 10 are backlog rather than
milestone gaps: 9 pending todos plus one dormant seed (SEED-001, GCP identity history scrub).

**Nyquist coverage:** 1 compliant (78, reconciled at close), 1 partial (80, a deliberately
accepted manual-only residual), 4 without a VALIDATION.md (79, 81, 82 have real automated
coverage but no traceability doc; 83's was correctly skipped — research disabled).

**Pre-close artifact sweep:** 13 inherited open artifacts from milestones v0.1–v2.7 were
*resolved* rather than deferred — 7 UAT and 6 verification records, including live browser
verification of four items (CSV import, stats Min/Game columns, cup round dropdown, position
breakdown bars). They surfaced for the first time because gsd-core 1.11.0 widened `audit-open` to
scan archived phases.

**Key accomplishments:**

- A plain-global `CONFIRM_TARGET_DB_OK` sentinel set only on `confirm_target_db`'s success path, checked at the danger site in both importers before TRUNCATE, replacing regex-only anti-re-inlining enforcement with a runtime property no subshell-wrap shape can defeat — verified end-to-end (79→90 assertions) with teeth proofs against both synthetic and real-file regressions.
- One shared `_parse_db_url` bash-parameter-expansion decomposition (zero `sed` invocations) replaces two independent regexes in `sanitize_db_url`/`derive_target_db`, fixing all four degenerate-URL shapes — trailing-slash and no-path userinfo leaks, a `?query`-slash derived-name hijack, and an unencoded-`/` password — landed test-first so the suite's red-to-green transition proves the parser is what changed the four sanctioned outcomes.
- `docs/DB-MIGRATION.md`'s guard-behavior, calling-convention, and test-coverage sections rewritten to describe the v4.2 runtime sentinel and shared URL decomposition as current behavior — replacing four stale `KNOWN LIMITATION`/`KNOWN BEHAVIOR` entries and the static-regex-as-state-of-the-art framing — with the AR-01 enforcement-route decision and its residual recorded plainly, and the D-14 gate proving `db-migration.integration.test.sh` stayed byte-identical and green at 70/0 throughout the phase.
- Closed AR-78-05 by adding a two-way message discriminator inside `_parse_db_url`'s existing userinfo-slash branch, so an unencoded `@` in a database name now aborts with an accurate `%40` message instead of a misleading raw-slash-in-password message, without touching the pinned userinfo/host boundary rule or any of the 107 pre-existing guard assertions.
- Parameterized `SQL_INSTANCE_CONN` in both Cloud SQL helper scripts (with the importer's preflight deliberately ordered after four pinned guard assertions) and rewrote `bootstrap-gcp.sh`'s Variables block into a required-identity/defaulted-shape split, renaming its two service-account variables to remove a cross-script naming collision.
- Both runbooks now fully describe the configuration contract every script and workflow resolves from (zero real GCP identity anywhere), a pattern-based regression gate pins the contract against re-hardcoding, and a real `workflow_dispatch` deploy — with three genuine runbook defects the operator found and fixed along the way — proves the Cloud Run path still ships. OPS-15 and OPS-16 are closed.
- csv-cleanup.test.sh and db-import-local.test.sh now source `_helpers.sh` (zero local duplication), all 8 on-disk suites are documented in a new teeth-proven `scripts/__tests__/README.md`, and REQUIREMENTS.md/ROADMAP.md no longer quote the stale "three orphaned suites out of five" text.
- Extracted `scripts/ci-verify-backend-origin.sh` closes the silent-success case where a stale `VITE_API_URL` deployed green and broke only in the browser — proven locally against a stubbed `gcloud` (29 assertions) and live on Cloud Run CI/CD run 31678208007, which also surfaced and fixed a real IAM permission gap (`roles/run.viewer`) the stub couldn't have caught.
- `LeagueStandingsTable` now honours `useCanWrite()`: a viewer sees zero write controls (per-row Edit/Del, mid-edit Save/Cancel, `+ Add team`), a manager is unchanged — closing the last ungated write surface in the app.
- All four match-detail entry paths now carry their origin through `location.state`, so back navigation returns to the tournament (or import page) you came from instead of always dead-ending at `/matches`; the `/matches` mobile card's tournament-name line is bounded to one clipped line, and the `/tournaments` card is proven already bounded by an executed test.
- All three gsd-core defects triaged against `open-gsd/gsd-core` with evidence-backed routes; only defect 1 (audit-open's `_remainder_count` count cap) is authorized for a local patch — defects 2 and 3 have no capturable before-state on the installed 1.10.0 build.
- Patched the installed `~/.claude/gsd-core/bin/lib/audit.cjs` so `query audit-open --json` reports the true todos count past the 5-item display cap, proved on an 8-case fixture sweep plus live before/after evidence against this repo, with the out-of-repo edit committed as a reviewable diff and its real durability mechanism (not the one the plan assumed) verified by direct source inspection.
- Operator selected `file-none` at the blocking checkpoint (2026-08-20): both remaining upstream defects were deferred rather than filed, recorded verbatim in `83-TRIAGE.md` with draft issue bodies preserved, and CLAUDE.md gained a durability note explaining how the Phase 83-02 `audit.cjs` patch survives (or is recovered from) a future `/gsd-update`.

---

## v4.1 Design Consistency, Match Events UX & Guard Extraction (Shipped: 2026-08-03)

**Phases completed:** 3 phases (75–77), 13 plans, 38 tasks

**Delivered:** The v4.0 roster table treatment became the app-wide table language behind two shared components; match events became read-first for every viewer instead of an always-on edit grid; and the destructive DB-import guard was de-duplicated into one file with a characterization test written first.

**Stats:** git range `v4.0`..`v4.1` (120 commits) · 2026-07-26 → 2026-08-03 · 189 files changed (+18,147 / −780); code only, excluding `.planning/`: 36 files (+3,682 / −710) · frontend 32 files / 271 tests · script suites 77/0 and 67/0.

**Quality gates:** all 3 phases goal-verified (`passed`), UAT'd (8/8, 12/12, 6/6), threat-secured (`threats_open: 0`). Milestone audit **passed** — 14/14 requirements (3-source cross-reference), 6/6 integration seams WIRED, 5/5 E2E flows, 0 orphans.

**Known deferred items at close:** 5 (see STATE.md → Deferred Items). None blocking; the `migrate-to-opengsd-gsd-core` todo explicitly targets this milestone seam.

**Known gaps at close:** Nyquist 1 of 3 — Phases 76 and 77 have no `*-VALIDATION.md`. Phase 76 also shipped without a `VERIFICATION.md`; the milestone audit caught it and the verifier then returned 5/5 with no defect found.

**Key accomplishments:**

- Human-approved design contract for the table design rollout: matches rows get a retuned low-opacity W/L/D tint, standings' our-team row keeps its tint but also goes bold, and the tournament mobile card follows the roster's Compact-A pattern.
- Extracted BrandTable and PageShell from the shipped roster, refactored /roster onto both with byte-identical output, and applied the shell (background + maroon title, no table changes) to /stats, /cards and /import.
- Restyled /matches onto BrandTable/PageShell with the approved Retuned Pass A W/L/D row tints, added a mobile card-stack with icon-button Delete, and established the hideTournamentColumn/hideActions contract 75-05 consumes for tournament detail.
- Restyled /tournaments onto BrandTable/PageShell with icon-button Edit/Delete actions and a mobile card-stack in the approved D-15 Candidate A shape (name + actions on top, format badge/season/date underneath).
- Deleted the last duplicate matches table in the app by mounting `<MatchTable>` on tournament detail, restyled `LeagueStandingsTable` in place with the maroon header and the approved Tinted+Bold our-team row, and put the whole page on `PageShell` — closing TBL-04, the phase's last requirement.
- Human-approved throwaway HTML mockup of the match-events timeline (D-04 shell, single-column offset opponent/own-goal entries, one-line substitution pairs, muted assist sub-lines, null-minute divider) with a custom football SVG glyph replacing the rejected lucide `Goal`/`CircleDot` candidates, and a recorded design contract binding 76-02 through 76-04.
- Built `MatchEventTimeline` — a single-column, earliest-first chronological rendering of a match's events (minute rail, per-type glyph, player line, assist sub-line, offset playerless own/opponent goals, null-minute divider) exactly per the human-approved sketch contract, standalone and mounted nowhere yet.
- Wired `MatchEventTimeline` into `MatchDetailPage` behind a canWrite-gated "Edit events" toggle, deleted `MatchEventTable`'s read-only branch, and made the edit grid manager-only with a dirty-discard confirm guard protecting unsaved local edits.
- MatchEventTable's edit grid now renders a below-md stacked card per event (full-width Type/Player/Minute/conditional/Remove controls sharing one definition with the desktop table) plus a sticky bottom Add/Save action bar, closing MATCH-10 and Phase 76's last requirement.
- 51-assertion DB-free golden matrix freezing today's inline sanitize/derive/typed-name guard behavior in both importers, plus db-import-cloudsql.sh's four pre-proxy rejection branches — written before `scripts/lib/confirm-target.sh` exists, per the phase's D-08 wave boundary.
- Extracted the duplicated type-to-confirm guard into `scripts/lib/confirm-target.sh` (three functions: two pure derivations + one interactive prompt/compare/abort), pointed both importers at it via BASH_SOURCE-relative sourcing, and proved the extraction behavior-identical — Railway byte-for-byte via the unmodified 67-assertion integration suite, Cloud SQL with exactly one sanctioned display-line fix (D-02).
- Re-pointed the 51-assertion DB-free golden matrix at the real `scripts/lib/confirm-target.sh` with every expected value byte-identical (D-08 closed), added a 20-assertion `[D-09]` structural anti-re-inlining block proven to have teeth by a temporary re-inline, and wired the resulting 77-assertion suite into the `test-scripts` job of both CI workflows ahead of the unmodified 67-assertion integration test.
- Ran the real `db-import-cloudsql.sh` three times against a live Cloud SQL throwaway database, found and fixed a defect where the post-import completion line named production instead of the actual target, and rewrote `docs/DB-MIGRATION.md` to record that transcript alongside an honest directly-exercised / covered-indirectly / manually-verified-only breakdown.

---

## v4.0 Product Redesign — Roster, Positions & Match View (Shipped: 2026-07-26)

**Phases completed:** 5 phases, 18 plans, 40 tasks

**Key accomplishments:**

- Extended the backend Position enum to 14 codes (added LWB/RWB/LCB/RCB), added a JUnit5 drift guard proving the vocabulary can't silently change, and wired `tournaments.squad_size` end-to-end (V13 migration → entity → DTO → service) with server-side `{7,9,11}` validation.
- Centralized the frontend position vocabulary on `types/player.ts`'s `POSITIONS` array (now 14 codes including LWB/RWB/LCB/RCB), deleted the duplicated `PlayerForm` literal in favor of an import, mapped the new codes into `PositionBadge`'s blue `def` group, and added a vitest drift guard sharing its canonical 14-code list byte-for-byte with 70-01's backend `PositionTest`.
- Squad Size Select (7/9/11) added to the tournament create/edit form, threading `squadSize` through the frontend TS types and submit payload to match the backend contract from plan 70-01.
- Roster gains a derived "Actual Role" column (top-3 positions at >=10% of raw minutes, neutral gray chips) computed client-side from the existing all-time position-breakdown endpoint — no new backend route.
- Player-view stats response now exposes `player.positions` (sourced from `Player.getPositions()`), and the detail page's Stats tab renders a "Preferred Positions" heading + colored `PositionBadge` row directly above the existing Position Breakdown — additive to the shared `StatsTab` wrapper, with the trading card and PositionBars/PositionBreakdownTable left untouched (D-10).
- Human-approved throwaway HTML sketch of the redesigned roster — icon-button row actions and card-stack mobile (Compact A) chosen, with the header-maroon/neutral-rows visual direction recorded as the binding design contract for the React implementation plans.
- Maroon-inverted table header (#8b1c1c bg, light text) + maroon title underline + roomier neutral data rows + md: breakpoint mobile-card scaffolding, with sorting/dimming/empty-state behavior fully preserved.
- Bigger platinum-ringed avatars seeded by player.id, icon-button row actions with a separated destructive Delete, restyled two-column position badges, and the completed mobile Compact A card-stack layout — closing out the full approved roster redesign (ROST-07/08/09).
- Human-approved throwaway HTML sketch of the redesigned MatchScoreboard — maroon-stripe accent (platinum dropped on the light card) and a score-anchored layout (badge floats below, pens above) recorded as the binding design contract for the React build.
- New presentational `MatchScoreboard` component (centered score, side-by-side names, home/away orientation flip, single maroon top-stripe accent, in-scoreboard W/L/D badge) replaces the old in-body Result section, plus a low-prominence read-only status pill and a Scheduled/Completed-only manager status Select with graceful legacy-CANCELLED handling.
- Committed `scripts/seed-demo.sql` + guarded `scripts/seed-demo.sh` loading a fully fabricated 13-player "Riverbend FC" dataset (2 tournaments, 5 completed matches incl. one penalty shootout) into a local `futbold_demo` Postgres database, verified against every post-V13 schema invariant with zero name overlap against the real local `futbold` database.
- Extracted a sourced psql-aware assert-helper library and authored a purpose-built FK-linked SQL fixture, both validated against a real Flyway-migrated `postgres:16` schema via the `flyway/flyway` Docker image.
- Documented the D-02 honest test-coverage gap in docs/DB-MIGRATION.md's new "Test Coverage" section, and added the DB-migration integration test's run command, prerequisites, and CI gate to CLAUDE.md's Testing & Verification section.
- Built and proved a working ephemeral-`postgres:16` test harness — fixed-port container lifecycle, two independently Flyway-migrated databases, an ephemeral-marker safety guard, and 13 passing self-check assertions, torn down cleanly every run — ready for plan 74-04 to bolt the real export/import scenario onto.
- Completed the Phase 74 deliverable — drove the real, unmodified db-export-railway.sh, db-import-railway.sh, and db-import-local.sh end-to-end against the plan-74-03 ephemeral-Postgres harness, proving all four D-03 assertion classes (data fidelity, idempotency, guard-abort-before-TRUNCATE via surviving row data, and cross-database portability) with every confirmation prompt driven non-interactively from stdin: 53 passed, 0 failed.
- Wired the Phase 74 integration test into CI as a dedicated `test-scripts` job in both `ci-railway.yml` and `ci-cloudrun.yml` — the latter's first-ever test gate on the primary Cloud Run deploy path — then closed the phase with two consecutive green 53/0 runs, confirmed D-09 skip-vs-hard-fail semantics, produced empty-log proof that none of the five scripts under test were touched all phase (D-13/SC-1), and closed the originating todo.

---

## v3.6 Cloud-Primary Transition & Architecture Docs (Shipped: 2026-07-16)

**Phases completed:** 4 phases (66–69), 4 plans, 12 tasks
**Timeline:** 2026-07-12 → 2026-07-16
**Git range:** feat(66-01) → v3.6 (49 files changed, +6,201 / −733)

**Delivered:** Repositioned the project so Google Cloud Run reads as the primary deploy target and Railway as a maintained, manual-only secondary; added a reverse Cloud SQL → Railway data-copy path with a type-to-confirm prod-import guard; replaced the single stale architecture diagram with an accurate three-diagram set (logical + GCP + Railway); and formally closed the last two carried-forward Phase 58 null-date UAT items as test-covered. Docs / ops / CI only — zero backend or frontend application code changed.

**Quality gates:** all 4 phases goal-backward verified (`status: passed`); Phases 66 & 67 additionally UAT'd (3/3 each) and threat-secured (`threats_open: 0`). Milestone audit **passed** — 8/8 requirements satisfied (3-source cross-reference), 4/4 cross-artifact integration links WIRED, 0 orphans. Nyquist N/A (no application code). See `milestones/v3.6-MILESTONE-AUDIT.md`.

**Known deferred item at close:** 1 — an idea to integration-test the DB-migration scripts against an ephemeral Postgres (all v3.6 script verification was static-only by design, since live runs perform a destructive `TRUNCATE` against prod). Tracked in `.planning/todos/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md`; recorded in STATE.md Deferred Items.

**Key accomplishments:**

- Renamed and manual-ized the Railway GitHub Actions workflow (ci.yml → ci-railway.yml, workflow_dispatch only) and repositioned the README so Google Cloud Run reads as the primary deploy target with Railway as a maintained secondary, destaling every doc reference to the old filename and the old auto-deploy-on-push behavior.
- Added the reverse Cloud SQL → Railway data-copy direction (git-mv'd exporter rename, new proxy-based Cloud SQL exporter, new direct-psql Railway importer) and hardened both prod-target imports with a type-to-confirm guard requiring the operator to type the live target DB name before a destructive TRUNCATE.
- Replaced the single stale `futbold-arch` diagram with an accurate three-diagram set — a platform-agnostic logical view plus Google Cloud and Railway deployment views — authored as editable Excalidraw sources, rendered to PNG, and embedded in the correct README sections.
- Formally closed the two carried-forward Phase 58 null-date UAT items (Test 3 — `/matches` null-date rows sort last; Test 5 — detail pages tolerate a missing date) as test-covered — documentation/verification only, backed by a fresh green frontend suite run, with the closure recorded across all three tracking surfaces and no product-code change.

---

## v3.5 Cloud Cost Finalize & Tournament Polish (Shipped: 2026-07-12)

**Phases completed:** 3 phases (63–65), 3 plans
**Timeline:** 2026-07-07 → 2026-07-12

**Delivered:** Closed the two parked cloud/docs items (runbook indirection + always-warm cost measurement) and reordered league tournament pages to lead with standings. The cost measurement turned into a live ops decision: the measured always-warm premium was negligible, so the backend was switched to always-warm.

**Key accomplishments:**

- **League standings-first** (Phase 63 — UX-08): pure section reorder in `TournamentDetailPage.tsx` so LEAGUE tournaments render the League Standings table above Matches (CUP order unchanged), plus an empty-state copy cleanup and a new RTL regression test locking section order for both formats.
- **Runbook indirection collapse** (Phase 64 — DOC-09): collapsed the `README → backend/README → docs/CLOUD-RUN-SETUP.md` two-hop Cloud Run runbook chase to a single hop from the root README — one reworded pointer line, mirroring the Railway section's structure.
- **Always-warm cost measured + applied** (Phase 65 — RUN-04): ran a deploy-free `min-instances=1` window on both services (2026-07-07 → 07-11), measured ~$0/mo (free-tier-absorbed; ~$2–3/mo steady-state floor), explained why prior attempts were botched (every CI deploy silently reset `min-instances` to 0), and reconciled the cost doc. **Scope deviation:** because the cost was negligible, the user chose to keep the **backend** warm (`min-instances=1`, Scenario D) rather than revert — reversing the Phase 45 scale-to-zero decision for the backend only and pinning `--min-instances=1` in both deploy files. Frontend stays scale-to-zero.

**Scope deviation (accepted):** Phase 65 shipped two items v3.5 had listed Out of Scope (changing the production `min-instances` default; adding `--min-instances` to the deploy pipeline). Consciously approved at the billing-read checkpoint; documented in `65-01-SUMMARY.md`, `65-SECURITY.md` (T-65-03), and reconciled in the archived REQUIREMENTS.

**Quality gates:** Phases 63 & 64 verified goal-backward (VERIFICATION.md passed). Phase 65 UAT'd (3/3 pass), threat-secured (threats_open: 0), and live-confirmed via `gcloud run services describe`. Milestone audit **tech_debt** (ship-ready) — 3/3 requirements satisfied, no cross-phase/flow gaps; headline finding was the accepted scope deviation.

**Audit:** milestones/v3.5-MILESTONE-AUDIT.md — tech_debt (no blockers).

---

## v3.4 Tech Debt & Sharing Explorations (Shipped: 2026-07-05)

**Phases completed:** 4 phases (59–62), 14 plans, 20 tasks

**Delivered:** Closed the remaining CSV raw-500 paths, eliminated a whole class of query-cache drift by centralizing every TanStack Query key, and shipped two client-side sharing features on the player surfaces — a downloadable trading-card image and a scannable QR of the player share link.

**Key accomplishments:**

- **CSV import hardening** (Phase 59 — IMPT-11, IMPT-12): every malformed/hand-edited CSV path that previously threw a raw 500 (missing/garbled `Score:`, a `Sub:` line without ` IN `, and every numeric-cell `parseInt`) now returns a descriptive HTTP 400 via a guard-then-parse + `parseIntOrThrow` pattern mirroring the v3.3 date-parse hardening; 6 new `CsvParserTest` cases.
- **Centralized query keys** (Phase 60 — DX-01): a hierarchical `queryKeys` factory is the single source of truth for all 22 cache-key access paths (players/matches/tournaments/stats/imports), with 28 parity tests proving byte-identical fidelity to the old raw arrays, and an ESLint `no-restricted-syntax` guardrail that permanently bans raw array-literal query keys outside the factory — closing the drift class that once broke CI.
- **Card image export** (Phase 61 — SHARE-01): a `cardRef`-scoped `html-to-image` capture (locked `pixelRatio: 3` + `cacheBust: true`) with a shared `slugify` helper and an adaptive Share/Save control on `PlayerTradingCard`; verified on real prod Cloudinary/R2 assets with zero canvas taint (mobile Web Share confirmed post-deploy). A scoped R2 CORS policy on the prod `futbold-photos` bucket was verified live.
- **Shareable QR code** (Phase 62 — SHARE-02): the Get Link dialog renders a fully client-side QR (`qrcode.react`, 180px, ECC-M, 4-module quiet zone) of the exact `/players/:id?token=` URL with a Download-QR PNG, generated in-browser with zero network egress of the token; passed conversational UAT (incl. a physical device scan), a security review (threats_open: 0), and a UI audit (21/24, findings applied).

**Quality gates:** all 4 phases verified goal-backward; Phase 62 additionally UAT'd (4/4), threat-secured (0 open), and UI-audited. Milestone audit **passed** — 5/5 requirements satisfied, 5/5 cross-phase integration seams wired, 3/3 E2E flows intact. Frontend `lint + 144 tests + build` and backend `mvn -B test` green.

**Post-completion fix:** the card-export PNG showed black/grey corners outside the rounded silver border (opaque export background + captured drop shadow); resolved by exporting with a transparent background and a shadow-stripped clone (commits `e192839`, `d5e66c5`), with regression tests.

**Audit:** milestones/v3.4-MILESTONE-AUDIT.md — passed.

---

## v3.3 Player View Fixes & Polish (Shipped: 2026-07-01)

**Phases completed:** 3 phases (56–58), 7 plans

**Delivered:** The token-viewer player experience — token-scoped card filters without a login bounce, a Card-first labeled view toggle with penalty notation in match history, and keyboard-accessible / null-date-safe sortable tables app-wide.

**Key accomplishments:**

- **Token card-view auth fix**: token (non-authenticated) viewers can open the trading card and use its season/tournament filters without being bounced to `/login` — new token-scoped `/api/player/{token}/seasons` + `/tournaments` endpoints route through the existing `PlayerViewInterceptor` and reuse the manager service logic (no duplicated business logic); the frontend 401-redirect exemption was generalized to `/api/player/{token}/*`. Invalid tokens now show a distinct message via a three-way EXPIRED / INVALID_TOKEN / fallback error branch. (Phase 56 — AUTH-06, AUTH-07)
- **Player view UX & penalty notation**: the player detail page defaults to the Card view with an explicit labeled Stats/Card toggle and Match History moved to its own separate collapsible control; `MatchHistoryTab` renders penalty scores via the shared `formatMatchScore` helper (`2 (4) : 2 (3)`), consistent with the matches table and tournament detail. (Phase 57 — UX-07, CUP-07)
- **Table a11y & null-date sort**: a shared `SortableHeader` (button-in-`th` + `aria-sort`) makes sortable headers Tab-focusable and Enter/Space-operable across the Match, Tournament, Player, and Aggregate-stats tables; null/missing-date rows sort deterministically last on /matches and /tournaments regardless of direction. (Phase 58 — A11Y-01, SORT-01)

**Quality gates:** all 3 phases verified (goal-backward) and UAT'd; milestone audit passed (6/6 requirements) after closing the A11Y-01 stats-table gap (commit e8cdb73). Frontend lint+test+build (93 tests) and backend `mvn -B test` green throughout.

**Known deferred items at close:** 2 (see STATE.md Deferred Items) — two Phase 58 UAT tests are `blocked` only because a dateless match can't be created through the manual UI; both are covered by automated tests and the associated CSV-import crash was resolved in commit f59ec17.

---

## v3.1 Deployment Doc Fixes (Shipped: 2026-06-25)

**Phases completed:** 2 phases (53–54), 2 plans

**Delivered:** Corrected and completed the deployment documentation — made the opt-in read-only viewer account discoverable and enable-able across every deployment surface (and wired into the Cloud Run pipeline), and fixed the Cloud Run cost doc's scenario ordering and GCP Console accuracy.

**Key accomplishments:**

- Documented opt-in `VIEWER_USERNAME`/`VIEWER_PASSWORD` across 7 surfaces (4 docs/local + 3 Cloud Run) and wired both secrets into the Cloud Run deploy pipeline (`scripts/deploy-cloudrun.sh` + `ci-cloudrun.yml` `--set-secrets`) with a required "create the secret first" prerequisite. (Phase 53 — VDOC-01–04, PIPE-01)
- Corrected `docs/CLOUD-RUN-COST.md` so scenarios read A→B→C→D, the GCP Console steps reference the real "Startup CPU boost" checkbox (not the nonexistent "CPU allocation and pricing" group), and the §8 flag block shows Scenario D flags (`--min-instances=1` + `--cpu-boost` retained, no `--no-cpu-throttling`). (Phase 54 — COST-01, COST-02)

**Audit:** v3.1-MILESTONE-AUDIT.md — passed (7/7 requirements satisfied, cross-phase integration clean).

---

## v3.0 Viewer Access & Cup Penalties (Shipped: 2026-06-23)

**Phases completed:** 3 phases, 11 plans, 14 tasks

**Key accomplishments:**

- Read-only **viewer role**: optional env-configured viewer account with a Spring Security role, write endpoints (POST/PUT/PATCH/DELETE) + `/api/import` restricted to MANAGER (HTTP 403 for viewers), `useCanWrite` gate threading through the frontend to hide every add/edit/delete/deactivate/reactivate/import control, and a "Read-only" nav badge — Phase 50 (VIEW-01–05)
- **Cup penalty shootouts**: V12 penalty columns on matches + external_matches, penalty-aware result derivation (no more "Draw" on a decided knockout), live-on-tie penalty entry with Zod both-or-neither/must-differ validation, and "2 (4) – 2 (3)" notation across match detail, match table, player history, and the cup bracket with winner highlighting — Phase 51 (CUP-01–04)
- **Full-roster cards & direct player route**: `/cards` renders every active player including zero-data players (distinct dimmed "No stats for this selection" empty-state cue, distinguished from a real 0), deactivated players excluded from the grid, a manager-only "Deactivated" badge on the detail/card, and direct `/players/:id` access for deactivated players via both manager session and external token link — locked by a backend regression IT — Phase 52 (CARD-01–05)

**Quality gates:** all 3 phases verified (goal-backward), UAT-passed, and security-audited (`threats_open: 0`). Frontend lint+test+build and backend `mvn -B test` green throughout.

---

## v2.9 Ops Docs & Local DB Migration (Shipped: 2026-06-19)

**Phases completed:** 3 phases, 3 plans

**Key accomplishments:**

- docs/CLOUD-RUN-COST.md extended with Scenario D (min-instances=1 + --cpu-throttling warm-but-throttled billing estimate) and a practical runbook appendix for running a live GCP cost experiment — Phase 47 (RUN-04, RUN-05)
- Local Postgres import path for Railway exports: new `scripts/db-import-local.sh` (no Cloud SQL proxy/ADC, `LOCAL_DATABASE_URL` with localhost default, TRUNCATE-and-reload safety preserved), `db-import.sh` renamed to `db-import-cloudsql.sh`, and `docs/DB-MIGRATION.md` rewritten to cover both Cloud SQL and local targets — Phase 48 (OPS-07, OPS-08)
- Default date-descending sort on the /matches and /tournaments tables plus clickable sort headers (mirroring AggregateStatsTable), with per-table unit tests — Phase 49 (UX-05, UX-06)

**Known deferred (non-blocking, see v2.9 audit):** RUN-04 measured-cost placeholder awaits a live always-warm experiment; sort-header keyboard/aria a11y (WR-01); null-date sort ordering (WR-03).

---

## v2.8 Filters & Cloud Ops Cleanup (Shipped: 2026-06-17)

**Phases completed:** 3 phases, 6 plans, 13 tasks

**Key accomplishments:**

- Multi-select filtering across all four stats/card surfaces (Stats By Tournament, Stats By Season, Cards filter bar, Player detail card) — combined totals via backend JPQL IN-clause aggregation with per-player weighted %Min (no double-counting) and a "N selected" count indicator — Phase 44 (FILT-01–06)
- Reusable `MultiSelectDropdown` (Radix Popover + shadcn Checkbox) with array-param API clients and seed-once defaults so Clear empties selection, disables the backend query, and shows the empty-state prompt — Phase 44
- Documented Cloud Run cost re-estimate (`docs/CLOUD-RUN-COST.md`): scale-to-zero ~$0/mo vs always-warm ~$44.71/mo; decision recorded to KEEP `min-instances=0` (premium ~4.5× the ~$10/mo bar), deploy files unchanged — Phase 45 (RUN-01–03)
- Standalone GCP setup runbook (`docs/CLOUD-RUN-SETUP.md`): auth/config order, parameterized `PROJECT_ID`, GitHub Actions vars/secrets, `configure-docker`, corrected `gcloud sql` DB creation, and Cloud SQL + manager password-rotation runbooks; `backend/README.md` reduced to a pointer — Phase 46 (DOCS-01–05, OPS-06)
- Human UAT passed for both Cloud-Ops phases (45: 5/5; 46: 6/6 with 2 doc gaps found-and-fixed — project-id placeholder + GitHub Actions vars/secrets step)

**Milestone audit:** passed — 15/15 requirements satisfied, integration clean (see `milestones/v2.8-MILESTONE-AUDIT.md`).

---

## v2.6 Documentation & Card Redesign (Shipped: 2026-06-08)

**Phases completed:** 3 phases, 6 plans
**Files changed:** 61 | +8,366 / -344 lines | 65 commits | Jun 1 → Jun 8

**Key accomplishments:**

1. **Developer onboarding docs** (Phase 39) — `frontend/.env.example` created as single onboarding template; root README gained Configuration section and Deploy to GCP Cloud Run section; `frontend/README.md` replaced with Railway + GCR env var tables; `backend/README.md` created with 12-var unified table and GCP Cloud Run runbook (bootstrap script, 5 manual steps, CI/CD split)
2. **Card design direction locked** (Phase 40) — throwaway HTML mockup (`mockup/card-design-phase40.html`) validated dark maroon `#450a0a` + platinum silver `#b8b8c8` palette with frosted-glass stats panel; human-approved 2026-06-07 before any React code touched
3. **PlayerTradingCard redesigned** (Phase 41) — full rewrite to 3-layer absolute stack; `VITE_CARD_TEMPLATE_URL` env var wires full-bleed background image with maroon radial fallback; SVG wave replaced by frosted panel (`backdrop-filter: blur(10px)`); text-shadow on name and jersey number; yellow-gold entirely removed; UAT 6/6 passed
4. **VITE_CARD_TEMPLATE_URL wired end-to-end** (Phase 41) — documented in root README, `frontend/README.md`, `RAILWAY-SETUP.md`, `ci-cloudrun.yml`, `Dockerfile`, `docker-compose.yml`, `deploy-cloudrun.sh`

---

## v2.5 Cloud Run & Bug Fixes (Shipped: 2026-06-01)

**Phases completed:** 4 phases, 8 plans, 11 tasks

**Key accomplishments:**

- Token query-key discriminant, controlled-mode query gating, and background-refetch opacity dim applied to PlayerTradingCard via TDD (RED/GREEN) with 6 behavior tests
- postgres-socket-factory:1.25.1 added to pom.xml and fail-loud GCP bootstrap script covering 6 D-13 sections (APIs, IAM, WIF, Artifact Registry, Cloud SQL) checked in at scripts/bootstrap-gcp.sh
- One-liner:
- One-liner:
- deploy-cloudrun.sh completed with backend deploy (9 secrets, 4 mandatory flags, max-instances=3), frontend deploy (minimal, memory=128Mi), and URL capture + Flyway log hint in Section 6
- One-liner:

---

## v2.4 Cards UI Polish (Shipped: 2026-05-04)

**Phases completed:** 2 phases, 2 plans
**Files changed:** 26 | +2,394 / -51 lines | 32 commits | May 3 → May 4

**Key accomplishments:**

1. **Globally sticky AppNav** (Phase 33) — `sticky top-0 z-20` prepended to AppNav root `<nav>`; filter bar on /cards docks flush below nav at all 3 breakpoints; Radix overlays (z-50) confirmed above nav; human-verified with no regressions on 5 other routes
2. **Trading card photo enlarged** (Phase 34) — photo area `w-36 h-36` → `w-44 h-44` (144px → 176px); aspect ratio and card frame unchanged; initials fallback scaled proportionally
3. **Stats section legibility** (Phase 34) — icons 13→20px, stat numbers `text-xl`→`text-2xl`, labels `text-xs`→`text-sm`, box padding `py-1.5`→`py-3`; badge fonts iteratively tuned (primary 14→18px, secondary/tertiary 11→15px) during human visual balance checkpoint

---

## v2.3 Mobile UX & Cards Grid (Shipped: 2026-04-27)

**Phases completed:** 3 phases, 5 plans
**Files changed:** 48 | +5,950 / -136 lines | 54 commits | Apr 24 → Apr 27

**Key accomplishments:**

1. **Mobile hamburger nav** (Phase 30) — shadcn Sheet drawer added to AppNav.tsx; hamburger (md:hidden) opens left slide-in drawer with all 5 nav links + Logout; desktop nav at ≥768px unchanged; 19-item human verification passed
2. **Mobile layout fixes** (Phase 31) — overflow-x-auto wrappers on PlayerTable and TournamentDetailPage match list; responsive page padding (px-4 py-6 md:p-6) on all four page containers; Radix Select full-width fix via block-container approach
3. **PlayerTradingCard controlled mode** (Phase 32-01) — optional controlledTab/controlledSeason/controlledTournamentId props enable external filter state without modifying PlayerDetailPage
4. **Cards grid page** (Phase 32-02) — `/cards` page with 1/2/3-column responsive grid, sticky shared filter bar driving all cards simultaneously via controlled props; max-w-[357px] card cap; Cards nav entry between Stats and Import

---

## v2.2 UX & Prod Fixes (Shipped: 2026-04-21)

**Phases completed:** 3 phases, 6 plans
**Files changed:** 48 | +5,662 / -116 lines | 47 commits | Apr 15 → Apr 21

**Key accomplishments:**

1. **R2 photo storage** (Phase 27) — `StorageService` interface with `LocalStorageService`/`R2StorageService`; credential-driven selection at startup; partial R2 config fails fast; player photos now persist across Railway container redeploys
2. **Prod session auth fix** (Phase 28) — `SameSite=None; Secure` on JSESSIONID in `application-prod.yml`; `credentials: include` on player API calls; Edit and Get Link buttons now visible and functional in Railway prod
3. **Position breakdown redesign** (Phase 29) — horizontal progress bars replace table layout; red-scale opacity (0.10–0.90) gradient proportional to usage percentage
4. **Trading card visual redesign** (Phase 29) — textured red gradient background (crosshatch pattern), tier-based position badges (primary/secondary/tertiary by %), SVG wave divider, gold-bordered stat boxes with inline SVG icons

---

## v2.1 Fixes & Polish (Shipped: 2026-04-15)

**Phases completed:** 3 phases, 5 plans, 7 tasks

**Key accomplishments:**

- Bumped actions/checkout, setup-java, and setup-node from v4 to v5 across all CI jobs to eliminate Node.js 20 deprecation warnings natively
- One-liner:
- TopPerformersTable now shows all tied players comma-separated with pluralized labels and hides zero-value rows
- Edit match button added to MatchDetailPage header; separate Score & Result and Status sections merged into one Result section
- Edit button removed from MatchTable row actions and edit state cleaned up in MatchesPage — list is now view-only with Delete; all editing goes through the detail page

---

## v2.0 Production Deployment (Shipped: 2026-04-11)

**Phases completed:** 3 phases, 6 plans, 10 tasks

**Key accomplishments:**

- Configurable API_BASE via VITE_API_URL prefix on all 7 frontend API files with credentials:include, plus Spring Security CORS allowing http://localhost with credentials for Docker separate-ports topology
- Multi-stage Dockerfiles for Spring Boot + Nginx/React with docker-compose orchestration; team branding vars baked into frontend bundle via Docker build args from root .env
- Spring prod profile reads DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD from env vars only — no committed secrets, CORS restricted to injected origin
- 37 Testcontainers integration tests pass against Docker Engine 29.3.1 after fixing docker-java API version negotiation and adding IT-profile security bypass
- Three-job GitHub Actions pipeline (test-backend parallel with test-frontend, deploy gated by both) and a 9-section Railway dashboard runbook covering PIPE-01 and PIPE-02
- End-to-end CI/CD pipeline verified in production — both test jobs pass in parallel, deploy job fires only after tests are green

---

## v1.6 Auth & Stats (Shipped: 2026-04-02)

**Phases completed:** 3 phases (18–20), 6 plans, 13 tasks
**Timeline:** 2026-03-29 → 2026-04-02 (4 days)
**Files changed:** 59 | +7,584 / -63 lines

**Key accomplishments:**

1. Spring Security session-based auth: JSESSIONID login/logout/me endpoints, BCrypt credentials from env vars, all `/api/**` manager routes protected (Phase 18)
2. React login page + AuthContext + ProtectedRoute guard wiring all manager routes behind username/password auth; AppNav user menu with logout (Phase 18)
3. Unified `/players/:id` page with dual-auth: managers via session get full view + Edit + Get Link; external users via `?token=uuid` see read-only stats (Phase 19)
4. Top performers mini-table on Stats page (top scorer + top assister, reactive to existing tournament filter, no extra API call) (Phase 19)
5. Stats endpoint extended with optional `tournamentId`/`season` filter params via JPQL `IS NULL OR` pattern (Phase 20)
6. Trading card view — portrait card with player photo, red-scale position badges normalized to player's actual % range, team logo overlay, jersey number, and All Time / By Season / By Tournament stats selector (Phase 20)

---

## v1.5 UX Polish & Fixes (Shipped: 2026-03-27)

**Phases completed:** 6 phases, 8 plans (includes Phase 999.1 backlog shipped same day)

**Key accomplishments:**

- HikariCP minimum-idle set to 0 to drain idle pool completely and eliminate "Thread starvation or clock leap" warnings; .claude/ added to .gitignore
- Vitest configured with jsdom + @ alias; RED stub for onFocusSelectAll and GREEN contract tests for cup bracket winner/loser logic establish Wave 1 test harness
- Three UX improvements: select-all on numeric input focus (8 inputs across 7 files), cup bracket bold/muted winner-loser styling, and header logo+name as home navigation link
- CSV import guest player support: Skip removes all related events, Guest records events with CSV name without touching roster stats; MatchEventTable handles guest substitution validation
- Inline score edit UI for additional matches added to cup brackets — pencil icon triggers edit mode on MatchCard, wired to PUT endpoint via `updateExternalMatch`

---

## v1.4 Fixes & Tweaks (Shipped: 2026-03-25)

**Phases completed:** 2 phases, 6 plans, 7 tasks

**Key accomplishments:**

- CsvParser detects "Starting Lineup" section in SubTime CSV and tags PlayerRows with isStarter; isStarter flows through DTOs to confirm() which now writes SquadRole.STARTER or SquadRole.SUB per player
- Starter/Sub role badge added to import preview table as the 3rd column; isStarter propagates from parse response through frontend types to confirm request MappedPlayerDto
- One-liner:
- Per-round capacity enforcement: bracket hides add button when full, match form greys out full rounds, edit mode preserves current round selectability
- One-liner:
- Select dropdown with at-capacity round disabling replaces free-text Input in CupBracketSection new-round form

---

## v1.3 Fixes & Improvements (Shipped: 2026-03-24)

**Phases completed:** 3 phases, 4 plans (including gap closure), 8/8 requirements

**Key accomplishments:**

- **HikariCP explicitly configured** (Phase 9) — connection pool tuned to eliminate thread starvation warnings under normal load
- **Cup bracket team name fixed** (Phase 10) — `VITE_TEAM_NAME` env var used throughout; `isHome=true` fix for null `homeAway` matches closes the "Us" display bug found in UAT
- **League standings + form labels + stats tabs** (Phase 10) — standings shows `VITE_TEAM_NAME`; positions form label and table column header both read "Main Positions"; stats tabs ordered Tournament → Season → All Time
- **CSV import accuracy** (Phase 11) — opponent auto-detected from row 2 first comma token; zero-minute players and position stats filtered before DB write
- **UAT-driven gap closure** — 2 runtime bugs found in Phase 10 UAT, fixed in plan 10-02, re-verified by human UAT

---

## v1.2 Polish & Enhancements (Shipped: 2026-03-20)

**Phases completed:** 3 phases, 7 plans, 0 tasks

**Key accomplishments:**

- (none recorded)

---

## v1.1 — Player Views (Shipped: 2026-03-13)

**Phases:** 1 (Phase 5) | **Plans:** 5
**Timeline:** Mar 9 → Mar 13, 2026 (4 days)
**Files changed:** 40 | +4,351 / -34 lines

### Delivered

Token-based read-only player access — manager generates a shareable UUID link per player from the roster, and the player can view their season stats and match history in a standalone UI with no login required.

### Key Accomplishments

1. **TDD scaffold** (05-01) — 11 @Disabled JUnit 5 stubs (4 unit + 7 IT) compile and run green before any production code; red-test anchors for the entire phase
2. **Backend token system** (05-02) — V5 Flyway migration (UNIQUE player_id constraint); `PlayerAccessToken` JPA entity; custom `HandlerInterceptor` for UUID token auth with INVALID_TOKEN / EXPIRED 401 responses; `PlayerViewService` generating/regenerating tokens (delete + flush to satisfy constraint); stats and match history endpoints
3. **Frontend foundation** (05-03) — `playerViewApi` client with EXPIRED error code discrimination; TanStack Query hooks; `GetLinkDialog` pre-populating from server, copy to clipboard, regenerate with confirmation; "Get Link" button wired into roster table
4. **Player-facing UI** (05-04) — `/p/:token` standalone route outside `ManagerLayout` (no nav bar); `PlayerViewHeader` with team name/logo (env vars) and player photo; `StatsTab` with 4 stat cards + position breakdown; `MatchHistoryTab` with per-match rows, W/D/L coloring, position badges
5. **Human-verified E2E** (05-05) — PLAY-01, PLAY-02, PLAY-03 confirmed working in live app

### Decisions Made

- Custom `HandlerInterceptor` (not Spring Security) for player token auth — keeps scope minimal, no auth framework overhead for v1
- `FetchType.EAGER` on `PlayerAccessToken.player` — interceptor runs outside a transaction; lazy proxy would cause `LazyInitializationException`
- V5 Flyway migration (not V2) — V2–V4 already existed from prior phases; auto-corrected during execution
- `deleteByPlayerId + flush()` before insert — enforces one-token-per-player UNIQUE constraint at service level
- Vite env vars (`VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`) for team identity in player view — keeps it configurable without DB changes

---

## v1.0 — Full Product (Shipped: 2026-03-08)

**Phases:** 3 (Phases 2–4) | **Plans:** 20 | **Tasks:** ~60
**Timeline:** Mar 2 → Mar 8, 2026 (6 days)
**LOC:** ~3,784 Java + ~5,952 TypeScript/TSX | **Files changed:** 113

### Delivered

Full team management product — manager can create tournaments and matches, pick squads, enter scores and match events, view live league standings and cup brackets, see player stats aggregated across the season, and import match stats directly from SubTime CSV exports with a two-phase preview-and-confirm flow.

### Key Accomplishments

1. **Tournament & Match API** (Phase 2, 9 plans) — Flyway V2 migration refining event model; full tournament + match CRUD with league/cup format support; W/D/L derived at read time; squad management with lock on completed matches; GOAL/YELLOW_CARD/RED_CARD/SUBSTITUTION event model with assist and own-goal tracking
2. **Tournament & Match UI** (Phase 2) — TournamentPage + TournamentDetailPage + MatchDetailPage; squad picker with unlock guard; bulk event entry table with inline selectors; navigation shell with React Router
3. **Stats & Standings API** (Phase 3, 8 plans) — Flyway V3 migration adding EVENT_DERIVED source, round column, team_standings, external_matches; per-match stats (goals/assists/minutes); season aggregate stats computed via SQL (never cached); standings query from COMPLETED matches at read time
4. **Stats & Standings UI** (Phase 3) — PlayerStatsTable in MatchDetailPage with manual override and position minutes chips; StatsPage with three-tab filter + player breakdown dialog; LeagueStandingsTable + CupBracketSection in TournamentDetailPage
5. **CSV Import Pipeline** (Phase 4, 3 plans) — V4 migration adding source to match_events; pure static CsvParser with TDD (8 tests); two-phase parse/confirm API (multipart upload → atomic transactional write); first-name matching with MATCHED/AMBIGUOUS/UNRECOGNIZED classification; selective re-import wipe preserving MANUAL stats/events
6. **CSV Import UI** (Phase 4) — 3-step ImportDialog (upload → preview → re-import warning); ImportPreviewTable with per-row name-mapping dropdowns; AMBIGUOUS gate blocks confirm until all mandatory rows are resolved; editable opponent and match date pre-filled from CSV

### Decisions Made

- W/D/L and standings computed at read time from match data — never stored as cached totals
- EVENT_DERIVED added alongside CSV_IMPORT and MANUAL as stat source values
- team_standings stores opponent rows only; our team row computed from matches at read time
- CsvParser as pure static class (no Spring) — unit testable without application context
- Two-phase import: /parse returns preview payload, /confirm commits atomically (@Transactional)
- ConfirmRequest uses pre-resolved player IDs (not raw name map) — frontend resolves before submitting
- OPP_GOAL not in EventType enum — carried in ParseResponse as isOwnGoal=true, mapped in confirm step
- round column nullable on matches — existing matches predate cup bracket

---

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
