# Phase 80: CI Test Coverage & Documentation - Context

**Gathered:** 2026-08-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Every bash test suite that exists on disk actually runs in the `test-scripts` job of **both**
`.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml`, gating `deploy`; the
two suites still carrying copy-pasted assert helpers are retrofitted onto the shared
`_helpers.sh`; and `scripts/__tests__/` gains a doc telling a contributor, per suite, what it
covers, how to run it, its prerequisites, and its local-skip vs `CI=true` hard-fail behavior.

**Requirements:** TEST-05, TEST-06, DOC-13.

### Scouted surface — the roadmap's "five suites" is stale

The roadmap and REQUIREMENTS were written 2026-08-04 and name **three** orphaned suites out of
**five** total. Phase 79 then added two more suites, both deliberately left unwired ("Phase 80
owns workflow edits"). The real state on disk today:

| Suite | Assertions | In CI today? | Needs Docker/DB? |
|---|---|---|---|
| `confirm-target.test.sh` | 77 (124 after Phase 78) | ✅ both workflows (Phase 77) | no |
| `db-migration.integration.test.sh` | 70 | ✅ both workflows (Phase 74) | **yes** — Docker + psql/pg_dump |
| `seed-demo.test.sh` | 48 | ❌ orphaned | no — DB-free by design |
| `csv-cleanup.test.sh` | 13 | ❌ orphaned | no |
| `db-import-local.test.sh` | 4 | ❌ orphaned | no |
| `deploy-cloudrun-resolution.test.sh` | 39 | ❌ orphaned — **added Phase 79** | no |
| `identity-scrub.test.sh` | 45 | ❌ orphaned — **added Phase 79** | no |

**Seven suites, five orphaned.** ROADMAP criterion 3 ("every `*.test.sh` on disk is invoked by
both workflows") is unsatisfiable unless the two Phase 79 suites are wired too — see D-01/D-02.

### Deliberate scope widening (operator decision, 2026-08-09)

The `2026-08-07-backend-origin-named-twice-across-deploy-paths.md` todo is folded into this phase
as **first-class scope with its own plan task and its own verification** — not a drive-by edit.
The orchestrator flagged that it is ops-config work, not test coverage, and that its files
(`scripts/deploy-cloudrun.sh`, `ci-cloudrun.yml` env/preflight blocks, `docs/CLOUD-RUN-SETUP.md`)
barely overlap what TEST-05/06/DOC-13 opens; the operator chose to fold it in anyway. See D-13.
This mirrors the Phase 79 / AR-78-05 precedent.

</domain>

<decisions>
## Implementation Decisions

### Suite scope & requirement text

- **D-01:** **All five orphaned suites are wired**, not just the three TEST-05 names — so
  `seed-demo`, `csv-cleanup`, `db-import-local`, `deploy-cloudrun-resolution`, and
  `identity-scrub` all run in both workflows. Rationale: this makes criterion 3's "every
  `*.test.sh` on disk" literally true with no carve-out (an exclusion allowlist is itself a place
  drift can hide), and all five are DB-free so the added CI cost is near zero.

- **D-02:** **`REQUIREMENTS.md` (TEST-05, TEST-06, DOC-13) and `ROADMAP.md` § Phase 80 are amended
  in this phase** to match reality — seven suites on disk, five orphaned — rather than freezing the
  stale counts and documenting the widening only in CONTEXT. Verification then reads against true
  criteria. **A new suite (`ci-wiring.test.sh`, D-05) makes it eight on disk once this phase lands
  — the amended text must count it.**

### CI wiring shape

- **D-03:** **One named step per suite** in both workflows — Phase 77's exact pattern — not a
  `for f in scripts/__tests__/*.test.sh` glob loop. Named steps identify the failing suite at a
  glance in the CI log, and every existing wiring assertion keeps working unmodified.
  — **Reversibility:** costly — every wiring assertion (`[D-08]` block, GAP-1, GAP-2, and the new
  enumeration in D-07) matches on the literal invocation line
  `bash scripts/__tests__/<name>.test.sh`; switching to a loop later means rewriting all of them
  in two workflow files plus two test suites.

- **D-04:** **Step order: DB-free suites first, `db-migration.integration.test.sh` last.** The six
  DB-free suites run in seconds; the container/Flyway suite runs in minutes. A guard regression
  fails CI fast instead of after container setup.

### Where CI-wiring enforcement lives

- **D-05:** **A new DB-free `scripts/__tests__/ci-wiring.test.sh` owns all static CI-wiring
  assertions.** The existing `[D-08]`, GAP-1, and GAP-2 blocks **move out of**
  `db-migration.integration.test.sh` into it. Rationale: those assertions are pure static checks
  over two YAML files and a directory listing, yet their current home `exit 0`s on the Docker
  preflight (`db-migration.integration.test.sh:60-68`) **before** reaching them — which is exactly
  how the "five suites" drift survived unnoticed. In the new home they run on every local
  invocation, Docker or not.

- **D-06:** **Anti-circularity: `db-migration.integration.test.sh` asserts `ci-wiring.test.sh` is
  invoked by both workflows.** Mirrors Phase 77's GAP-1 reasoning verbatim — a suite asserting its
  own CI presence is circular (delete its CI step and the self-assertion never runs), so a sibling
  suite must assert it. Deleting the `ci-wiring` step then makes a *different* suite fail loudly.

- **D-07:** The on-disk enumeration in `ci-wiring.test.sh` asserts **four** properties while it is
  already walking `scripts/__tests__/`:
  1. every `*.test.sh` on disk is invoked by **both** workflows (the strengthened criterion 3);
  2. every `*.test.sh` on disk is **executable** — the structural close for the exec-bit todo (D-12);
  3. `_helpers.sh` stays mode `644` and is **never invoked** as a CI step — guards the inverse
     mistake (a bulk `chmod +x *`, or a `bash _helpers.sh` step);
  4. both workflows' **step names** for the same suite match — catches one deploy path silently
     renaming a step, keeping log-diffing between the two paths honest.

- **D-08:** **The `db-migration.integration.test.sh` byte-pin expires here.** Phase 78 D-14 /
  Phase 79 D-10 pinned it at sha256
  `504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1` to prove *those* phases did
  not touch a file outside their scope. Phase 80 legitimately owns CI wiring, so it edits the file
  freely (D-05, D-06) and **does not re-pin** at a new hash. Record this explicitly so a verifier
  does not flag the hash change as a violation.

### `_helpers.sh` retrofit (TEST-06)

- **D-09:** **Pure deletion + golden output capture.** Capture each suite's full output before the
  change, delete the local helper definitions, add `source "${SCRIPT_DIR}/_helpers.sh"`, then
  assert the output is **byte-identical** after. Assertion counts alone (13 and 4) are not the
  gate — a helper whose *failure message* changed still passes that, and the failure path is the
  part that matters in a guard suite.
  **If any local helper turns out to differ from the shared one, that divergence is escalated as a
  decision — never silently absorbed, and `_helpers.sh` is not widened to accommodate it without
  an explicit call.** (Scouting suggests all four differing-named helpers —
  `csv-cleanup`'s `assert_eq`/`assert_contains`/`assert_file_exists`, `db-import-local`'s
  `assert_exit_code`/`assert_grep` — are already textually identical to `_helpers.sh`, so the
  retrofit should be a pure deletion; verify, don't assume.)

### Documentation (DOC-13)

- **D-10:** **New `scripts/__tests__/README.md` is canonical.** Matches DOC-13's wording
  ("`scripts/__tests__/` carries documentation") and sits where a contributor looks — beside the
  suites. `docs/DB-MIGRATION.md` § Test Coverage gets a **pointer, not a second copy**; its
  existing migration-specific prose (including the manual-only `cloud-sql-proxy` caveat) stays.

- **D-11:** **The doc is guarded against staleness by assertion.** `ci-wiring.test.sh` — already
  enumerating the directory for D-07 — additionally asserts every `*.test.sh` filename appears in
  `scripts/__tests__/README.md`. A new undocumented suite then fails CI. Known limit: this proves
  no suite is *missing*, not that the prose is *accurate*.

### Sequencing

- **D-14:** **TEST-05 before TEST-06 within the phase** (ROADMAP criterion 3's own note). The
  strengthened enumeration assertion is only meaningful — and only passes — once every suite is
  actually wired.

### Claude's Discretion

- Exact filename of the new wiring suite (`ci-wiring.test.sh` is the working name), the internal
  ordering of its assertion blocks, and how it enumerates the directory (glob vs `find`).
- Whether the executable-bit and README-coverage assertions live in the same loop as the
  invocation-set check or in separate labeled blocks.
- Wording and table layout of `scripts/__tests__/README.md`, provided every element DOC-13 names
  is present per suite (coverage, how to run, prerequisites, local-skip vs `CI=true` hard-fail).

### Folded Todos

- **`2026-08-02-orphaned-bash-test-files-not-in-ci.md`** (`resolves_phase: 80`) — this todo *is*
  TEST-05/TEST-06. Carries forward its own instruction to **confirm none of the newly-wired suites
  have hidden assumptions that fail on a fresh CI runner**; scouting says all five orphans are
  DB-free, but `seed-demo.test.sh` also asserts `README.md` image wiring and `docs/images/` asset
  existence — verify those hold on a clean `actions/checkout@v5` tree.

- **`2026-08-08-new-test-suites-missing-exec-bit.md`** (`resolves_phase: 80`) —
  **D-12:** normalize the mode on the two Phase 79 suites. The bit is git-tracked, so `chmod` alone
  will not land it:
  ```bash
  chmod +x scripts/__tests__/deploy-cloudrun-resolution.test.sh \
           scripts/__tests__/identity-scrub.test.sh
  git update-index --chmod=+x scripts/__tests__/deploy-cloudrun-resolution.test.sh \
                              scripts/__tests__/identity-scrub.test.sh
  ```
  Constraints: **do not `chmod +x` `_helpers.sh`** (sourced, never run — 644 is correct); mode
  changes must not alter file *contents*; both suites stay green (39 and 45 assertions).
  Recurrence is closed structurally by D-07(2), not by the one-time `chmod`.

- **`2026-08-07-backend-origin-named-twice-across-deploy-paths.md`** (`resolves_phase: TBD`) —
  folded as **first-class scope** by operator decision (see `<domain>` § Deliberate scope
  widening).
  **D-13: the fix is the todo's option 2 — a cross-path consistency assertion**, not a rename and
  not documentation-only. Both names stay (`BACKEND_URL` locally, `vars.VITE_API_URL` in CI);
  Phase 79's fail-closed CI preflight is extended to abort when `vars.VITE_API_URL` disagrees with
  the backend service's resolved custom domain. Rationale (the todo's own): this is the only
  option that closes the **silent-success** case — a stale `VITE_API_URL` deploys green and breaks
  in the browser, because the value is baked into the frontend image at build time and read as a
  module-level const for the life of the bundle.
  **Binding constraints:** do not weaken the preflight into a warning that continues (Phase 79
  established it as fail-closed **before any build or `gcloud` call**, and that property is what
  makes the config-incomplete window safe); `--port=80` on the frontend deploy and
  `--min-instances=1` on the backend must survive any workflow edit.
  **Open for research/planning, not pre-decided:** resolving the backend service's custom domain
  requires a `gcloud` lookup, which sits in tension with "preflight runs before any `gcloud`
  call" — the planner must resolve whether the check moves to a second fail-closed gate after
  authentication but still before any build, or is satisfied some other way. Do not silently
  relax the fail-closed ordering to make the lookup fit.
  — **Reversibility:** reversible — the assertion is additive; it renames nothing and changes no
  published variable contract.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope & requirements
- `.planning/ROADMAP.md` § Phase 80 — goal and the four success criteria (**criteria 1 and 4 name
  stale suite counts — amended per D-02**)
- `.planning/REQUIREMENTS.md` § Test Coverage & Documentation — TEST-05, TEST-06, DOC-13 (same
  staleness; same amendment)
- `.planning/todos/pending/2026-08-02-orphaned-bash-test-files-not-in-ci.md` — the originating todo
- `.planning/todos/pending/2026-08-08-new-test-suites-missing-exec-bit.md` — exec-bit fix, exact
  `git update-index` commands, and the `_helpers.sh` 644 constraint
- `.planning/todos/pending/2026-08-07-backend-origin-named-twice-across-deploy-paths.md` — the
  folded ops todo; § Options (option 2 is D-13), § Constraints, § Failure mode

### CI wiring — the files being edited
- `.github/workflows/ci-cloudrun.yml` §`test-scripts` (lines 47–60) and `deploy.needs` (line 64)
- `.github/workflows/ci-railway.yml` §`test-scripts` (lines 47–60) and `deploy.needs` (line 64)
- `scripts/__tests__/db-migration.integration.test.sh:60-68` — the Docker preflight that `exit 0`s
  before the wiring assertions (the reason for D-05)
- `scripts/__tests__/db-migration.integration.test.sh:84-155` — the `[D-08]` / GAP-1 / GAP-2 blocks
  being moved, including the `assert_grep_regex` helper defined inline there and the GAP-2
  set-equality comparison the enumeration replaces

### Suites and shared library
- `scripts/__tests__/_helpers.sh` — the shared assert library; its header comment still states
  `db-import-local`/`csv-cleanup` are "NOT retrofitted in this phase (D-11 discretion)" and
  **must be updated** once TEST-06 lands
- `scripts/__tests__/csv-cleanup.test.sh` and `scripts/__tests__/db-import-local.test.sh` — the two
  retrofit subjects
- `scripts/__tests__/seed-demo.test.sh`, `deploy-cloudrun-resolution.test.sh`,
  `identity-scrub.test.sh` — the other three orphans being wired
- `docs/DB-MIGRATION.md` § Test Coverage — gets a pointer to the new README (D-10), not a copy

### Prior-phase decisions that bind here
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-VALIDATION.md` § GAP-2 and
  § "Known Limitation — parity is not completeness" — the assertion this phase strengthens, and
  the sibling-suite anti-circularity reasoning D-06 reuses
- `.planning/phases/79-cloud-identity-de-hardcoding/79-CONTEXT.md` — D-02 (required vs defaulted),
  D-05 (secrets/vars split), D-06 (derivation over duplication) — all bear on D-13
- `.planning/phases/79-cloud-identity-de-hardcoding/79-04-PLAN.md` §`<naming_contract>` — the
  binding list of ten repository secrets/variables the D-13 preflight extends
- `CLAUDE.md` § "Deployment — Frontend Port" (`--port=80`), § "Team branding env vars" (why a wrong
  `VITE_*` value is invisible to file inspection and fixed for the life of a bundle), § "Testing &
  Verification" (the `test-scripts` job's role in gating both deploys)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`scripts/__tests__/_helpers.sh`** — `assert_eq`, `assert_contains`, `assert_file_exists`,
  `assert_file_absent`, `assert_exit_code`, `assert_grep`, `assert_row_count`,
  `assert_field_equals`, `print_results`, plus the `PASS_COUNT`/`FAIL_COUNT` counters. Five of
  seven suites already source it. The new `ci-wiring.test.sh` sources it too.
- **`assert_grep_regex`** — currently defined inline inside `db-migration.integration.test.sh`
  (line ~96) purely for the `needs:[^]]*test-scripts` check. It moves with the block in D-05;
  whether it lands in `_helpers.sh` or stays local to `ci-wiring.test.sh` is discretion.
- **Phase 77's CI step pattern** — `- name: Run <thing> tests` / `run: bash scripts/__tests__/<x>.test.sh`,
  byte-identical between the two workflow files. D-03 replicates it five more times.

### Established Patterns
- **Static CI-wiring assertions live in a *sibling* suite, never self-asserted** (Phase 77 GAP-1).
  D-06 is a direct application.
- **Both workflows carry an identical `test-backend` / `test-frontend` / `test-scripts` job set,
  and both gate `deploy` on all three** — parity is the property, not byte-identical files.
- **Local-skip vs `CI=true` hard-fail** — `db-migration.integration.test.sh` prints `SKIPPED` and
  exits 0 without Docker locally, but hard-fails when `CI=true`. This is precisely the behavior
  DOC-13's README must state per suite. (Memory note: a *hung* daemon and an *absent* one both
  print SKIPPED and exit 0 — worth saying in the README.)
- **Guard suites unset ambient env** (`unset PGHOST PGPORT … DATABASE_URL`) before invoking a
  subject, so an operator's exported vars can never redirect a destructive script.

### Integration Points
- `test-scripts` job in both workflows → gains five steps (D-01/D-03/D-04) plus one for
  `ci-wiring.test.sh` (D-05) = seven suites invoked, eight files on disk counting `_helpers.sh`.
- `db-migration.integration.test.sh` → loses the three static blocks, gains the one-line D-06
  assertion.
- `_helpers.sh` header comment → must stop claiming the two suites are un-retrofitted.
- `ci-cloudrun.yml` "Verify required repository configuration" preflight (lines ~83–105) → the
  D-13 consistency check attaches here or to a successor gate.

</code_context>

<specifics>
## Specific Ideas

- The operator's framing throughout: **an assertion that walks the directory beats a hand-kept
  list.** Every enumeration property in D-07 and D-11 exists because the hand-kept list already
  failed — the roadmap said "five suites" four days after there were seven.
- `_helpers.sh` at mode `644` is *correct*, not an oversight, and must be protected from a
  well-meaning bulk `chmod +x` (D-07 property 3).
- D-09's byte-identical golden capture over "the tests still pass" reflects the same instinct
  Phase 79 used for `deploy-cloudrun.sh`: prove behavior-preserving, don't assert it.

</specifics>

<deferred>
## Deferred Ideas

- **Generating `scripts/__tests__/README.md`'s table from disk** (considered as a DOC-13 option,
  not chosen) — CI would assert the committed doc matches regenerated output. Rejected for now
  because the per-suite prose (prerequisites, skip behavior) is hand-written anyway; D-11's
  filename-coverage assertion gets most of the value for far less machinery.
- **Renaming `BACKEND_URL` → one name across both deploy paths** (the origin todo's option 1) —
  not chosen; D-13 takes the assertion route instead. Still available later if the two-name
  contract becomes a real burden; it costs a GitHub repo-variable rename plus a `§ A-8` doc
  rewrite landing in the same change.
- **A glob-loop `test-scripts` job** (option 2 under D-03) — genuinely self-maintaining, and worth
  revisiting if the per-suite step list ever becomes unwieldy. Blocked today by every wiring
  assertion matching literal invocation lines.

### Reviewed Todos (not folded)
- `2026-08-03-migrate-mockbean-to-mockitobean.md` and
  `2026-08-03-player-builder-default-annotations.md` — matched on generic keywords only; both are
  already mapped to **Phase 81** (BACK-02, BACK-03).
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — already mapped to **Phase 83**
  (TOOL-01, TOOL-02); targets `~/.claude/gsd-core/`, outside this repo.

</deferred>

---

*Phase: 80-ci-test-coverage-documentation*
*Context gathered: 2026-08-09*
