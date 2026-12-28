# scripts/__tests__/

## What lives here

This directory holds the repo's bash guard suites plus one shared assert library.
Every `*.test.sh` file here runs in the `test-scripts` job of both
`.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml`, and that
job gates `deploy` in both — a guard suite going red blocks a deploy in either
direction. `_helpers.sh` is the shared assert library every suite sources; it is
never executed on its own and stays mode `644` by design (sourced, not run).

Every suite checks its own quoted figure below against its live `PASS_COUNT + FAIL_COUNT`
at the end of its own run, via `verify_own_assertion_count` in `_helpers.sh` — so a stale
figure reds that suite's own CI step instead of drifting silently. The figure is
hand-edited when it moves. A suite that early-exits before running any assertion (e.g. a
skipped Docker preflight) never reaches the check and never claims to have passed it.

## Suites

### `ci-wiring.test.sh`

DB-free static enforcement that every suite in this directory is actually invoked,
by name, in both CI workflows, and stays wired over time. Covers: invocation-set
parity between the on-disk `*.test.sh` listing and each workflow's invoked set
(non-vacuous — it fails loudly rather than passing on an empty directory walk),
every suite's executable bit, `_helpers.sh` staying non-executable and never
invoked as its own CI step, step-name parity between the two workflows for the
same suite, (D-11) that every suite's filename is documented in this README, and
(RUN-06) that the backend/frontend `--min-instances` values agree between
`.github/workflows/ci-cloudrun.yml` and `scripts/deploy-cloudrun.sh`. Does
**not** prove a wired suite's own assertions are correct — only that it is
invoked. **41 assertions.** Run: `bash scripts/__tests__/ci-wiring.test.sh`

### `ci-verify-backend-origin.test.sh`

DB-free stubbed-`gcloud` suite for `scripts/ci-verify-backend-origin.sh`, the
fail-closed gate that aborts the Cloud Run deploy when `secrets.VITE_API_URL`
does not match any origin `gcloud` resolves for the backend service (D-13).
Covers: a resolved custom domain mapping matching `VITE_API_URL`, the
`run.app` URL fallback matching when no domain mapping exists, a mismatch
against both candidates, a non-zero exit from either the domain-mappings or
services-describe lookup, an empty candidate set (both lookups succeed but
resolve nothing), a sibling (frontend) service's domain never satisfying the
backend check, trailing-slash normalization, each required input missing
in turn, and an IAM permission denial on the domain-mappings lookup — which
must fail closed like any other failure while additionally naming the missing
permission, and which a *generic* lookup failure must NOT report (so the
diagnosis is a classification, not an always-on banner). `gcloud` is replaced
with a capture-only, mode-driven stub on `PATH`, so nothing is actually
executed. Deliberately does **not** verify the real `gcloud` command forms or
`--format` field names — only a live dispatch of **Cloud Run CI/CD** can prove
those; this suite proves the resolution/comparison logic fails closed.
**29 assertions.**
Run: `bash scripts/__tests__/ci-verify-backend-origin.test.sh`

### `ci-check-maven-config.test.sh`

DB-free fixture suite for `scripts/ci-check-maven-config.sh`, the fail-closed check that
turns `test-backend` red in both workflows when a `maven.config` or `jvm.config` file in
`backend/.mvn/` carries a flag that skips tests or hides their failures (IN-03, TEST-31,
TEST-32). Covers: a `-DskipTests` in a `maven.config` and `-DskipTests=true` in a
`jvm.config` each exiting 1 with an output line naming the file and the flag; a mixed
fixture of any `skip` in any capitalisation, `failIfNoSpecifiedTests`, `-Dtest=` and
`-Dit.test=`, where harmless tokens (`-T 1C`, `-Xmx1g`) are never reported and the
output order is fixed (maven.config first, jvm.config second); a representative set, not
every combination, of `test=` and `it.test=` after `-D` or `--define`, by `=`, by a
space and by a line break, `--fail-never`, `-fail-never`, `-fn` and
`maven.test.failure.ignore` (also in a `jvm.config`), each exiting 1 with the file and
the flag on one line; a CRLF file with several flags, one split over two lines, reported
on one line; the harmless `-Dfoo.latest=1` and `-Dfoo-fn=1` passing; a `.mvn` with
neither file, and a flag-free plus a 0-byte file, passing with the exact `PASSED` line;
a missing directory exiting 2; the committed tree passing from any cwd; a file holding a
NUL byte still naming its flag; a flag holding a byte that is not valid UTF-8 still
named (can go red on macOS only); and `/` as the argument named as `/` in the output.
Every fixture directory is built in a `mktemp -d` and removed on exit; nothing is
committed. It was red-checked at Phase 151 against a stub subject that always exits 0,
and at Phase 155 the new failing cases were red against the Phase 151 script.
Deliberately does **not** verify the workflow wiring (no static pin, by design). Any
later spelling is accepted.
**42 assertions.**
Run: `bash scripts/__tests__/ci-check-maven-config.test.sh`

### `ci-classify-backend-failure.test.sh`

Behavioural suite for `scripts/ci-classify-backend-failure.sh`, the D-06 reporter
that tells a reader of a red backend build whether the cause was container
infrastructure or a real assertion. Invokes the real, unmodified script — never a
copy — against ten fixtures plus a bounded-evidence check: a realistic ryuk/Docker-500
log and a realistic postgres startup-timeout log, both carrying the reactor-wide
`Tests run:` summary line every real Failsafe run emits (both shapes **measured** on
2026-08-24, not invented), a genuine assertion failure, a clean log (must yield UNKNOWN
rather than manufacture a verdict), both families at once (must report infrastructure
first), unreadable/absent input (must fail closed), an application HTTP 500 alongside a
real assertion failure (must classify as a test failure, not infrastructure — WR-03),
a log line beginning with a GitHub Actions workflow-command marker (must be rendered
inert in the emitted evidence, not survive verbatim — IN-04), and a genuine test ERROR
(a thrown exception, `Failures: 0, Errors: 1` — must classify as a test failure, not
UNKNOWN — WR-05). Every verdict assertion matches the whole verdict phrase
(`CLASSIFICATION: <VERDICT> —`) rather than a substring another verdict's banner also
contains, so a fixture can no longer pass unchanged if the classifier only ever emitted
the wrong verdict (WR-02). Runs the subject under `bash`, matching every other suite in
this directory.

The genuine-assertion, clean, mixed, and HTTP-500 fixtures carry a `TC_PREAMBLE` — two
routine Testcontainers INFO lines copied VERBATIM from a real captured, genuinely GREEN
`mvn -B test -Dtest=V13BackfillMigrationIT` run — because every real `test-backend` log
carries that preamble unconditionally, and a fixture that omitted it certified behaviour
that never occurs (WR-07). This is what makes the suite structurally capable of
observing a class of bug it previously could not: before 84-12, `INFRA_PATTERN` matched
two of those routine preamble lines even on a healthy run, so a genuine regression
appended to that same real capture classified `MIXED — INFRASTRUCTURE first ... re-run,
do NOT quarantine`, and the plain `TEST FAILURE` verdict was unreachable in production
(CR-01) — proven, RED-then-reverted, by re-adding the deleted logger-name alternative
back to `INFRA_PATTERN` and observing four fixtures fail.

**What it deliberately does not prove:** that the pattern set covers every failure
shape Docker and Testcontainers can produce. It proves the classification logic
*given* a log — which is why the UNKNOWN verdict exists, and why the live CI
dispatch in 84-04 is the complementary evidence. **23 assertions.**
Run: `bash scripts/__tests__/ci-classify-backend-failure.test.sh`

### `confirm-target.test.sh`

DB-free golden matrix for the type-to-confirm destructive-import guard shared by
`db-import-railway.sh` and `db-import-cloudsql.sh` via `scripts/lib/confirm-target.sh`
— URL decomposition, sanitization, target-name derivation, typed-name comparison,
the four degenerate-URL rejection shapes, and the structural anti-re-inlining check
that the guard exists in exactly one place, and (OPS-18) rejection of any of the five
libpq connection-overriding query parameters, and (OPS-18 / R-86-01-a) that
`derive_target_db` precedes the first real `psql` call in both importers, and (OPS-30, OPS-31)
that `db-import-cloudsql.sh` refuses a too-new, a header-less and a zero-row pre-V18 dump with
`SQL_INSTANCE_CONN` set and before the proxy start, with its refusal call preceding the proxy
line, and (review IN-01) that a dash-leading dump path is still searched as a file. Deliberately has no
stubbed `psql` or `cloud-sql-proxy` on `PATH` — it never needs one. **155 assertions.**
Run: `bash scripts/__tests__/confirm-target.test.sh`

### `csv-cleanup.test.sh`

DB-free suite for `scripts/csv-cleanup.sh`, the Google Sheets CSV export cleaner:
parser bug fixes (trailing field trim, all-comma row handling, sub-line trailing
commas), BOM removal, default vs `--in-place` mode behavior, and error paths
(missing arg, nonexistent file, unknown flag). Uses a committed fixture pair
(`csv-cleanup-dirty.csv` / its cleaned counterpart), never a live CSV. **13
assertions.** Run: `bash scripts/__tests__/csv-cleanup.test.sh`

### `db-import-local.test.sh`

DB-free suite for `scripts/db-import-local.sh`. Every case exits on a guard
(missing `.sql` argument, nonexistent file) before any database connection is
attempted — a dummy `LOCAL_DATABASE_URL` is set so the file guard trips rather
than a connection error, and a static assertion pins the default connection
string literal in the script. **4 assertions.**
Run: `bash scripts/__tests__/db-import-local.test.sh`

### `db-migration.integration.test.sh`

Drives the real, unmodified `db-export-railway.sh`, `db-import-railway.sh`, and
`db-import-local.sh` end-to-end against a throwaway `postgres:16` container on a
fixed, non-default host port (55432), Flyway-migrated via the `flyway/flyway`
image. Asserts actual restored row and field data (not just exit codes): data
fidelity, importer idempotency, that the type-to-confirm guard aborts *before*
the destructive `TRUNCATE` (proven by surviving rows, not exit code alone), and
cross-database portability. Also carries the D-06 anti-circularity backstop
asserting `ci-wiring.test.sh` is itself invoked by both workflows. Deliberately
does **not** exercise `db-export-cloudsql.sh` / `db-import-cloudsql.sh` — both
shell out to `cloud-sql-proxy`, which cannot run in CI; that pair's guard body is
covered indirectly (it is structurally identical to the Railway pair, enforced
by `confirm-target.test.sh`'s anti-re-inlining check), and the proxy lifecycle
itself is verified manually only — see `docs/DB-MIGRATION.md` § Test Coverage.
It also proves that `db-import-local.sh` and `db-import-railway.sh` refuse a too-new or a
pre-V18 dump before any table listing or prompt, with the target's state signature
unchanged (OPS-30, OPS-31). **72 assertions.** Run: `bash scripts/__tests__/db-migration.integration.test.sh`

### `deploy-cloudrun-resolution.test.sh`

DB-free golden capture of `scripts/deploy-cloudrun.sh`'s identity-resolution
contract — every emitted `gcloud`/`docker` command line, including `--port=80`
and `--min-instances=1`, is pinned so a future edit cannot silently drop a flag,
reorder an argument, or change the Artifact Registry derivation. `gcloud` and
`docker` are replaced with capture-only stubs on `PATH`, so nothing is actually
executed. Every identity value used is synthetic. Also proves the OPS-17
cross-path origin gate (`scripts/ci-verify-backend-origin.sh`), now invoked
from `deploy-cloudrun.sh` immediately before the frontend image build: the
stub resolves a synthetic backend origin so the golden capture includes the
gate's two lookups, and a separate case proves a stale `VITE_API_URL` aborts
before the frontend image is built. **41 assertions.**
Run: `bash scripts/__tests__/deploy-cloudrun-resolution.test.sh`

### `doc-links.test.sh`

Static enforcement that every repo-relative path cited by a **live** doc
resolves on disk. Actionable means a reader is expected to follow the path
today: `CLAUDE.md`, `README.md`, `SECURITY.md`, `docs/*.md`, `.planning/ROADMAP.md`,
`.planning/STATE.md`, `.planning/todos/pending/*.md`, `.planning/seeds/*.md`,
`.planning/quick/*.md`. The set is the `SCAN_FILES` array in the suite — nothing
else configures it. A `pending/` todo citation also resolves against `completed/`,
since todos move between those two directories by design; the run prints a NOTE
naming any that did.
Extracts inline-backtick spans and markdown link targets, skips globs and
`<placeholder>` forms, and strips trailing `:LINE` refs before checking.

Exists because archiving a milestone moves phase directories out of
`.planning/phases/` and silently breaks every live doc citing one — the v4.2
close broke 11 references across 8 files, including two *runnable* commands in
`CLAUDE.md` whose whole purpose is post-`/gsd-update` recovery. Historical
records (`.planning/PROJECT.md`, `MILESTONES.md`, `RETROSPECTIVE.md`, and all
of `.planning/milestones/`) are excluded by design: they narrate renames, so
citing a now-absent path is correct there. Carries a non-vacuity floor — fewer
than 40 extracted paths fails, so a broken extractor cannot pass green. Gitignored
citations are skipped, including an absent directory under a directory-only rule
such as `backend/target/`. **7 assertions.**
Run: `bash scripts/__tests__/doc-links.test.sh`

### `archive-policy.test.sh`

Behavioral checks for CLAUDE.md's `## Planning Directory Archive Policy` section (DOC-14)
and for whether that policy has actually been executed against the current `.planning/`
backlog (DOC-15). Does not duplicate `doc-links.test.sh`'s dead-path-citation territory
(DOC-16).

The closed-enumeration check derives top-level `.planning/` entries from `git ls-tree HEAD`
— tracked state only, never `ls` — and asserts every one is classified in the section's
table; an untracked runtime file (`.planning/milestone.lock`, `.gsd/`) was never meant to
get a row and is deliberately excluded by using `ls-tree` over `ls`. Execution checks: no
quick task with a written SUMMARY remains under `.planning/quick/` (a PLAN-only, in-flight
task legitimately does), and no file under `.planning/research/` is byte-identical to a
`.planning/milestones/v*-RESEARCH-*.md` counterpart (a fresh research pass after the next
`/gsd-new-milestone` legitimately repopulates the directory, so absence is never asserted).
`.planning/ui-reviews/` is deliberately not covered — it is gitignored, so an absence
assertion would pass vacuously in every clean checkout and red on every legitimate
`/gsd-ui-review` rerun; no non-vacuous formulation was found.
**11 assertions.**
Run: `bash scripts/__tests__/archive-policy.test.sh`

### `failsafe-binding.test.sh`

Static enforcement that the Maven Failsafe binding making the Testcontainers
ITs gate a deploy is still present, complete, and reachable from CI. **Requires a
capability-probed mikefarah `yq` on `PATH`** (D-08): every structural verdict this
suite makes about `backend/pom.xml` and both workflow files is decided by PARSING
them with `yq`, never by line/regex matching against their text — three consecutive rounds
of patching the specific reproduced grep bypass (a relocation, a skip flag, a
same-line XML comment, a trailing shell operator, an attributed configuration
element, a mis-scoped guard) each left an adjacent one open, so the category was
removed instead of the spelling (84-09/84-10). **Text matching in the VERDICT path is
zero** by the corpus's own construction (every `POM-*`/`WF-*` rule below queries the
parsed document); the text matching that survives in this suite at all is in its
fixture-derivation helpers — `line_containing()`, `pom_failsafe_bounds()`,
`wf_step_bounds()` — which grep/awk the live pom/workflow files by design to DERIVE
corpus fixtures and never decide a verdict. The durable guarantee against a
text-matching regression reintroducing a decided verdict is `BYPASS_CORPUS`/
`HEALTHY_CORPUS` below, which locks every spelling this suite has needed to defeat by
calling the shipped verdict functions directly (89-02, D-89-19): a prior name-shaped
`[self]` assertion attempted to encode the same guarantee by pattern-matching a
literal, braced variable spelling and was retired after being measured to miss five of
eight tested reintroduction spellings — a property-shaped guarantee (the corpus,
proven against real functions) replaced a name-shaped one, rather than adding a second
check beside it. `require_parser()` runs
before any assertion, with no `CI` conditional and no skip branch: an absent or
wrong-flavour `yq` is RED in every environment. Non-vacuity anchors (`pom_anchor_ok`
on the pom side, a steps-sequence-length check on the workflow side) are checked
before any parsed verdict is trusted, because `yq -p=xml`/`yq` return `null` or an
empty sequence at exit 0 on a malformed or truncated document — a silent "nothing
found, assume clean" that must not be mistaken for a real absence.

`pom_binding_offenders()` carries every pom rule: plugin membership under
`<build><plugins>`, declaration uniqueness anywhere in the document, both the
`integration-test` and `verify` goals bound (binding only the first runs the ITs
without ever failing the build — the original defect in a new costume),
`failIfNoTests=true`, `classesDirectory` pinned past the Spring Boot fat jar, no
local `<version>` overriding the parent's pin, no execution-level
`<configuration>` (attributed or bare — this would double the full Testcontainers IT
run), no `disabledWithoutDocker` escape hatch, and no Failsafe
rerun knob. Every rule reasons about the Failsafe element as a PARSED SUBTREE, so
child order inside `<plugin>` cannot hide a fact — a `<version>` or
`<configuration>` written above `<artifactId>` is still just a key on the same map.

As of 84-16, the Failsafe element's key sets are CLOSED at all three levels rather
than read as two named facts: `POM-PLUGIN-KEYSET` / `POM-CONFIG-KEYSET` /
`POM-EXEC-KEYSET` / `POM-EXECUTION-KEYSET` allow-list the `<plugin>` element, its
`<configuration>` node, its `<executions>` node, and its single `<execution>` — an
unrecognised knob (an invented `argLine`, an `inherited`) is an offender by
construction rather than because it was added to a forbidden list.
`POM-CONFIG-KEYSET` closes both the `<skipITs>`/`<testFailureIgnore>`
reproductions from the round-3 review by construction. `POM-SKIP-PROPERTY` is a
DIFFERENT kind of rule — a whole-document SHAPE rule over key-name substring
(case-insensitive `skip`, plus the two named hazards `testFailureIgnore` and
`failIfNoSpecifiedTests`) — covering the maven-property and different-plugin-element
skip routes the closed key sets structurally cannot see, because they only reason
about the Failsafe node itself. Its own stated boundary: it is open against a skip
mechanism whose key name does not contain the token, an accepted residual because
`POM-CONFIG-KEYSET` already covers the Failsafe node's own configuration
exhaustively.

`workflow_gate_offenders()` carries every workflow rule, locating the maven step
and the classifier step by `name` within the parsed `test-backend` steps sequence
and reasoning about each step's own keys: `WF-SKIP-FLAG` (a named-diagnosis check,
kept for readability alongside the property below it that already subsumes it) bans
a test-skipping flag in the maven step's comment-stripped `run:` scalar, the `it`
Spring profile, job-level read-only `permissions`, `shell: bash` on the maven step
itself, the classifier ordered after the maven step by parsed sequence index, and no
retry — an action, a `continue-on-error`, or a hand-rolled shell loop.

As of 84-15, the maven step's shell program and its environment are constrained as
WHOLE PROPERTIES rather than a list of individual facts. `WF-RUN-BODY` requires the
comment-stripped, blank-stripped, per-line-trimmed `run:` body to equal EXACTLY the
pinned two-line allowed program — subsuming and replacing the earlier separate
invocation-line, pipefail-presence, and hand-rolled-retry checks, since a body that
equals the allowed program necessarily contains every fact any of those checked and
cannot be defeated by an appended statement (a trailing `exit 0`, a `set +e`
pairing, an `ERR` trap) whose spelling was never seen. `WF-ENV-CLOSED` closes the
maven step's own `env` key set to exactly `{SPRING_PROFILES_ACTIVE,
TESTCONTAINERS_RYUK_DISABLED}` (the D-05 reaper-disable lives here).
`WF-ENV-CASCADE-CLOSED` closes the two nodes that cascade a variable into that step
without appearing in it — the `test-backend` job's own `env` node and the
workflow's top-level `env` node, both to zero keys — under an asserted precondition
(no `container` node on the job) rather than an assumed one; its own code comment
states this scope explicitly, including the fourth cascade location
(`container.env`) and the image-baked-`ENV` remainder that neither this rule nor
any rule over the parsed document can reach (see the residuals note in CLAUDE.md's
Testing & Verification section). `WF-ENV-INJECTION` catches a step earlier in the
job writing into `$GITHUB_ENV`, labelled honestly as partial: a third-party
Action's own internal write to that file is not visible in the workflow document at
all. The D-06 classifier is now pinned by WHOLE VALUE rather than substring —
`WF-CLASSIFIER-PATH` requires the classifier step's `run:` line to equal the exact
pinned invocation, and `WF-CLASSIFIER-GUARD` requires its `if:` to equal the exact
pinned `failure() && steps.backend-tests.outcome == 'failure'` expression — closing
a superstring path and a negated guard that a substring/containment test admitted.

The D-03 quarantine ledger (every `@Disabled` IT must carry a reason plus a filed
todo) is extracted into a single `ledger_offenders()` function used by BOTH the live
check and a synthetic fixture harness run immediately after it. The annotation is
matched by SHAPE (`DISABLE_SHAPE`), not by one literal spelling (WR-04): it admits
both the short `@Disabled` and fully-qualified `@org.junit.jupiter.api.Disabled` forms,
while excluding a JUnit conditional annotation like `@DisabledOnOs` (a platform
condition, not a quarantine) and an `@Disabled` mention inside a `//` comment on an
otherwise enabled class. Before this fix the fully-qualified form was invisible to the
ledger entirely (`candidates=0 offenders=0` on a real, legal quarantine — the live
check then printed the reassuring "zero @Disabled ITs" PASS line over a tree that had
one), while the bare substring match ALSO false-flagged both non-quarantine shapes. The
filed-todo match is anchored to the class name using surrounding non-identifier
characters (portable across BSD and GNU grep without relying on `\b`), so a todo naming
a differently-suffixed class (e.g. `FooITCase`) cannot satisfy the requirement for
`FooIT`. The harness — all paths under a `mktemp -d`, never `backend/src/test` —
exercises a bare `@Disabled` with no reason, an `@Disabled` with a reason but no filed
todo, a correctly filed `@Disabled`+todo pair (the discrimination case, proving the
other two aren't vacuously red), a near-miss where a todo exists but doesn't name the
class, the fully-qualified form with no filed todo (must be an offender), a conditional
annotation (must not be a candidate), and a commented-out annotation (must not be a
candidate). On a tree with zero `@Disabled` ITs (today's state) the live check's PASS
line states explicitly that it evaluated 0 candidates, rather than reading as an
unqualified proven pass. `*IT.java` files are Java source, not one of D-08's two
structured subjects, so the `disabledWithoutDocker` check over them stays a plain text
search.

**What it deliberately does not prove:** it never runs a build. It cannot tell you
whether a live IT passes — only that the machinery which would catch a failing one is
still wired. 84-01's injected-failure proof covers the runtime half. Keep it that way:
the `test-scripts` job runs this suite on every push, so making it invoke maven would add
minutes to that job and make Docker a dependency of a DB-free check — the fixture harness
above runs entirely under its own `mktemp` directory and touches nothing in
`backend/src/test`, preserving that constraint.

**When a new way to silently un-gate the ITs is discovered, add it to `BYPASS_CORPUS`
as one delimited-record array entry — a generic op (`after-line`/`before-line`/
`replace-in-line`/`delete-line`) if it fits an existing multi-user op, a new named
branch under `apply_corpus_mutation()`'s `bespoke` case only if it genuinely cannot
(95-02, D-04: no single-user op) — and confirm it reds. Never add a pattern, and
never open another verification round.** Each of the three
prior rounds (84-02, 84-05..08, and the review that produced 84-11) closed the ONE
reproduced spelling and left an adjacent one open for the next round to find; 84-11
is what changes that economics. `BYPASS_CORPUS` (one id per distinct rule signature,
by construction as of 89-02 — see D-89-06/D-89-09) and `HEALTHY_CORPUS` (16 ids, as of
84-16) run every named spelling against the SAME `pom_binding_offenders()`/
`workflow_gate_offenders()` the live check above calls — never a copy of their
logic, following the `ledger_offenders()` precedent above — deriving each fixture
from the LIVE pom/workflow files by textual mutation into its own `mktemp -d`
(chained onto the D-03 ledger fixture harness's EXIT trap), never committed.
`HEALTHY_CORPUS` is the other half of the same claim: a guard that reds on healthy
input is its own outage, which the first review's own fix code failed to avoid.
Assertion-count-stability holds by construction here too: the corpus emits exactly
SIX assertions (a non-vacuity floor, one accumulated all-ids-agree assertion, and
one accumulated no-mutation-was-inert assertion — 84-14/WR-03 — per corpus)
regardless of how many ids either array carries — proven in 84-11 by adding a
throwaway 25th bypass id and observing the assertion count hold, then removing it
(84-11-SUMMARY.md). Both non-vacuity floors are the corpora's CURRENT sizes with no
slack below them; as of 89-02 (D-89-08) `BYPASS_NONVACUITY_FLOOR` is compared with
EQUALITY rather than `>=`, an exact pin that reds on growth as well as shrinkage —
`HEALTHY_NONVACUITY_FLOOR` keeps the original `>=` comparison (D-89-10). Raising
either floor is part of adding an id, not a separate step. `literal_replace()` (the
fixture-mutation primitive) requires **perl** on `PATH`, alongside `yq`, for its
dependency-free literal (non-regex) substring replace — see the suite's own
`require_perl()` for why bash's `${var/pattern/replacement}` was rejected.

As of 84-14, `workflow_gate_offenders()` also proves the deploy-gate edge itself
as a CLOSED PROPERTY of the job graph: the deploy job's `needs:` array, as a set,
must equal every other job key in the file, and the deploy job may carry no `if:`
condition at all — so a job added without being wired into the gate, or a
condition that would let the deploy run over a failing dependency, is caught by
construction rather than by a named list. The second rule's completeness depends
on the first: it is the set-equality rule that leaves no intermediate gating job
whose condition could launder a failure through, so a legitimate condition (a
branch filter, say) now requires a deliberate allowance to this rule's own set.

**Round-4 residuals, named rather than left implied (see CLAUDE.md's Testing &
Verification section for the full list with reasons):** the WR-07 second-`<execution>`
diagnosis defect (fails closed, never a bypass); `require_parser()`'s capability probe
rejecting an absent or differently-named `yq` but never proven against a mikefarah-shaped
tool that returns plausible-but-*wrong* answers to the probe's own queries (WR-10,
restated as R-88-01 in Phase 88); the self-discipline assertion's un-attempted structural
half; two cosmetic classifier reporting issues (IN-01, IN-02); a third-party GitHub
Action's own `$GITHUB_ENV` write, invisible to any rule over this parsed document;
and the cascade surface beyond `WF-ENV-CASCADE-CLOSED`'s scope (`container.env` and
an image's own baked-in `ENV`). None of these leaves the guard green on a route this
suite currently claims to close — each is a decision to defer, not an oversight.

**31 assertions.** Lowered from 33 by 89-02 (D-89-19): the name-shaped `[self]` D-08
self-discipline check (a non-vacuity floor plus one `assert_eq`, two counted checks) was
deleted — it survived on merit, not on funding, and CLAUDE.md already recorded that five
of eight tested reintroduction spellings passed it unnoticed. The property-shaped
guarantee it duplicated, `BYPASS_CORPUS`/`HEALTHY_CORPUS` calling the shipped verdict
functions directly, is unaffected and remains the durable check.
Run: `bash scripts/__tests__/failsafe-binding.test.sh`

### `identity-scrub.test.sh`

Committed regression gate against re-hardcoding GCP identity into the
deployment-facing scripts, the CI workflow, or the docs. Matches structural
*shapes* (a service-account address, a Cloud SQL instance connection name, an
Artifact Registry path, a numeric project id) whose identity-bearing component
is a bare literal rather than a variable reference or placeholder — not a literal
grep for retired real values, which would itself be a committed hit of what it
forbids. Deliberately does **not** cover production hostnames (no structural
signature to match without an allowlist or a copy of the real value); that gap
is closed instead by a one-time repo-wide search plus both hostnames now
resolving from configuration rather than being hardcoded. **45 assertions.**
Run: `bash scripts/__tests__/identity-scrub.test.sh`

### `seed-demo.test.sh`

DB-free validation for `scripts/seed-demo.sh` and `scripts/seed-demo.sql`, the
synthetic-data seeder used to capture README screenshots. Covers the
`guard_url()` rejection matrix (query-string override, multi-host, wrong
dbname, non-localhost host — applied to both `DEMO_DATABASE_URL` and
`DEMO_ADMIN_URL`), a positive assertion that the seed's synthetic roster and
opponents never name a real person, and asset/wiring checks — that every
`docs/images/*.png` file `README.md` references actually exists on disk, with
a broken-image-link guard, and a derived guard (CR-01) that every `INSERT INTO
<table> (id, ...` statement in `seed-demo.sql` has a matching
`setval(pg_get_serial_sequence(...))` line — the table list is parsed from the SQL
file itself, never hardcoded, so a future id-seeded table added without its sequence
reset is caught the same way `team_standings` was missed once in code review. Every
case rejects, or asserts static content,
before any database connection is attempted, so no Postgres/Docker is
required — but a missing image asset it checks for is a counted FAIL, not a
skip. Never modifies `scripts/seed-demo.sh`, `scripts/seed-demo.sql`,
`README.md`, or `docs/images/` — all are read-only subjects. **61 assertions.**
Run: `bash scripts/__tests__/seed-demo.test.sh`

## Prerequisites and skip behaviour

Two suites in this directory carry a hard prerequisite; every other suite always
runs, with none.

- **`failsafe-binding.test.sh` requires a capability-probed mikefarah `yq` on
  `PATH`** (D-08, Phase 84 gap-closure round 3; capability probe added Phase 88) —
  hard `exit 1` in every environment, never a skip, because the suite's pom and
  workflow verdicts are decided by PARSING those files with it, not by line/regex
  matching. Install locally with
  `brew install yq`; it is preinstalled on `ubuntu-latest`, and both CI
  workflows also verify it explicitly at the top of `test-scripts` (alongside
  `psql`/`pg_dump`) so a missing parser fails loudly before any suite runs.
  84-11 adds a second hard preflight on the SAME suite: `require_perl()`
  needs **`perl`** on `PATH` for the bypass/healthy corpus's literal fixture
  mutation (see the suite subsection above). Also a hard `exit 1`, never a
  skip. Unlike `yq`, neither CI workflow verifies `perl` explicitly in the
  `Verify psql and pg_dump are the expected major, and yq is on PATH` step — it is universally
  preinstalled as a base component of `ubuntu-latest` and macOS, so its
  absence would be a very unusual signal worth a loud failure rather than a
  guarded preflight. This is a documented gap, not an oversight: if it is
  ever wrong, add `perl --version` to that same step.
- **`db-migration.integration.test.sh`** has three preflights, three different
  behaviours:
  - **`psql` and `pg_dump` on `PATH`, both at `PG_EXPECTED_MAJOR`** (written once
    in `scripts/lib/pg-major.sh`) — hard `exit 1` always, never a skip, naming the
    binary, the major found and the expected major, before the Docker check
    (TEST-30). The scripts under test invoke the host binaries directly.
  - **Docker daemon unavailable** — prints `SKIPPED` to stderr and exits `0`
    locally, but hard-fails (`exit 1`) when `CI=true`, so the CI leg can never
    silently no-op. Note: a **hung** Docker daemon and an **absent** one both fail
    `docker info` identically, so both print the same `SKIPPED` line and exit 0
    locally — a green local run does not prove the CI leg actually ran.
  - **Host port 55432 busy** — hard `exit 1` always, never a skip. The suite
    refuses to proceed because a later `TRUNCATE` targets `127.0.0.1:55432`, and
    it cannot identify what else is listening there.

For the rest, briefly, why each needs nothing:

- `deploy-cloudrun-resolution.test.sh` replaces `gcloud` and `docker` with
  stubs on `PATH` — capture-only for `docker` and most `gcloud` calls, plus
  one case in the `gcloud` stub that resolves a synthetic backend origin so
  the OPS-17 gate it now exercises has something to compare against.
- `db-import-local.test.sh` sets a dummy local URL so a file guard trips before
  any connection is attempted.
- `db-migration.integration.test.sh`'s own subject scripts aside, the other
  DB-free suites never touch a database at all.
- `seed-demo.test.sh` rejects by string inspection before any `psql` call,
  though it does read the repo `README.md` and assert the `docs/images/*.png`
  files it references exist — a missing asset there is a counted FAIL, not a
  skip.
- `csv-cleanup.test.sh` uses a committed fixture.
- `identity-scrub.test.sh` is pure regex over committed files.
- `confirm-target.test.sh` is DB-free with deliberately no stubbed `psql` or
  `cloud-sql-proxy` on `PATH`.
- `ci-wiring.test.sh` reads two YAML files, `scripts/deploy-cloudrun.sh`, and this
  directory's listing — grep/awk throughout, no external parser.
- `doc-links.test.sh` reads committed markdown and stats the paths it finds.
- `ci-classify-backend-failure.test.sh` builds fixture logs in a `mktemp -d` and runs the
  real classifier over them — no build, no Docker, no network.
- `ci-verify-backend-origin.test.sh` replaces `gcloud` with a capture-only,
  mode-driven stub on `PATH`.
- `ci-check-maven-config.test.sh` builds fixture `.mvn` directories in a `mktemp -d` and runs
  the real script over them.

## Running them

Each suite runs standalone with no arguments:

```bash
bash scripts/__tests__/archive-policy.test.sh
bash scripts/__tests__/ci-check-maven-config.test.sh
bash scripts/__tests__/ci-classify-backend-failure.test.sh
bash scripts/__tests__/ci-verify-backend-origin.test.sh
bash scripts/__tests__/ci-wiring.test.sh
bash scripts/__tests__/confirm-target.test.sh
bash scripts/__tests__/csv-cleanup.test.sh
bash scripts/__tests__/db-import-local.test.sh
bash scripts/__tests__/db-migration.integration.test.sh
bash scripts/__tests__/deploy-cloudrun-resolution.test.sh
bash scripts/__tests__/doc-links.test.sh
bash scripts/__tests__/failsafe-binding.test.sh
bash scripts/__tests__/identity-scrub.test.sh
bash scripts/__tests__/seed-demo.test.sh
```

Docker is required only for `db-migration.integration.test.sh`. `failsafe-binding.test.sh`
additionally requires `yq` and `perl` on `PATH` (see Prerequisites above). Every other
suite runs with nothing beyond bash and the coreutils already on a developer
machine or a fresh `actions/checkout@v5` runner.

## Adding a new suite

For a new `<name>.test.sh` to pass `ci-wiring.test.sh`, it must:

1. Exist as `*.test.sh` directly in this directory (not a subdirectory).
2. Be executable — both `chmod +x scripts/__tests__/<name>.test.sh` **and**
   `git update-index --chmod=+x scripts/__tests__/<name>.test.sh`, because the
   executable bit is tracked in the git index and a plain `chmod` alone will
   not survive a fresh checkout.
3. Be invoked by an identically-named step in both `.github/workflows/ci-cloudrun.yml`
   and `.github/workflows/ci-railway.yml`.
4. Have its filename appear literally in this README (the section you're
   reading now).

`ci-wiring.test.sh` proves no suite is *missing* from this README — it does not
prove the prose describing any suite is *accurate*. Keep this file honest by
hand.
