---
phase: quick-261222-vnw
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - backend/pom.xml
  - frontend/package-lock.json
  - .planning/todos/pending/2026-12-22-upgrade-spring-boot-4.md
  - .planning/STATE.md
autonomous: true
requirements: [QUICK-261222-VNW-01, QUICK-261222-VNW-02, QUICK-261222-VNW-03]

estimate:
  tokens: 25000
  raw_tokens: 50000
  tasks: 3
  confidence: med

must_haves:
  truths:
    - "backend/pom.xml pins <tomcat.version>10.1.63</tomcat.version>, and `./mvnw -B dependency:tree -Dincludes=org.apache.tomcat.embed` resolves tomcat-embed-core, tomcat-embed-websocket and tomcat-embed-el at 10.1.63 and none at 10.1.61 (CVE-2026-118028, fixed in 10.1.62, no longer reachable)"
    - "The tomcat override comment names CVE-2026-118028 beside the three earlier ids and its drop threshold reads 'tomcat.version 10.1.63 or later'; the other three overrides (jackson-bom, postgresql, log4j2) are byte-unchanged"
    - "cd backend && ./mvnw -B test is green on Tomcat 10.1.63"
    - "frontend/package-lock.json resolves exactly one parse5, at 8.1.1 or later within 8.x (CVE-2026-133245 no longer reachable), with the entities version parse5 requires; frontend/package.json is byte-unchanged on Route A; all 22 \"libc\" lines in the lockfile survive"
    - "cd frontend && npm ci && npm run lint && npm run test && npm run build is green"
    - ".planning/todos/pending/2026-12-22-upgrade-spring-boot-4.md exists, unscheduled (resolves_phase: null), recording the four pom overrides, the Boot 4.2.1 BOM values that would retire them, the migration scope and why the pin-per-CVE pattern makes the upgrade worth weighing"
    - "bash scripts/security-scan.sh prints 'SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside .trivyignore.yaml' and exits 0"
  artifacts:
    - path: backend/pom.xml
      provides: "Tomcat BOM override raised to the latest 10.1.x patch, comment naming the cleared CVE and the new drop threshold"
      contains: "<tomcat.version>10.1.63</tomcat.version>"
    - path: frontend/package-lock.json
      provides: "parse5 transitive (via jsdom 29.1.1) resolved at the fixed release from registry.npmjs.org"
      contains: "parse5-8.1"
    - path: .planning/todos/pending/2026-12-22-upgrade-spring-boot-4.md
      provides: "Pending todo to weigh a Spring Boot 3.5 to 4.x upgrade when scoping the next milestone"
      contains: "resolves_phase: null"
  key_links:
    - from: scripts/security-scan.sh
      to: backend/pom.xml
      via: "trivy scans the pom directly, and the backend image's app.jar built from it by backend/Dockerfile (`./mvnw package -DskipTests -q`)"
    - from: scripts/security-scan.sh
      to: frontend/package-lock.json
      via: "trivy scans the lockfile directly (dev dependencies included); frontend/Dockerfile's `npm ci` makes a lockfile/package.json mismatch fail the image build as COULD NOT RUN"
    - from: backend/pom.xml
      to: spring-boot-starter-parent 3.5.16 BOM
      via: "the tomcat.version property overrides the parent-managed 10.1.55 for every org.apache.tomcat.embed artifact"
---

<objective>
Clear the two findings that turned the `security-scan` job of Cloud Run CI/CD run 51080861084
(commit 02280ea7) into `SECURITY SCAN: FOUND`, both new in trivy's database since the green run on
2026-12-20, then prove the local scan passes and file a Spring Boot 4 upgrade todo.

1. CVE-2026-118028, CRITICAL, `org.apache.tomcat.embed:tomcat-embed-core` 10.1.61 (Tomcat
   RewriteValve rule matching), fixed in 10.1.62. Hit on `backend/pom.xml` and on the backend
   image's app.jar. Spring Boot 3.5.16 is the newest 3.x on Central and its BOM manages Tomcat
   10.1.55, so no Boot 3.x bump fixes it. Operator decision: raise the existing Phase 130 BOM
   override (QUICK-261222-VNW-01).
2. CVE-2026-133245, HIGH, `parse5` 8.0.1 (dev only, pulled by `jsdom@29.1.1`), fixed in 8.1.1.
   jsdom 29.1.1 declares `parse5: ^8.0.1`, which already admits 8.1.1, so the least invasive fix is
   a lockfile-only transitive bump (QUICK-261222-VNW-02).
3. File the pending todo for a Spring Boot 3.5 to 4.x upgrade that would retire all four pom
   overrides, then run `bash scripts/security-scan.sh` to the exact PASSED banner
   (QUICK-261222-VNW-03).

Out of executor scope (the executor runs headless): `git push` and any workflow dispatch. The
interactive session pushes `main` and dispatches Cloud Run CI/CD once afterward, operator-approved;
that dispatch is also where `test-backend`'s `./mvnw --batch-mode verify` and the amd64 scan run.

No tracer task: this is a dependency-patch quick task with no new runtime path to wire end to end,
so the three tasks follow the 261216-vov precedent shape (equivalent to `--no-tracer`).

Output: one `backend/pom.xml` property and comment change, a 7-line lockfile change, one new
pending todo, two STATE.md prose fixes, and a PASSED local scan recorded in the SUMMARY.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md
@backend/pom.xml
@frontend/package.json
@.planning/todos/pending/2026-11-20-revisit-postgres-18-upgrade.md
@.planning/milestones/quick/261216-vov-SUMMARY.md

Planning-time observations (2026-12-22), each re-checked by the executor where a task says so:
- `backend/pom.xml` lines 46-61 hold the "Boot BOM overrides (Phase 130, DEP-02)" block; the tomcat
  entry is the comment on lines 48-50 plus the property on line 51. No suite under
  `scripts/__tests__/` reads `<properties>` (grep), so `failsafe-binding.test.sh` is unaffected.
- Maven Central's tomcat-embed-core metadata lists 10.1.60, 10.1.61, 10.1.62, 10.1.63.
- `./mvnw -B dependency:tree -Dincludes=org.apache.tomcat.embed` at HEAD: core, websocket and el,
  all `:jar:10.1.61:compile`, BUILD SUCCESS.
- Seven ITs (PlayerControllerIT, MatchControllerIT, TournamentControllerIT, PlayerViewControllerIT,
  PlayerViewDeactivatedResolutionIT, AggregateStatsControllerIT, PlayerLastSeasonTieBreakIT) use
  RANDOM_PORT / TestRestTemplate, so they start the real embedded Tomcat.
- `npm view jsdom version dependencies.parse5`: 31.3.0, `^8.1.1` (a major bump from 29.x; not taken).
  `npm view jsdom@29.1.1 dependencies.parse5`: `^8.0.1`. parse5 versions end at 8.1.0, 8.1.1.
- A scratchpad dry run of `npm update parse5 --package-lock-only --ignore-scripts` on copies of
  `frontend/package.json` and `frontend/package-lock.json` gave parse5 8.1.1 (its `entities` range
  moves `^8.0.0` to `^9.0.0`) and top-level entities 8.1.0 to 9.0.0 (parse5 is entities' only
  dependent), package.json unchanged. The same write also stripped every `"libc"` field (22 at HEAD)
  and added bundled `@tailwindcss/oxide-wasm32-wasi` entries: the npm 11.5.1 behaviour quick task
  261216-vov recorded, which is why that task hand-ported its lockfile change. Node v24.5.0, npm 11.5.1.
- `frontend/Dockerfile` runs `npm ci`; `backend/Dockerfile` runs `./mvnw package -DskipTests -q`.
- `scripts/security-scan.sh` line 263 prints `SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL
  finding outside ${IGNOREFILE}` with `IGNOREFILE=".trivyignore.yaml"`; exit 1 is FOUND, exit 2 is
  COULD NOT RUN. `.trivyignore.yaml` has four entries, none for tomcat or parse5, and is not changed.
- Zero files under `backend/src` import `com.fasterxml.jackson` (grep), a fact for the todo.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Raise the tomcat.version BOM override to 10.1.63 for CVE-2026-118028</name>
  <files>backend/pom.xml</files>
  <action>
Implements QUICK-261222-VNW-01 under the operator's decision to pin rather than bump Spring Boot:
3.5.16 is the newest 3.x parent and its BOM manages Tomcat 10.1.55, and the 4.x route is filed as a
todo in Task 3.

1. In `backend/pom.xml`, inside the "Boot BOM overrides (Phase 130, DEP-02)" block, change the
   `tomcat.version` property value from 10.1.61 to 10.1.63, the newest 10.1.x on Maven Central
   (re-confirm with `curl -s https://repo1.maven.org/maven2/org/apache/tomcat/embed/tomcat-embed-core/maven-metadata.xml | grep -o '<version>10\.1\.6[0-9]</version>'`).
   Stay on the 10.1 line: Boot 3.5 is built against Tomcat 10.1 (Servlet 6.0). The advisory's
   11.0.29 fix belongs to the Boot 4 line, so do not take it here.
2. Rewrite the tomcat comment directly above the property in the existing style: keep the three
   earlier ids with their "(CRITICAL; fixed in 10.1.58)" note, add CVE-2026-118028 with
   "(CRITICAL; fixed in 10.1.62)", and move the drop-threshold sentence's version to 10.1.63. Keep
   the exact phrase `tomcat.version 10.1.63 or later` on one line, because the verify step greps for
   it. Wrap at the block's existing width with the same nine-space continuation indent. Leave the
   block header comment, the jackson-bom, postgresql and log4j2 overrides, and the parent's
   "Bumping this?" comment byte-unchanged.
3. Run the verify command below: the dependency tree, then `./mvnw -B test`.
4. Docker is already required by Task 3, so run `cd backend && ./mvnw -B verify` once. Those ITs are
   the only local tests that start the real embedded Tomcat (see context). Record the outcome in the
   SUMMARY. If it is green, record the test count. If an assertion fails, that is a real regression
   from the patch bump: stop, do not commit, and report. If it fails on container startup
   (infrastructure, which CLAUDE.md documents as flaky locally), record the evidence verbatim and
   leave the IT proof to CI's `test-backend` on the post-push dispatch. Do not run it in a loop.
5. Commit only `backend/pom.xml`:
   `fix(quick-261222-vnw): bump tomcat override to 10.1.63 for CVE-2026-118028`. Then check
   `git show --stat HEAD` lists that one file.
  </action>
  <verify>
    <automated>
T="$(mktemp "${TMPDIR:-/tmp}/vnw-tree.XXXXXX")"; (cd backend && ./mvnw -B dependency:tree -Dincludes=org.apache.tomcat.embed) > "$T" 2>&1; grep 'tomcat-embed' "$T"
[ "$(grep -c 'tomcat-embed-[a-z]*:jar:10\.1\.63:compile' "$T")" -ge 3 ] || exit 1 # [HEAD=0 EXPECT>=3 @02280ea7]
[ "$(grep -c 'tomcat-embed-[a-z]*:jar:10\.1\.61' "$T")" = 0 ] || exit 1 # [HEAD=3 EXPECT==0 @02280ea7]
[ "$(grep -cF '<tomcat.version>10.1.63</tomcat.version>' backend/pom.xml)" -ge 1 ] || exit 1 # [HEAD=0 EXPECT>=1 @02280ea7]
[ "$(grep -cF '<tomcat.version>10.1.61</tomcat.version>' backend/pom.xml)" = 0 ] || exit 1 # [HEAD=1 EXPECT==0 @02280ea7]
[ "$(grep -cF 'CVE-2026-118028' backend/pom.xml)" -ge 1 ] || exit 1 # [HEAD=0 EXPECT>=1 @02280ea7]
[ "$(grep -cF 'tomcat.version 10.1.63 or later' backend/pom.xml)" -ge 1 ] || exit 1 # [HEAD=0 EXPECT>=1 @02280ea7]
[ "$(grep -cF 'tomcat.version 10.1.61 or later' backend/pom.xml)" = 0 ] || exit 1 # [HEAD=1 EXPECT==0 @02280ea7]
(cd backend && ./mvnw -B test)
    </automated>
  </verify>
  <done>All three tomcat-embed artifacts resolve at 10.1.63. The override comment names
  CVE-2026-118028 and the 10.1.63 drop threshold, and the other three overrides are unchanged.
  `./mvnw -B test` is green. The `./mvnw -B verify` outcome is recorded in the SUMMARY (green,
  regression, or infrastructure). One commit touches only `backend/pom.xml`.</done>
</task>

<task type="auto">
  <name>Task 2: Lift parse5 to 8.1.1+ in frontend/package-lock.json for CVE-2026-133245</name>
  <files>frontend/package-lock.json</files>
  <action>
Implements QUICK-261222-VNW-02 with the least invasive route that puts parse5 8.1.1 or later in the
lockfile. The route is chosen from what npm reports at execution time.

1. Route check (live). In `frontend/`, run `npm ls parse5`, `npm view jsdom@29.1.1 dependencies.parse5`
   and `npm view parse5 version`.
   - **Route A (expected; it held at planning):** applies when parse5 is reached only through
     jsdom 29.1.1, jsdom's declared range admits the latest parse5 8.x, and that version is 8.1.1
     or later. Make a lockfile-only transitive bump. No `package.json` change, no `overrides`
     entry, no jsdom bump.
   - **Route B:** applies only if Route A's dry run (step 2) does not land parse5 8.1.1 or later.
     Add a top-level `"overrides": { "parse5": "^8.1.1" }` to `frontend/package.json`, add that
     file to this task's commit, and redo step 2 with the override in place.
   - Do not take jsdom 31.x: it is a two-major bump that also moves undici, whatwg-url, data-urls
     and more, which is broader than this CVE needs.
2. Dry run outside the repo. Copy `frontend/package.json` and `frontend/package-lock.json` into
   your session scratchpad (never a repo path). There, run
   `npm update parse5 --package-lock-only --ignore-scripts`, then confirm with
   `npm ls parse5 --package-lock-only`.
3. Do NOT copy the scratch lockfile over the repo's. On this box npm 11.5.1 strips every `"libc"`
   field (22 at HEAD) and adds bundled `@tailwindcss/oxide-wasm32-wasi` entries on any lockfile
   write. Quick task 261216-vov recorded this, and the frontend image's `npm ci` runs on Alpine
   (musl), where those fields matter. Diff the scratch lockfile against the repo's and, in the
   repo's `frontend/package-lock.json`, hand-port only the hunks that belong to the
   `node_modules/parse5` entry and the `node_modules/entities` entry. Copy the `version`,
   `resolved`, `integrity` and dependency-range values verbatim from the scratch file. At planning
   these were parse5 8.1.1 with `entities: ^9.0.0`, and entities 9.0.0, whose license, engines and
   funding fields match 8.1.0's: 7 changed lines in total. If your dry run changes any other
   package entry (anything beyond the libc and wasm32-wasi noise), port it too and list it in the
   SUMMARY.
4. In `frontend/`, run `npm ci`. It installs exactly the lockfile, fails with EINTEGRITY on any
   wrong integrity, and never writes the lockfile, so it is the proof the hand-port is consistent.
   It replaces `frontend/node_modules`. If a vite dev server is listening on :5173, it is not your
   process: do not stop it; note in the SUMMARY that it may need a restart.
5. Run the verify command below. If a vitest failure looks unrelated to HTML parsing, re-run once
   with `npx vitest run --no-file-parallelism` before treating it as real, because the full suite
   is flaky under default parallelism on this box. `npm run build` is the deterministic signal.
   jsdom parses every rendered test document through parse5, so a green suite does exercise the
   new version.
6. Commit only `frontend/package-lock.json` (plus `frontend/package.json` on Route B):
   `fix(quick-261222-vnw): bump parse5 to 8.1.1 for CVE-2026-133245` (use the real version if
   newer). Check `git show --stat HEAD`: on Route A it must list `frontend/package-lock.json`
   only. Record the route taken, the lockfile's insertion and deletion counts, and the
   `npm ls parse5` output in the SUMMARY.
  </action>
  <verify>
    <automated>
[ "$(node -e 'const p=require("./frontend/package-lock.json").packages;console.log(Object.keys(p).filter(k=>k.endsWith("node_modules/parse5")).map(k=>p[k].version.split(".").map(Number)).filter(([a,b,c])=>!(a===8&&(b>1||(b===1&&c>=1)))).length)')" = 0 ] || exit 1 # [HEAD=1 EXPECT==0 @02280ea7]
[ "$(node -e 'const p=require("./frontend/package-lock.json").packages;console.log(Object.keys(p).filter(k=>k.endsWith("node_modules/parse5")).map(k=>p[k].version.split(".").map(Number)).filter(([a,b,c])=>a===8&&(b>1||(b===1&&c>=1))).length)')" -ge 1 ] || exit 1 # [HEAD=0 EXPECT>=1 @02280ea7]
[ "$(grep -cF 'parse5-8.0.1.tgz' frontend/package-lock.json)" = 0 ] || exit 1 # [HEAD=1 EXPECT==0 @02280ea7]
[ "$(grep -cF '"libc"' frontend/package-lock.json)" -ge 22 ] || exit 1 # [HEAD=22 EXPECT>=22 @02280ea7 GUARD MUTATION: copying the npm 11.5.1 scratch lockfile over the repo's strips all 22]
(cd frontend && npm ci && npm ls parse5 entities && npm run lint && npm run test && npm run build)
    </automated>
  </verify>
  <done>Exactly one parse5 is in the lockfile, at 8.1.1 or later within 8.x, resolved from
  registry.npmjs.org. entities is at the version parse5 requires. The 22 libc lines are intact.
  `npm ci`, lint, test and build are green. On Route A, `frontend/package.json` is unchanged. One
  commit touches only the files of the route taken.</done>
</task>

<task type="auto">
  <name>Task 3: File the Spring Boot 4 upgrade todo, fix the two stale STATE.md lines, and prove the scan PASSES</name>
  <files>.planning/todos/pending/2026-12-22-upgrade-spring-boot-4.md, .planning/STATE.md</files>
  <action>
Implements QUICK-261222-VNW-03.

1. Create `.planning/todos/pending/2026-12-22-upgrade-spring-boot-4.md`, shaped like
   `.planning/todos/pending/2026-11-20-revisit-postgres-18-upgrade.md`.
   - **Frontmatter:** `created: 2026-12-22T00:00:00.000Z`;
     `title: Upgrade Spring Boot 3.5 → 4.x to retire the BOM overrides`; `area: backend`;
     `resolves_phase: null` with a trailing comment saying it is unscheduled and should be weighed
     when scoping the next milestone. No `audit_acknowledged` key (that is added at a milestone
     close).
   - **`## Why`:** while the parent stays on 3.5, every new Tomcat 10.1 CVE needs another
     `tomcat.version` pin. CVE-2026-118028 (quick task 261222-vnw, 10.1.61 to 10.1.63) is the
     second pin round after Phase 130 (DEP-02).
   - **`## Facts at filing (2026-12-22; re-derive before acting)`:**
     - Parent is `spring-boot-starter-parent` 3.5.16, the newest 3.x on Maven Central. Its BOM
       manages Tomcat 10.1.55.
     - The four `backend/pom.xml` overrides and their values after this task: `tomcat.version`
       10.1.63, `jackson-bom.version` 2.21.8, `postgresql.version` 42.7.14, `log4j2.version`
       2.25.5.
     - Spring Boot 4.2.1's BOM manages `tomcat.version` 11.0.30, `jackson-bom.version` 3.1.9,
       `postgresql.version` 42.7.15 and `log4j2.version` 2.26.1, so it would retire all four
       overrides.
     - Zero files under `backend/src` import `com.fasterxml.jackson` (grep at filing).
     - Write one sentence saying that Spring's support window for 3.5 was not verified at filing,
       and that it should be checked at spring.io when scoping. Do not state any support or
       end-of-life date.
   - **`## Scope when picked up`:** a major migration. Cover Spring Framework 7, Tomcat 11 (Servlet
     6.1), Jackson 2 to 3 (the package rename from `com.fasterxml.jackson` to `tools.jackson`,
     including transitive and config use, not only imports), and removed deprecated APIs. Re-check
     at that time, by grep and against the Boot 4 migration guide:
     - starter and artifact names;
     - the Testcontainers, Flyway and AWS SDK / Cloud SQL socket-factory compatibility;
     - the parent's `<pluginManagement>` Failsafe binding (CLAUDE.md's "binding is partly
       inherited" item; the local `integration-tests` execution must stay);
     - CLAUDE.md's Stack line ("Spring Boot 3").
     The upgrade drops every override the new BOM meets or exceeds, per the pom's own
     "Bumping this?" comment.
   - **`## Source`:** the Cloud Run CI/CD run 51080861084 FOUND (commit 02280ea7) and quick task
     261222-vnw.
2. Edit `.planning/STATE.md` (two cheap prose fixes, per CLAUDE.md rule 2(b)).
   - **Open Items:** the lead-in sentence before the pending-todo bullets says every listed todo
     was acknowledged at a milestone close, which stops being true once this todo exists. Reword it
     to: "Pending todos (the first three acknowledged at a milestone close, so `audit-open`
     suppresses them while unchanged; the fourth, filed 2026-12-22 by quick task 261222-vnw, is not
     yet acknowledged):". Then append a fourth bullet naming
     `.planning/todos/pending/2026-12-22-upgrade-spring-boot-4.md`, unscheduled, to weigh when
     scoping the next milestone.
   - **Operator Next Steps:** the first bullet still routes to the already-closed Phase 150. First
     run CLAUDE.md's check: `find .planning/phases -maxdepth 2 \( -name '152-CONTEXT.md' -o -name '152-UI-SPEC.md' \)`.
     If it finds nothing (as at planning), replace the bullet with: "`/gsd-discuss-phase 152`:
     Phase 152 (Public-Facing Docs) has no CONTEXT.md, and its UI hint is no, so there is no
     UI-SPEC. Phase 153 carries the visibility flip and needs the operator's explicit approval at
     that step." If `152-CONTEXT.md` exists, name `/gsd-plan-phase 152` instead.
   - Touch nothing else in STATE.md: not the frontmatter, not the Quick Tasks Completed table (the
     orchestrator appends that row), and not the third Operator Next Steps bullet.
3. Commit the todo and STATE.md together:
   `docs(quick-261222-vnw): file Spring Boot 4 upgrade todo, fix stale STATE.md lines`. Check
   `git show --stat HEAD`.
4. Run the scan from the repo root with Docker running: `bash scripts/security-scan.sh`. Use the
   plain form, not `--posture`, because this is not a milestone close. It takes several minutes,
   so give the Bash call a 600000 ms timeout or run it in the background. Logs go to `TMPDIR`,
   never the repo. Require exit 0 and the exact PASSED banner.
   - **Exit 2 (COULD NOT RUN):** a setup error, never a pass. Fix the cause (for example, Docker
     not running) and re-run.
   - **Exit 1 (FOUND):** if the only findings are the two this plan targets, a step above did not
     land; go back to it. If a new finding appears and it has the same shape (a fixed version
     reachable within the current major through one pom property bump or one lockfile-only
     transitive bump), fix it the same way, in its own `fix(quick-261222-vnw): ...` commit, and
     re-run. Otherwise, stop and report the finding table verbatim. Do not edit
     `.trivyignore.yaml` without a not-affected triage reason.
   - Copy the final banner line and the last few lines of the log into the SUMMARY.
5. Do not `git push` and do not dispatch any workflow. Those steps belong to the interactive
   session.
  </action>
  <verify>
    <automated>
F=.planning/todos/pending/2026-12-22-upgrade-spring-boot-4.md
[ "$(grep -c '^resolves_phase: null' "$F" 2>/dev/null)" -ge 1 ] || exit 1 # [HEAD=error:2 EXPECT>=1 @02280ea7]
for s in 'CVE-2026-118028' 'tools.jackson' '4.2.1' 'not verified' 'tomcat.version' 'jackson-bom.version' 'postgresql.version' 'log4j2.version'; do [ "$(grep -cF "$s" "$F" 2>/dev/null)" -ge 1 ] || exit 1; done # [HEAD=error:2 EXPECT>=1 @02280ea7]
[ "$(grep -cF 'Pending todos (all three' .planning/STATE.md)" = 0 ] || exit 1 # [HEAD=1 EXPECT==0 @02280ea7]
[ "$(grep -cF '2026-12-22-upgrade-spring-boot-4.md' .planning/STATE.md)" -ge 1 ] || exit 1 # [HEAD=0 EXPECT>=1 @02280ea7]
[ "$(grep -cF 'gsd-discuss-phase 150' .planning/STATE.md)" = 0 ] || exit 1 # [HEAD=1 EXPECT==0 @02280ea7]
LOG="$(mktemp "${TMPDIR:-/tmp}/vnw-scan.XXXXXX")"; bash scripts/security-scan.sh > "$LOG" 2>&1; rc=$?; tail -n 12 "$LOG"; echo "log: $LOG rc=$rc"; [ "$rc" -eq 0 ] || exit 1
grep -qxF 'SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside .trivyignore.yaml' "$LOG" || exit 1
    </automated>
  </verify>
  <done>The todo exists, unscheduled, with every fact listed above and no support-date claim.
  STATE.md's Open Items lists four todos with accurate acknowledgement wording, and its first
  Operator Next Steps bullet routes to Phase 152. One docs commit holds both files. The local
  `bash scripts/security-scan.sh` exits 0 with the exact PASSED banner, recorded in the SUMMARY.
  Nothing was pushed or dispatched.</done>
</task>

</tasks>

<threat_model>
This task takes no untrusted external input: it changes two dependency versions, one todo and one
STATE.md section. Per CLAUDE.md rule 4, the register below lists the realistic failure modes, not a
full STRIDE enumeration. ASVS level 1; block on high.

## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Maven Central / registry.npmjs.org to build | The only things crossing are artifacts this repo already depends on: the same groupId/package names at newer patch or minor versions. |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-vnw-01 | Tampering | frontend/package-lock.json hand-port | medium | mitigate | Values come verbatim from npm's own scratch resolution; `npm ci` fails with EINTEGRITY on any wrong integrity and on any lockfile/package.json mismatch; the frontend image's `npm ci` in the scan repeats that proof. |
| T-vnw-02 | Denial of service | frontend/package-lock.json libc fields | medium | mitigate | The lockfile is never overwritten wholesale; the `"libc"` count stays at 22 (Task 2 gate), so the Alpine/musl `npm ci` keeps its platform selection. |
| T-vnw-03 | Denial of service | backend/pom.xml Tomcat 10.1.63 | medium | mitigate | `./mvnw -B test` gates locally; one `./mvnw -B verify` runs the seven real-Tomcat ITs; CI `test-backend` verify gates the deploy on the post-push dispatch. Staying on 10.1.x keeps the Servlet 6.0 contract Boot 3.5 is built against. |
| T-vnw-04 | Repudiation | security-scan result | high | mitigate | The Task 3 gate requires exit 0 AND the exact PASSED line; COULD NOT RUN (exit 2) can never read as a pass, and FOUND stops or loops back to a targeted fix. |
| T-vnw-05 | Elevation of privilege | stale pin below a future parent | low | mitigate | The comment's drop threshold (10.1.63) and the parent's "Bumping this?" comment make the override retire at the next parent bump; the Boot 4 todo records all four. |
| T-vnw-SC | Tampering | npm/Maven dependency changes | high | mitigate | No new package name enters either tree. parse5 and entities are already in the HEAD lockfile and tomcat-embed-* is already resolved, so nothing is [ASSUMED]/[SUS] and there is no legitimacy checkpoint. Versions come only from registry.npmjs.org and repo1.maven.org; trivy rescans both after the change. |
</threat_model>

<verification>
- Task 1 automated gate: three tomcat-embed artifacts at 10.1.63, pom comment and property gates,
  `./mvnw -B test` green; `./mvnw -B verify` outcome recorded.
- Task 2 automated gate: one parse5 at 8.1.1 or later, no 8.0.1 tarball, 22 libc lines, `npm ls`
  clean, `npm run lint && npm run test && npm run build` green after `npm ci`.
- Task 3 automated gate: todo facts present, STATE.md stale lines gone, `bash scripts/security-scan.sh`
  exit 0 with the exact PASSED banner.
- `git log --oneline --grep 261222-vnw` lists the task commits (at least three). At the end,
  `git status --porcelain` shows no modified tracked file and no untracked path outside the quick
  directory: the quick directory's PLAN and SUMMARY are committed by the orchestrator, and no
  scratch file sits in the repo.
</verification>

<success_criteria>
- CVE-2026-118028 and CVE-2026-133245 no longer reachable from `backend/pom.xml`, the backend image
  and `frontend/package-lock.json`; the local scan prints `SECURITY SCAN: PASSED`.
- Backend unit suite and the full frontend gate are green; the IT outcome is recorded honestly.
- The Spring Boot 4 upgrade is a pending, unscheduled todo with verifiable facts and no unverified
  support-date claim.
- Nothing pushed, nothing dispatched; the SUMMARY tells the interactive session to push `main` and
  dispatch Cloud Run CI/CD once.
</success_criteria>

<output>
Create `.planning/quick/261222-vnw-fix-security-scan-found-bump-tomcat-over/261222-vnw-SUMMARY.md` when done
</output>
