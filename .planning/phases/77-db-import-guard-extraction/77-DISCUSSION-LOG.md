# Phase 77: DB Import Guard Extraction - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-08-02
**Phase:** 77-DB Import Guard Extraction
**Areas discussed:** Extraction boundary, Reaching the guard DB-free, Library contract, Manual Cloud SQL run

---

## Extraction boundary

### Q1 — How much of the confirmation section moves into `scripts/lib/confirm-target.sh`?

| Option | Description | Selected |
|--------|-------------|----------|
| Type-to-confirm only | Move just the `TARGET_DB` sed + typed-name prompt + comparison (railway:38-50, cloudsql:54-66) — the part that IS byte-identical today. Table query, warning and y/N stay put. Smallest diff, matches OPS-10's literal wording, nothing has to change to make the two halves agree. | ✓ |
| Whole confirmation section | Move table query, warning, y/N and type-to-confirm into one `confirm_target()`. More duplication removed, but requires parameterizing the platform label and resolving cloudsql's hardcoded display against railway's derived one — a behavior change inside a byte-identical refactor. | |
| Type-to-confirm + display target | Type-to-confirm block plus the sanitized `DISPLAY_TARGET` derivation, fixing cloudsql's hardcoded string. Closes a genuine inconsistency at the cost of one deliberate output change. | |

**User's choice:** Type-to-confirm only
**Notes:** → D-01. The third option's substance came back via Q2/Q3 anyway, arriving at the same
place by a route that keeps the boundary reasoning explicit.

### Q2 — What happens to cloudsql's hardcoded `Target DB: futbold @ 127.0.0.1` (line 46)?

| Option | Description | Selected |
|--------|-------------|----------|
| Leave it, file a todo | Untouched — keeps output byte-identical so OPS-11's proof stays clean. Capture as a pending todo for a later phase allowed to change behavior. | |
| Fix it in this phase | Derive and sanitize like railway:23. It's a real safety inconsistency — the line an operator reads before typing `y` isn't sourced from the URL being written to. Cost: a deliberate output change inside a "behavior unchanged" phase. | ✓ |
| Leave it, document it | Untouched but called out in `docs/DB-MIGRATION.md` §Test Coverage as a known display/actual mismatch. | |

**User's choice:** Fix it in this phase
**Notes:** → D-02, D-03. Claude flagged the tension with OPS-11 when presenting, then noted on the
answer that it resolves cleanly: the unmodified integration suite drives **railway only** (Phase 74
D-02 excludes the Cloud SQL pair), so a cloudsql-only display fix cannot threaten the 67/0 proof.

### Q3 — Does the userinfo-stripping sed join the library?

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — add it to the lib | Lib exposes both derivations. Refusing would recreate the exact duplication this phase exists to kill, on a password-stripping line. Net lib scope: URL-derived target facts + type-to-confirm. | ✓ |
| No — keep it inlined in both | Copy railway:23's sed into cloudsql, both inline. Holds the boundary exactly, at the cost of shipping a fresh duplicate of a security-relevant line in the phase that removes a different duplicate. | |
| Yes, and echo the whole `Target DB` line from the lib | Lib owns printing the operator-facing line too. Wider, and lib output would interleave with caller output during the y/N section. | |

**User's choice:** Yes — add it to the lib
**Notes:** → D-04. Consequence of Q2: once cloudsql derives its display target, both scripts need
the identical sed, so the boundary set in Q1 had to be re-tested against that.

---

## Reaching the guard DB-free

### Q1 — How does TEST-04 get coverage of a comparison that runs after the proxy starts?

| Option | Description | Selected |
|--------|-------------|----------|
| Unit-test the lib + script arg checks | New `confirm-target.test.sh` sources the lib directly, asserts both derivations across a matrix and drives the comparison over stdin; plus a DB-free pass over cloudsql for what IS reachable pre-proxy. No stubs, no importer behavior changes. Trade-off: comparison proven at lib level, not through the script. | ✓ |
| Reorder the script, test it end-to-end pre-proxy | Move validation + derivation + type-to-confirm ahead of the proxy. Strongest literal reading of TEST-04. Cost: a real behavior change to a destructive guard — operator types the DB name before seeing the table list, and cloudsql's prompt order diverges from railway's, which can't follow without breaking the 67/0 suite. | |
| Stub `cloud-sql-proxy` and `psql` on PATH | Drive the whole script DB-free including TRUNCATE. Widest coverage on paper, but the shape Phase 74's D-02 rejected — passes because the stubs cooperate. | |

**User's choice:** Unit-test the lib + script arg checks
**Notes:** → D-05, D-06, D-07. **This question was asked twice.** The first pass returned
"Reorder the script"; the user reported an accidental click and asked to revert. Claude stated
the recorded answer aloud, discarded it, and re-asked with identical options — adding to the
reorder option the consequence Claude had discovered while drafting the follow-up (railway cannot
be reordered to match without breaking the unmodified suite, so the two importers would end up
with permanently divergent prompt orders). The second pass selected the first option.

A follow-up on prompt ordering — how the operator sees the table list once the guard moves ahead
of the proxy — was drafted for the reorder path and became moot.

### Q2 — Sequencing: a lib-level test can't exist before the lib

| Option | Description | Selected |
|--------|-------------|----------|
| Golden matrix first, re-point after | Write the derivation matrix + typed-name cases against the current inline seds in the unmodified importers, extract, then re-point the same assertions at the lib **unchanged**. Any expected value that has to move is evidence of drift — OPS-11's rule at unit level. | ✓ |
| Extract first, then test the lib | Fewer moving parts, one clean file. But the suite never observes pre-refactor behavior — it can only prove the lib is self-consistent, leaning entirely on the railway suite to catch drift. | |
| Script-level DB-free coverage first, lib test after | Close what's reachable today with zero refactor, extract, then add the matrix as new coverage. Honest about ordering, but the derivation/comparison still gets no before/after comparison. | |

**User's choice:** Golden matrix first, re-point after
**Notes:** → D-08. `db-migration.integration.test.sh:326-331`'s existing `derive_target_db()`
already mirrors the script's sed, so the golden matrix has a starting point.

### Q3 — How is "no copy of the guard body left in either importer" verified?

| Option | Description | Selected |
|--------|-------------|----------|
| Structural assertion in the new test | Assert each importer sources the lib and contains no inline copy of the seds or the `TYPED_DB` comparison. Runs in CI's `test-scripts` job, so re-inlining fails the build — the only option that holds after the phase ships. | ✓ |
| Verified by review only | Read the diffs at verification. Closes OPS-10 today, but nothing stops a future edit pasting the block back — the precise failure mode this phase exists to prevent. | |
| Structural assertion + shellcheck the lib | Adds shellcheck over the lib and both importers. Wider net, but adds a dependency the `test-scripts` CI job doesn't have today. | |

**User's choice:** Structural assertion in the new test
**Notes:** → D-09.

---

## Library contract

### Q1 — What does `scripts/lib/confirm-target.sh` expose?

| Option | Description | Selected |
|--------|-------------|----------|
| Two pure fns + one interactive fn | `sanitize_db_url` and `derive_target_db` pure and directly unit-testable; `confirm_target_db` does the prompt/compare. Only the interactive one needs stdin. Matches `seed-demo.sh`'s `guard_url()` shape. | ✓ |
| One interactive `confirm_target_db()` | Smallest surface, one line per caller. Cost: the matrix can only run through stdin-fed subshells, and a derivation bug and a comparison bug look identical from outside. | |
| Pure fns only, prompt stays in importers | Maximum testability, but the type-to-confirm body stays duplicated — literally what OPS-10 forbids. | |

**User's choice:** Two pure fns + one interactive fn
**Notes:** → D-10.

### Q2 — On mismatch, does the lib abort or hand back?

| Option | Description | Selected |
|--------|-------------|----------|
| `exit 1` inside the lib | Prints today's exact message and exit code, both asserted by the unmodified suite for railway. Callers become one line. A guard that can be ignored by a caller forgetting a return check is not a guard. | ✓ |
| `return 1`, caller aborts | More conventional for sourced bash, easier to test without a subshell. But under `set -euo pipefail` an unchecked call in a conditional context can silently continue, and the abort path gets re-duplicated in both callers. | |
| `exit 1`, overridable by env var | Convenient for the matrix; adds a bypass lever to a destructive-action guard that would exist in production too. | |

**User's choice:** `exit 1` inside the lib
**Notes:** → D-11.

### Q3 — How do the importers locate the lib?

| Option | Description | Selected |
|--------|-------------|----------|
| `BASH_SOURCE`-relative, fail loudly | `SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"` then source. Works from any cwd, survives symlinks, matches the existing test files. A missing lib aborts before any `psql` runs. | ✓ |
| `BASH_SOURCE`-relative + explicit existence check | Same, plus `[[ -f ... ]]` with a "refusing to run" message. Clearer diagnosis, three extra lines duplicated in both importers. | |
| Path relative to cwd | Shortest, assumes repo-root invocation. Needless failure mode for an ops script run under pressure. | |

**User's choice:** `BASH_SOURCE`-relative, fail loudly
**Notes:** → D-12.

---

## Manual Cloud SQL run

### Q1 — What is the non-production target?

| Option | Description | Selected |
|--------|-------------|----------|
| Throwaway DB on the existing instance | `futbold_import_test` on `example-project-000000:us-central1:futbold-db` — real proxy, real ADC, real TRUNCATE + reload, then drop. Exercises the exact path at no extra cost. Risk: live `futbold` is on the same instance, so the typed-name guard is what stands between — which is also what's being tested. | ✓ |
| Separate throwaway Cloud SQL instance | Complete blast-radius isolation. Cost: instance create/teardown, and `SQL_INSTANCE_CONN` is hardcoded at line 5 so it'd need editing or parameterizing to even attempt. | |
| Local Postgres, proxy running but unused | Zero cloud risk and cost, but the proxy leg becomes decorative — the one thing automation can't cover is the thing this run wouldn't verify. | |

**User's choice:** Throwaway DB on the existing instance
**Notes:** → D-13.

### Q2 — What gets recorded, and where?

| Option | Description | Selected |
|--------|-------------|----------|
| Transcript in `docs/DB-MIGRATION.md` §Test Coverage | Dated entry: target DB, the sanitized `Target DB:` line, both prompt responses, row counts loaded. Sits beside the existing directly/indirectly/manually breakdown, so the doc states what must be taken on trust and when it was last checked. | ✓ |
| Full transcript in the phase VERIFICATION | Richer audit trail, but the evidence lands in `.planning/` where no runbook reader finds it, and gets archived at milestone close. | |
| Both — summary in docs, transcript in verification | Runbook readers get freshness, auditors get raw evidence. Costs duplication and a second place to keep consistent. | |

**User's choice:** Transcript in `docs/DB-MIGRATION.md` §Test Coverage
**Notes:** → D-15.

### Q3 — Happy path only, or the rejection branches too?

| Option | Description | Selected |
|--------|-------------|----------|
| Reject then accept, one session | Three passes: `n` at the y/N → Aborted; wrong DB name → mismatch abort; correct name → TRUNCATE + reload. Proves the guard actually stops on the one script no automated suite drives. | ✓ |
| Happy path only | Satisfies OPS-12's literal wording and proves proxy + ADC + psql + reload work together, but leaves cloudsql's rejection branches unverified by anything through the script. | |
| Reject branches only | Cheapest and safest, but leaves the proxy-to-TRUNCATE leg untested by anything at all. | |

**User's choice:** Reject then accept, one session
**Notes:** → D-14.

---

## Claude's Discretion

- Exact test-case list in the derivation matrix beyond the cases named in D-07.
- Whether the DB-free cases live in one file or split across two.
- Wording of the structural-assertion failure messages (D-09).
- Section ordering inside `scripts/lib/confirm-target.sh`.

## Deferred Ideas

- Adopting `seed-demo.sh`'s query-string / multi-host rejection into the importers — already
  tracked as OPS-F1, restated as still-deferred.
- `SQL_INSTANCE_CONN` / `SQL_DATABASE` hardcoded at `db-import-cloudsql.sh:5-6`; `SQL_DATABASE`
  becomes near-vestigial once D-02 lands.
- Retrofitting `db-import-local.test.sh` / `csv-cleanup.test.sh` onto `_helpers.sh`.

**Offered but declined:** a further round on CI wiring for the new test file, what
`docs/DB-MIGRATION.md`'s "identical body" claim becomes after extraction, and whether
`db-import-local.sh` is left alone. The first two were resolved inline (D-09 canonical-refs
note, D-16); the third is out of scope per OPS-10's two-importer wording.
