---
phase: 74
phase_name: "db-migration-ephemeral-postgres-test"
project: "Futbold"
generated: "2026-07-26"
counts:
  decisions: 10
  lessons: 7
  patterns: 10
  surprises: 7
missing_artifacts: []
---

# Phase 74 Learnings: DB-Migration Ephemeral-Postgres Test

## Decisions

### Do not refactor the guard in the phase that first tests it (D-13)
The duplicated type-to-confirm guard in `db-import-railway.sh` / `db-import-cloudsql.sh` was **not** extracted into `scripts/lib/confirm-target.sh`, even though the originating todo suggested it. All five `scripts/db-*.sh` files stayed byte-for-byte unmodified for the entire phase.

**Rationale:** SC-1's "real, unmodified" wording *is* the point of the phase — the test must prove the scripts an operator actually runs are safe. Refactoring destructive guard code in the same phase that first tests it means the test never validates the version that shipped. Deferred until this suite exists as the regression net.
**Source:** 74-CONTEXT.md (D-13), 74-05-SUMMARY.md

---

### State the coverage gap honestly rather than stub the proxy (D-02)
The Cloud SQL export/import pair was left out of automated coverage instead of being faked. `docs/DB-MIGRATION.md` distinguishes three tiers explicitly: *directly exercised*, *covered indirectly*, *manually verified only* — naming `cloud-sql-proxy` as the specific unverified leg.

**Rationale:** `db-export-cloudsql.sh`/`db-import-cloudsql.sh` shell out to `cloud-sql-proxy`, which cannot run in CI. Stubbing the proxy would produce a test that passes without testing anything. An honest gap beats a fake test. The indirect-coverage claim was verified, not assumed — a `diff` confirmed the Cloud SQL importer's TRUNCATE/type-to-confirm/`psql -f` body is identical to the Railway importer's.
**Source:** 74-CONTEXT.md (D-02), 74-02-SUMMARY.md

---

### A dedicated `test-scripts` job in BOTH workflows, not a step inside `test-backend` (D-08)
Planning discovered the roadmap's success criterion was written against a repo that no longer existed. SC-3 said "wired into the CI backend job," but `test-backend` exists only in `ci-railway.yml` — the demoted, manual-only secondary. The primary Cloud Run workflow had *no test jobs at all*.

**Rationale:** Wiring only into `test-backend` would have satisfied SC-3's letter while leaving the primary deploy path ungated. The decision satisfies SC-3's *intent* instead, and gave `ci-cloudrun.yml` its first-ever `needs:` gate.
**Source:** 74-CONTEXT.md (D-08), 74-05-SUMMARY.md

---

### Apply schema with the `flyway/flyway` Docker image, not `psql -f` (D-04)
Schema comes from mounting the real `backend/src/main/resources/db/migration` at `/flyway/sql` and running `migrate`.

**Rationale:** Gives genuine Flyway semantics — correct version ordering (a plain glob sorts V1, V10…V13, V2), checksums, and a real `flyway_schema_history` table, without which the exporters' `--exclude-table=flyway_schema_history` flag would go untested. Docker was already a hard requirement, so this added no new dependency and **no `backend/pom.xml` change**.
**Source:** 74-CONTEXT.md (D-04), 74-01-SUMMARY.md

---

### Purpose-built fixture, deliberately decoupled from `seed-demo.sql` (D-05)
`scripts/__tests__/db-migration-fixture.sql` was authored fresh rather than reusing the existing demo seed.

**Rationale:** `seed-demo.sql` is owned by the Phase 73 README-screenshot workflow. Coupling this test's exact-field assertions to it would mean every screenshot retune silently breaks the migration test.
**Source:** 74-CONTEXT.md (D-05), 74-01-SUMMARY.md

---

### Fixed non-default port 55432, hardcoded for legibility (D-07)
The port is a literal, not derived at runtime. Similarly, the Flyway JDBC host was hardcoded as the literal container name rather than interpolating `${CONTAINER_NAME}`.

**Rationale:** Makes SC-1's "can never touch a real dev/prod DB" property visible on inspection rather than something a reader must trace through variable assignments. A `grep` confirms at a glance that container-name DNS — not `localhost`/`host.docker.internal` — is what's used.
**Source:** 74-CONTEXT.md (D-07), 74-03-SUMMARY.md

---

### Skip locally without Docker, hard-fail when `CI=true` (D-09)
Exit 0 with a `SKIPPED` banner when `docker info` fails — unless `CI=true`, in which case fail loudly.

**Rationale:** Mirrors the Testcontainers `disabledWithoutDocker` spirit so a developer without Docker isn't blocked, without letting the CI leg silently no-op — which is how this class of gate rots.
**Source:** 74-CONTEXT.md (D-09), 74-05-SUMMARY.md

---

### Did not retrofit the two existing bash tests onto `_helpers.sh`
D-11 permitted refactoring `csv-cleanup.test.sh` / `db-import-local.test.sh` onto the new shared helper library; the executor declined.

**Rationale:** Kept blast radius to two new files, which keeps D-12's "unmodified and still passing" evidence trivially strong. A green run of untouched files is stronger evidence than a green run of files you just edited.
**Source:** 74-01-SUMMARY.md

---

### Kept new assertion helpers local to the integration test file, not in `_helpers.sh`
`assert_not_grep`, `assert_nonzero_exit`, `derive_target_db`, and `state_signature` were defined directly in `db-migration.integration.test.sh`.

**Rationale:** The plan's frontmatter declared `files_modified` as exactly one file. Keeping the diff's blast radius matching what was planned made the D-12 re-verification trivial.
**Source:** 74-04-SUMMARY.md

---

### Declined to delete pre-existing out-of-scope repo debris
A stray `scratchpad/` directory and two old `railway-export-*.sql` dumps were found during the Phase 74 residue check and logged to `deferred-items.md` rather than removed.

**Rationale:** CLAUDE.md's rule — "only ever `rm` a path you created in this session, never a pre-existing directory you did not write." Deleting another session's real local export dumps is outside an executor's authority to judge as safe. (Resolved later by the user during UAT: `scratchpad/` deleted, the dumps moved to `local/`.)
**Source:** 74-04-SUMMARY.md, 74-05-SUMMARY.md, deferred-items.md, 74-UAT.md

---

## Lessons

### A safety check specified against host-native Postgres can be unsatisfiable under Docker
The plan specified `assert_ephemeral_target` accept `inet_server_addr() IS NULL OR within 127.0.0.0/8 OR = ::1`, mirroring `seed-demo.sh` (which talks to a host-native Postgres). Against the container it failed *even for the correct database*: Docker NATs the forwarded port, so the containerized Postgres observes the connecting socket's address on its own bridge subnet (e.g. `172.18.0.2`), never `127.0.0.1`.

**Context:** As literally specified, the guard would have hard-aborted against the harness's own legitimate ephemeral database — a false positive making the harness permanently non-functional. Fixed by additionally accepting the per-run `NETWORK_SUBNET` captured via `docker network inspect`, ANDed with (not substituting for) the marker and known-name checks.
**Source:** 74-03-SUMMARY.md (Deviations — auto-fixed bug), 74-VERIFICATION.md

---

### An exit code alone cannot prove an abort happened *before* the destructive statement
Testing that a wrong typed DB name makes the importer exit non-zero is insufficient — it cannot distinguish "aborted before TRUNCATE" from "truncated, then failed."

**Context:** D-03.3 therefore required surviving-row evidence: after the aborted import, `players.name` id=1 is still `Ada Fixture` and `players` still has 3 rows, with the full `state_signature` unchanged. This is the difference between testing the exit path and testing the safety property.
**Source:** 74-CONTEXT.md (D-03.3), 74-04-SUMMARY.md

---

### A roadmap success criterion can be written against a repo state that no longer exists
SC-3's phrase "the CI backend job" assumed a single CI workflow with a `test-backend` job gating deploys. In reality `test-backend` lived only in the demoted manual-only Railway workflow, and the primary Cloud Run workflow shipped to production with zero test jobs.

**Context:** Caught at discuss/plan time rather than execution. Satisfying the criterion literally would have left the actual risk untouched — a reminder to check whether a criterion's premises still hold before implementing it.
**Source:** 74-CONTEXT.md (D-08)

---

### A guard called only on its happy path is untested, no matter how many times it runs
`assert_ephemeral_target()` was invoked at 9 call sites and passed every time — but all 9 pointed at legitimate ephemeral databases, so only the PASS branch ever executed. Its ABORT branch, the actual safety property, had zero coverage in the committed suite.

**Context:** Found by `/gsd-validate-phase`, *after* the security audit had already passed the guard. A future refactor broadening the subnet clause or dropping the marker check would have left all 53 assertions green while the guard silently stopped guarding. The abort branch had been demonstrated once via a disposable scratch copy that was deliberately discarded — a demonstration is not a regression test.
**Source:** 74-VALIDATION.md

---

### Security review and coverage review ask different questions
The security audit examined the guard closely, called it "the single most important safety control," scrutinized the mid-execution subnet amendment, and correctly concluded it *preserves* the safety property. It still passed a guard that had no test proving it rejects anything.

**Context:** "Is this control correct?" and "is this control protected against future regression?" are separate questions, answered by separate gates. Passing one does not imply the other.
**Source:** 74-SECURITY.md, 74-VALIDATION.md

---

### `git add` before a pending edit silently drops content from the commit
In 74-05 Task 3, `git commit` ran for a todo file-move before an in-place `Edit` to the just-moved file had been staged. The first commit captured only the rename; the closing note plus `REQUIREMENTS.md`/`deferred-items.md` changes landed unstaged.

**Context:** Caught immediately by the post-commit clean-tree check and folded into a follow-up commit rather than an amend (per the "always create NEW commits" rule). The post-commit `git status` check is what made this a five-second fix instead of lost work.
**Source:** 74-05-SUMMARY.md (Process note)

---

### The primary deploy path still lacks backend/frontend test gates
Phase 74 gave `ci-cloudrun.yml` its first-ever test gate, but only on `test-scripts`. Backend and frontend suites still gate solely the demoted, manual-only `ci-railway.yml`.

**Context:** Surfaced by the user during UAT as a "fundamental doubt." Root cause is drift, not decision: `ci-cloudrun.yml` was created deploy-only in Phase 38 (`f24c1bc`) and the gates were never backfilled when Cloud Run became primary in v2.5. Both workflows being `workflow_dispatch`-only bounds the blast radius but doesn't close the gap. Filed as a pending todo.
**Source:** 74-UAT.md (Follow-Ups, test 7)

---

## Patterns

### `assert_ephemeral_target(url)` — live-connection-only pre-destructive guard
Queries the **live connection**, never parses the URL string. Requires ALL of: a marker string from `shobj_description(oid,'pg_database')` on `current_database()`; the database name being one of the known test DBs; and `inet_server_addr()` being loopback, a unix socket, or within this run's own Docker subnet. Hard-exits 1 on any mismatch — never a counted test FAIL.

**When to use:** Any future harness in this repo that drives a destructive script. Copy verbatim, adapting only the marker string and known-name list. URL strings lie (multi-host URLs, `?host=` overrides, hijacked ports); the live connection doesn't.
**Source:** 74-03-SUMMARY.md, 74-SECURITY.md

---

### `COMMENT ON DATABASE` as an ephemeral-target marker
Stamp throwaway databases with a marker comment, then require it before any destructive operation.

**When to use:** Whenever you need proof that a database is disposable. Uniquely suited: it survives `TRUNCATE`, is **not** carried by `pg_dump --data-only`, cannot be forged by a dump file, and no real dev/prod database would ever carry it unless someone deliberately and self-defeatingly set it by hand.
**Source:** 74-03-SUMMARY.md

---

### `state_signature(url)` — composite comparison unit
A single psql query producing row counts + `max(id)` + sequence `last_value` + a named field, joined with `|`, cast to `::text` explicitly before concatenation.

**When to use:** As the comparison unit for both idempotency and abort-evidence checks. Catches what a bare row count misses: duplicate-append bugs move `max(id)`/`last_value`, partial-truncate bugs move the counts.
**Source:** 74-04-SUMMARY.md

---

### `derive_target_db(url)` — re-derive, never hardcode, the string under test
Mirrors `db-import-railway.sh`'s own `sed` transform to compute the type-to-confirm string rather than hardcoding `futbold_migr_target`.

**When to use:** Whenever a test must supply a value the implementation derives. If the implementation's derivation changes, the test *breaks* instead of silently diverging into testing nothing.
**Source:** 74-04-SUMMARY.md

---

### `mktemp -d` subshell isolation for scripts that write to CWD
Invoke CWD-writing scripts as `( cd "${WORKDIR}" && env VAR=… bash "${SUBJECT}" )` where `WORKDIR="$(mktemp -d)"`, removed by the harness trap.

**When to use:** Any script under test that writes output relative to the working directory. `db-export-railway.sh` writes `railway-export-$(date +%Y%m%d).sql` into CWD — without the `cd`, every test run would litter the repo.
**Source:** 74-04-SUMMARY.md, 74-VALIDATION.md

---

### Omit `id` from fixture INSERTs so sequences advance deterministically
The fixture writes no explicit `BIGSERIAL` ids, letting rows land at ids 1..N in insertion order and leaving `players_id_seq.last_value = 3`.

**When to use:** Whenever sequence state is part of what you assert. Explicit ids leave sequences at 1 and make `last_value` assertions meaningless.
**Source:** 74-01-SUMMARY.md

---

### Install the cleanup trap before any resource exists
`trap cleanup EXIT INT TERM` is registered before `docker network create` and before `docker run`, with `|| true` on every cleanup step so one failure doesn't skip the rest.

**When to use:** Any script creating external resources. Registering the trap *after* creation leaves a window where a Ctrl-C leaks a container holding a port. Verified across normal completion, preflight abort, and mid-run hard-abort.
**Source:** 74-03-SUMMARY.md

---

### Testing a guard that calls `exit 1`, via subshell exit-code capture
`( assert_ephemeral_target "${BAD_URL}" ) >/dev/null 2>"${LOG}" || RC=$?` — only the subshell dies, so the suite survives to assert on `RC`. Pair with a grep of the captured stderr to prove rejection happened for the *right reason*, not an incidental connection failure.

**When to use:** Testing any hard-abort safety control. This is what closed the phase's own coverage gap without modifying the guard.
**Source:** 74-VALIDATION.md

---

### `assert_nonzero_exit(label, rc)` — assert on a captured code, don't re-invoke
Asserts against an already-captured exit code rather than re-running the command the way `assert_exit_code` does.

**When to use:** When the command under test is destructive and cannot safely be re-run inside a helper.
**Source:** 74-04-SUMMARY.md

---

### Keep duplicated CI job bodies byte-identical, enforced by an automated `diff`
The `test-scripts` job is copied across both workflows, with a `diff` in the plan's verify step asserting the two copies match.

**When to use:** When deliberately duplicating CI config instead of abstracting it. Two copies that silently drift on what they actually run is worse than one gate — the diff check makes drift a build failure rather than a discovery.
**Source:** 74-05-SUMMARY.md

---

## Surprises

### The plan's safety check would never have passed against its own legitimate target
Docker's port-forwarding NAT meant the loopback-only `inet_server_addr()` check was unsatisfiable for this container topology — not a subtle edge case but a guaranteed false positive on every run.

**Impact:** Required an in-flight amendment (commit `92a4d0e`) to the phase's most safety-critical function. Later independently assessed by the security auditor as *preserving* rather than weakening the property, since the amendment ANDs a per-run-random subnet with the still-load-bearing marker check.
**Source:** 74-03-SUMMARY.md, 74-SECURITY.md

---

### The Docker daemon died mid-verification
Docker Desktop became transiently unavailable during Task 2's fixture validation (`500 Internal Server Error` on the socket ping).

**Impact:** Required a full restart and a from-scratch re-run of the container-create → Flyway-migrate → fixture-load → assert → cleanup sequence. No code or plan defect; ~20 min plan duration includes the recovery. A stale container/network from the aborted run had to be removed before retrying.
**Source:** 74-01-SUMMARY.md

---

### `docker ps -aq --filter name=…` returned intermittent API errors
The filtered form intermittently returned `500 Internal Server Error` when probed outside a running script, while unfiltered `docker ps -a` worked fine.

**Impact:** Verification commands had to fall back to unfiltered listing. Not a harness defect — the harness's own cleanup tolerates errors via `|| true` regardless.
**Source:** 74-03-SUMMARY.md

---

### The repo root already held debris from earlier sessions
A stray `scratchpad/` directory (three ROADMAP edit buffers, two containing only the literal string `placeholder`) and two June 2026 `railway-export-*.sql` dumps predated the phase.

**Impact:** The `scratchpad/` case is the fifth recurrence of a problem CLAUDE.md already documents (Jul 2/8/13/22) — a gitignored stray directory accumulates silently and gets mistaken for deletable junk. Both were left for the user, who deleted `scratchpad/` and moved the dumps to `local/` during UAT.
**Source:** 74-04-SUMMARY.md, 74-05-SUMMARY.md, deferred-items.md

---

### A passing security audit did not imply the control was regression-protected
The security auditor scrutinized `assert_ephemeral_target` in depth — including the mid-execution amendment — and passed it. The Nyquist audit then found the same control had no test for its rejection path.

**Impact:** Two gates, two different questions, and the gap lived between them. Closed by adding a negative test, taking the suite from 53 to 67 assertions.
**Source:** 74-SECURITY.md, 74-VALIDATION.md

---

### `phase.complete` reported success while updating only half the ROADMAP
The CLI returned `roadmap_updated: true` but wrote only the progress-table row, leaving the Phase 74 checkbox as `[ ]`.

**Impact:** Required a manual edit. Phase 73's entry shows the same inconsistency (checked, but missing the `— N plans ✓ date` suffix that 70–72 carry), suggesting a recurring quirk worth watching at the next milestone rather than a one-off.
**Source:** .planning/STATE.md, .planning/ROADMAP.md

---

### PROJECT.md was missing Validated entries for two earlier phases
Closing Phase 74 revealed that Phases 70 and 73 had never had their Validated entries written, while 71 and 72 had.

**Impact:** Backfilled during this transition — POS-01–06, DOC-10–12, and TEST-02/03 are now all represented. Left unfixed, `/gsd-complete-milestone`'s requirement cross-reference would have reported orphans at milestone close.
**Source:** .planning/PROJECT.md, .planning/STATE.md
