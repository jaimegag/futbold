---
phase: 77
slug: db-import-guard-extraction
status: validated
nyquist_compliant: true
wave_0_complete: true
created: 2026-08-03
---

# Phase 77 — Validation Strategy

> Per-phase validation contract, written retroactively (**State B**: no VALIDATION.md existed).
> This phase was executed (77-01..77-04), UAT'd 6/6, code-reviewed (77-REVIEW.md), and carries a
> `77-VERIFICATION.md` with `status: passed` (4/4 must-haves). A Nyquist gap audit on 2026-08-03
> found two CI-wiring gaps. Both are now filled with executed, passing assertions.
>
> **Note on paths:** archived to `.planning/milestones/v4.1-phases/` at the v4.1 close.
> `gsd_run query init.phase-op 77` returns `phase_dir: null` — see
> `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` §3.
> All work in this pass used the archive path directly.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Plain bash with a hand-rolled assert harness (`scripts/__tests__/_helpers.sh` + per-suite local helpers). No bats, no external runner. |
| **Config file** | none — suites are self-contained executables |
| **Quick run command** | `bash scripts/__tests__/confirm-target.test.sh` (DB-free, ~2s) |
| **Full suite command** | `bash scripts/__tests__/confirm-target.test.sh && bash scripts/__tests__/db-migration.integration.test.sh` |
| **Estimated runtime** | ~2s (confirm-target) + ~60–90s (integration, real Docker) |

**Docker caveat:** `db-migration.integration.test.sh` prints a `SKIPPED` banner and exits **0** when
Docker is unavailable locally, but hard-fails when `CI=true`. A green local run is therefore not
proof the CI leg ran — confirm the assertion count, not just the exit code. Every run recorded in
this document was a real Docker run against an ephemeral `postgres:16` on host port 55432, with the
assertion count observed directly.

---

## Sampling Rate

- **After every task commit:** run the touched suite directly
- **After every plan wave / before sign-off:** both suites
- **Before `/gsd-verify-work`:** both suites green with observed assertion counts
- **Max feedback latency:** ~90s (both suites), ~2s for the DB-free one

---

## Per-Requirement Verification Map

| Requirement | Gap | Behavior Verified | Test Type | Automated Command | File | Status |
|---|---|---|---|---|---|---|
| TEST-04 | — | `db-import-cloudsql.sh`'s entire pre-proxy path without a DB: missing/empty `CLOUDSQL_DATABASE_URL`, missing positional arg, nonexistent SQL file — run against the real unmodified script. Plus a golden matrix: 9 sanitize cases, 10 derive cases, 7 typed-name cases against the library | integration (bash, DB-free) | `bash scripts/__tests__/confirm-target.test.sh` | `scripts/__tests__/confirm-target.test.sh` | ✅ green (77/0) |
| OPS-10 | — | `[D-09]` structural: neither importer carries an inline copy of the sanitize sed, the derive sed, the read prompt, or the abort message; neither invokes `confirm_target_db` inside a command substitution (regex-based `assert_not_grep_re_flat`, the CR-01 fix); the library carries no `NO_EXIT` / `SKIP_CONFIRM` / `_BYPASS` lever | integration (bash, DB-free) | `bash scripts/__tests__/confirm-target.test.sh` | `scripts/__tests__/confirm-target.test.sh` | ✅ green |
| OPS-10 | — | `[D-12]` fail-loudly: a lone importer copied into an empty `mktemp -d` (no `lib/` sibling) aborts citing `confirm-target.sh` before any `psql` or proxy-start call — both importer variants | integration (bash, DB-free) | `bash scripts/__tests__/confirm-target.test.sh` | `scripts/__tests__/confirm-target.test.sh` | ✅ green |
| OPS-10 / TEST-04 | **GAP-1** | **CI actually invokes the guard suite.** Both `ci-railway.yml` and `ci-cloudrun.yml` are asserted to contain `bash scripts/__tests__/confirm-target.test.sh`. Without this, deleting that CI step leaves every other assertion green while OPS-10's enforcement silently stops running | integration (bash, DB-free preamble) | `bash scripts/__tests__/db-migration.integration.test.sh` | `scripts/__tests__/db-migration.integration.test.sh` | ✅ green |
| OPS-10 | **GAP-2** | **The two workflows stay in parity.** The set of `bash scripts/__tests__/*.test.sh` invocations in `ci-railway.yml` equals the set in `ci-cloudrun.yml`, so one deploy path cannot silently drop a guard suite the other runs | integration (bash, DB-free preamble) | `bash scripts/__tests__/db-migration.integration.test.sh` | `scripts/__tests__/db-migration.integration.test.sh` | ✅ green |
| OPS-11 | — | Full export/import round trip against an ephemeral `postgres:16`, running the real unmodified `db-*.sh` scripts; declined-confirmation round trips leave source state signature unchanged; `db-import-local.sh` with stdin from `/dev/null` exits non-zero rather than hanging | integration (bash, Docker) | `bash scripts/__tests__/db-migration.integration.test.sh` | `scripts/__tests__/db-migration.integration.test.sh` | ✅ green (70/0) |
| OPS-11 | — | `[D-08]` CI wiring for the integration suite itself: both workflows declare a `test-scripts` job, check `psql`/`pg_dump --version`, invoke this suite, and gate `deploy` on `needs: [... test-scripts]` | integration (bash, DB-free preamble) | `bash scripts/__tests__/db-migration.integration.test.sh` | `scripts/__tests__/db-migration.integration.test.sh` | ✅ green |
| OPS-12 | — | Runbook structure + honest coverage breakdown + dated manual transcript | Manual (by nature) | N/A | `docs/DB-MIGRATION.md` | ✅ manual, recorded |

*Status: ✅ green (both gaps resolved, assertions executed and passing) · none escalated*

---

## Wave 0 Requirements

None — both gaps were closed by adding assertions to an existing suite. No new test infrastructure,
no new files. `git status` confirms exactly one file changed
(`scripts/__tests__/db-migration.integration.test.sh`); neither workflow YAML, neither importer,
the library, and `confirm-target.test.sh` were all left untouched.

---

## Guard Falsification (both new assertions proven to have teeth)

An assertion that cannot fail is not coverage. Both were falsified against a tampered copy of
`ci-railway.yml` (written to the session scratchpad, outside the repo, then deleted):

| Guard | Tamper | Result |
|-------|--------|--------|
| GAP-1 | Removed the `confirm-target.test.sh` line from the workflow | Pattern misses → assertion **fails**. Teeth confirmed. |
| GAP-2 | Same removal (creating drift against `ci-cloudrun.yml`) | Invocation sets differ → assertion **fails**. Teeth confirmed. |

---

## Known Limitation — parity is not completeness

GAP-2 guards that the two workflows agree with **each other**. It cannot detect a suite missing from
**both**. That is a live condition today, not a hypothetical: five `*.test.sh` suites exist on disk,
and CI invokes only two —

```
on disk:   confirm-target, csv-cleanup, db-import-local, db-migration.integration, seed-demo
in CI:     confirm-target, db-migration.integration
```

`csv-cleanup.test.sh`, `db-import-local.test.sh` and `seed-demo.test.sh` are unwired in both
workflows, so the parity assertion passes while they never run. That gap is out of scope for
Phase 77 (whose requirements concern the guard extraction, not suite inventory) and is already
tracked separately in
`.planning/todos/pending/2026-08-02-orphaned-bash-test-files-not-in-ci.md`. Closing that todo would
make a stronger "every suite on disk is invoked by CI" assertion possible; until then, do not read
GAP-2 as proof that CI runs everything.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|--------------------|
| A real `db-import-cloudsql.sh` run against live Cloud SQL through `cloud-sql-proxy` | OPS-12 / D-13, D-14 | Requires live GCP credentials and a real Cloud SQL instance; deliberately excluded from automation (D-06 forbids stubbing `cloud-sql-proxy`/`psql` onto PATH, which would make the test prove nothing about the real path) | Already satisfied: dated transcript in `docs/DB-MIGRATION.md` lines 207–281 (2026-08-02, three passes, sanitized `Target DB:` line, row counts, and the `Import complete:` defect it surfaced — fixed in `3bd686f`) |
| Runbook prose accuracy — that §Test Coverage's directly-exercised / covered-indirectly / manually-verified-only breakdown still describes reality | OPS-12 | Prose fidelity to system behavior is not assertable; a grep can confirm a section exists but not that its claims remain true after later changes | Re-read `docs/DB-MIGRATION.md` §Prod-Import Safety Guard (96–155) and §Test Coverage (158–283) whenever either importer or the library changes |
| **AR-01 residual risk** — the anti-re-inlining assertion cannot catch a command substitution with a non-whitespace token wedged between `$(` and the call | OPS-10 | Accepted risk, **operator-signed 2026-08-02**. Not closeable with the current toolchain: robust detection needs bash 4+ (`BASHPID`) or `shfmt` in the toolchain, neither of which this project baselines | No live exposure — both importers call the guard as a bare statement, asserted by the `[D-09]` block. Revisit if the project baselines bash 4+ or adopts `shfmt` |
| **WR-01** — sibling fixed-string assertions share the same fragility class as the CR-01 finding | OPS-10 | Deliberately accepted, not a gap. Rationale recorded in commit `d299c0d`: an accidental re-inline is most likely literal copy-paste, which fixed-string assertions do catch | No action. Revisit alongside AR-01 if `shfmt` is adopted |

---

## Validation Sign-Off

- [x] Both submitted gaps have an automated, executed, passing assertion
- [x] Both new assertions independently **falsified** against a tampered workflow copy — neither is a
      no-op (see Guard Falsification above)
- [x] No gap marked SKIP without escalation (none skipped; none escalated)
- [x] No implementation, workflow, or library file modified — `git status` shows exactly one changed
      file, the integration suite
- [x] Both suites green, **independently re-run by the orchestrator** (not taken from the auditor's
      report): `confirm-target.test.sh` → **77 passed, 0 failed**;
      `db-migration.integration.test.sh` → **70 passed, 0 failed** (67 baseline + 3 new), real
      Docker run with the assertion count observed, no `SKIPPED` banner
- [x] No watch-mode flags used in any command in this document
- [x] Feedback latency ~90s for both suites, well under any practical CI budget
- [x] `nyquist_compliant: true` set in frontmatter above

**Note on `77-VERIFICATION.md` Truth 3:** that truth asserted
`db-migration.integration.test.sh` was byte-identical to its pre-phase state (67/0 unmodified),
which was the correct bar for proving the Phase 77 refactor changed no behavior. This pass
deliberately modifies that file to add the three CI-wiring assertions. The refactor-safety property
Truth 3 established is unaffected — the additions are new assertions in the DB-free preamble, and
the 67 pre-existing assertions still pass unchanged. Any future re-verification of Phase 77 should
compare against **70/0**, not 67/0.

**Approval:** approved 2026-08-03 (Nyquist gap-fill pass)

---

## Validation Audit 2026-08-03

| Metric | Count |
|--------|-------|
| Gaps found | 2 |
| Resolved | 2 |
| Escalated | 0 |

Closes the last item in `STATE.md` → *Open Gaps Carried Into v4.2* concerning missing
`*-VALIDATION.md` files (Phase 76 closed earlier the same day). Both gaps were CI-wiring holes that
neither `77-VERIFICATION.md` nor the milestone audit had identified: the verification confirmed the
CI steps by reading the YAML once, which proves the state on that date but leaves nothing to detect
a later regression.
