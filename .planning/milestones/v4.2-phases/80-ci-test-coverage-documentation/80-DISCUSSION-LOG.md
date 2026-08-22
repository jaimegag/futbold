# Phase 80: CI Test Coverage & Documentation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-08-09
**Phase:** 80-ci-test-coverage-documentation
**Areas discussed:** Todo folding, Suite scope, Requirement text, CI step shape, Step ordering, Assertion home, Anti-circularity, Enumeration coverage, Byte pin, Doc home, Doc staleness, `_helpers.sh` retrofit, Folded-todo scope

---

## Todo Folding

| Option | Description | Selected |
|--------|-------------|----------|
| Orphaned suites → CI | `2026-08-02-orphaned-bash-test-files-not-in-ci.md` — this IS TEST-05/TEST-06 | ✓ |
| Exec-bit normalization | `2026-08-08-new-test-suites-missing-exec-bit.md` — two Phase 79 suites have a shebang but no `+x` | ✓ |
| Backend origin named twice | `2026-08-07-backend-origin-named-twice-across-deploy-paths.md` — ops config, unassigned to a phase | ✓ |

**User's choice:** All three folded.
**Notes:** Claude's stated read was to leave the backend-origin todo deferred (ops config, not test coverage; its files barely overlap the phase). Operator folded it anyway — treated as a deliberate scope widening per the Phase 79 / AR-78-05 precedent, and given its own follow-up question below.

---

## Suite Scope — three or all five?

| Option | Description | Selected |
|--------|-------------|----------|
| All five orphans | Makes criterion 3's "every `*.test.sh` on disk" literally true with no carve-out; all five are DB-free so CI cost is near zero | ✓ |
| Only the three named, with a carve-out | Honors TEST-05 verbatim; needs an exclusion allowlist naming the two Phase 79 suites | |
| Three now, todo for the other two | Smallest diff; leaves criterion 3 unsatisfiable and re-opens the same two files a third time | |

**User's choice:** All five orphans.
**Notes:** Surfaced during scouting — the roadmap (written 2026-08-04) names three orphans out of five suites, but Phase 79 added two more, both deliberately left unwired. Seven suites on disk, five orphaned.

---

## Requirement Text Drift

| Option | Description | Selected |
|--------|-------------|----------|
| Amend REQUIREMENTS.md + ROADMAP | Update counts and named list to match reality so verification reads against true criteria | ✓ |
| Leave as-written, record widening in CONTEXT | Requirements frozen as historical record; the Phase 79 AR-78-05 pattern | |

**User's choice:** Amend REQUIREMENTS.md + ROADMAP.
**Notes:** The amended text must also account for the new `ci-wiring.test.sh` (eight files on disk once this phase lands).

---

## CI Step Shape

| Option | Description | Selected |
|--------|-------------|----------|
| One named step per suite | Phase 77's pattern; readable CI logs, existing grep-based assertions keep working; every future suite hand-added twice | ✓ |
| Single glob loop step | Self-maintaining, no suite can be orphaned again; breaks every literal-invocation-line assertion (D-08, GAP-1, GAP-2) and flattens the log | |
| Loop + per-suite echo/banner | Self-maintenance plus readable logs; still rewrites the grep-based assertions | |

**User's choice:** One named step per suite.
**Notes:** Recorded as `costly` reversibility in CONTEXT — switching to a loop later means rewriting every wiring assertion across two workflows and two suites.

---

## Step Ordering

| Option | Description | Selected |
|--------|-------------|----------|
| DB-free suites first, Docker last | Six DB-free suites run in seconds; container/Flyway suite last, so guard regressions fail fast | ✓ |
| Append new steps after existing ones | Smallest diff to both workflow files; slower feedback on cheap checks | |
| Alphabetical by filename | Deterministic, diffs cleanly against the directory listing; puts the slow suite in the middle | |

**User's choice:** DB-free suites first, Docker last.

---

## Where the Parity Assertion Lives

| Option | Description | Selected |
|--------|-------------|----------|
| New DB-free `ci-wiring.test.sh` | Moves the static block out of the Docker-gated file so it always runs; one suite owns "is CI wired correctly" | ✓ |
| Add it to `confirm-target.test.sh` | Already wired and DB-free; anti-circularity free via existing GAP-1; grows a guard suite with an unrelated concern | |
| Keep it in `db-migration.integration.test.sh` | Zero structural change; stays invisible on any local run without Docker | |

**User's choice:** New DB-free `ci-wiring.test.sh`.
**Notes:** The Docker preflight at `db-migration.integration.test.sh:60-68` `exit 0`s before the wiring assertions — which is exactly how the "five suites" drift survived unnoticed for four days.

---

## Anti-Circularity

| Option | Description | Selected |
|--------|-------------|----------|
| `db-migration` asserts it | Mirrors Phase 77's GAP-1 reasoning verbatim — a sibling asserts the new suite is invoked | ✓ |
| Self-assertion is good enough | Enumeration necessarily includes itself; accepts the hole if its own CI step is deleted | |
| Not applicable — no new suite | For the non-new-file options above | |

**User's choice:** `db-migration` asserts it.

---

## Enumeration Coverage (multi-select)

| Option | Description | Selected |
|--------|-------------|----------|
| Every `*.test.sh` is executable | Closes the exec-bit todo structurally, not just with a one-time `chmod` | ✓ |
| `_helpers.sh` stays 644 and is never invoked | Guards the inverse mistake (bulk `chmod +x *`, or a `bash _helpers.sh` step) | ✓ |
| Both workflows' step *names* match | Catches one workflow silently renaming a step; keeps cross-path log-diffing honest | ✓ |

**User's choice:** All three.

---

## `db-migration.integration.test.sh` Byte Pin

| Option | Description | Selected |
|--------|-------------|----------|
| Pin was scope-local; edit freely | Pin proved Phases 78/79 stayed in scope; it expires here. Not re-pinned | ✓ |
| Edit, then re-pin at the new hash | Keeps byte-pin discipline alive for future phases | |
| Don't touch it at all | Would rule out moving the existing blocks out of it | |

**User's choice:** Pin was scope-local; edit freely.
**Notes:** Must be recorded explicitly so a verifier does not flag the sha256 change as a violation.

---

## DOC-13 Doc Home

| Option | Description | Selected |
|--------|-------------|----------|
| New `scripts/__tests__/README.md` | Matches DOC-13's wording; sits beside the suites; DB-MIGRATION gets a pointer | ✓ |
| Extend `docs/DB-MIGRATION.md` § Test Coverage | One doc, no new file; poor home for CSV-cleanup or identity-scrub suites | |
| Both — README canonical, DB-MIGRATION excerpts | Two places to update — the exact failure mode DOC-13 exists to fix | |

**User's choice:** New `scripts/__tests__/README.md`.

---

## Doc Staleness Guard

| Option | Description | Selected |
|--------|-------------|----------|
| Assert doc names every suite on disk | `ci-wiring.test.sh` already enumerates the directory; an undocumented suite fails CI | ✓ |
| Prose only, no guard | Cheapest; relies on reviewers — which is what already failed | |
| Generate the doc's table from disk | Strongest; per-suite prose still hand-written and stitched in | |

**User's choice:** Assert doc names every suite on disk.
**Notes:** Known limit accepted — proves no suite is missing, not that the prose is accurate.

---

## `_helpers.sh` Retrofit Divergence Policy

| Option | Description | Selected |
|--------|-------------|----------|
| Pure deletion + golden output capture | Byte-identical output before/after; divergence escalates as a decision, never silently absorbed | ✓ |
| Assertion counts as the gate | 13 and 4 stay green; a changed failure *message* still passes | |
| Extend `_helpers.sh` to absorb variants | Keeps retrofit unblocked; grows the shared surface every suite depends on | |

**User's choice:** Pure deletion + golden output capture.

---

## Folded Backend-Origin Todo — Scope

| Option | Description | Selected |
|--------|-------------|----------|
| First-class scope, own task + verification | Phase 79 / AR-78-05 pattern; widens Phase 80 beyond TEST-05/06/DOC-13 | ✓ |
| Cross-reference only | Record in deferred with a pointer; Phase 80 ships TEST-05/06/DOC-13 only | |
| Fold only if it's a one-line rename | Leaves the scope boundary undetermined until plan time | |

**User's choice:** First-class scope, own task + verification.
**Notes:** Claude recommended cross-reference-only; operator chose to widen. Recorded in CONTEXT `<domain>` as a deliberate widening, with the planner instructed to treat it as first-class scope rather than a drive-by edit.

---

## Folded Backend-Origin Todo — Which Fix

| Option | Description | Selected |
|--------|-------------|----------|
| Cross-path consistency assertion | Extend Phase 79's fail-closed preflight to abort on `vars.VITE_API_URL` mismatch; the only option closing the silent-success case | ✓ |
| Rename for symmetry | One name in both paths; costs a repo-variable rename, § A-8 doc rewrite, and deploy coordination | |
| Document and accept | The todo's "honest minimum"; relies on the reader following a checklist | |

**User's choice:** Cross-path consistency assertion.
**Notes:** Left open for research/planning — resolving the backend's custom domain needs a `gcloud` lookup, which is in tension with "preflight runs before any `gcloud` call". The planner must resolve the ordering without relaxing the fail-closed property.

---

## Claude's Discretion

- Exact filename of the new wiring suite (`ci-wiring.test.sh` is a working name), the internal ordering of its assertion blocks, and how it enumerates the directory (glob vs `find`).
- Whether the executable-bit and README-coverage assertions share a loop with the invocation-set check or live in separate labeled blocks.
- Wording and table layout of `scripts/__tests__/README.md`, provided every element DOC-13 names is present per suite.

## Deferred Ideas

- Generating the README's suite table from disk with a CI regeneration check.
- Renaming `BACKEND_URL` → one name across both deploy paths (origin todo option 1).
- A glob-loop `test-scripts` job — revisit if the per-suite step list becomes unwieldy.
