---
phase: 86-deploy-path-consistency
plan: 01
subsystem: ops
tags: [bash, libpq, postgres, security-guard, db-migration]

# Dependency graph
requires:
  - phase: 84-failsafe-binding-it-quarantine
    provides: scripts/__tests__/ CI gating on both deploy workflows, so a red bash suite blocks deploy
  - phase: 85-ci-wiring-integrity
    provides: scripts/__tests__/README.md's per-suite assertion-figure convention and verify_own_assertion_count self-check
provides:
  - "_parse_db_url in scripts/lib/confirm-target.sh rejects a connection URL carrying host, hostaddr, port, dbname or service (case-insensitive, any percent-encoded key), closing the connect-time gap OPS-13/D-03 left open in derivation"
  - "scripts/db-import-railway.sh and scripts/db-import-cloudsql.sh validate the connection URL before opening any connection (derive_target_db hoisted above the first psql in both)"
  - "confirm-target.test.sh's golden case 10 flips from 'derives futbold' to 'rejects', plus an 11-entry rejection matrix and a 5-entry passthrough matrix (141 assertions total, README figure set from a real run)"
  - "docs/DB-MIGRATION.md's ?query bullet now describes both the OPS-13 derivation fix and the OPS-18 connect-time rejection, with the D-02 divergence from seed-demo.sh recorded"
affects: [86-02-deploy-path-consistency, 86-03-deploy-path-consistency, future-db-migration-changes]

actuals:
  tokens: 3583
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Per-character bracket-glob case matching for case-insensitive keyword rejection on bash 3.2 (no ${var,,}, no global shopt -s nocasematch)"
    - "Canonical-literal interpolation in abort messages instead of raw attacker-controlled input (defends against terminal escape byte injection)"

key-files:
  created: []
  modified:
    - scripts/lib/confirm-target.sh
    - scripts/db-import-railway.sh
    - scripts/db-import-cloudsql.sh
    - scripts/__tests__/confirm-target.test.sh
    - scripts/__tests__/README.md
    - docs/DB-MIGRATION.md

key-decisions:
  - "Guard rejects exactly five libpq connection-overriding keys (host, hostaddr, port, dbname, service), case-insensitively, plus any percent-encoded key — not a blanket query-string rejection (D-01/D-02), since these importers front production where ?sslmode=require is legitimate."
  - "The existing derive_target_db call in both importers was relocated (not duplicated) above the first psql call, closing review finding 3's threat-register overstatement — a crafted URL is now refused before any connection opens."
  - "Abort message interpolates only the matched canonical keyword literal, never the raw query key as supplied, per review finding 9 (terminal escape byte vector)."

requirements-completed: [OPS-18]

coverage:
  - id: D1
    description: "_parse_db_url rejects a connection URL carrying any of the five libpq connection-overriding query parameters, case-insensitively, including percent-encoded keys, and names only the canonical keyword in the abort message"
    requirement: "OPS-18"
    verification:
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh#OPS-18 rejection-list matrix (11 entries) + flipped case 10"
        status: pass
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh#OPS-18 passthrough-list matrix (5 entries)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Both prod importers (db-import-railway.sh, db-import-cloudsql.sh) validate the connection URL before opening any connection, so a crafted URL is refused before the DESTRUCTIVE WARNING banner or any psql call"
    requirement: "OPS-18"
    verification:
      - kind: integration
        ref: "scripts/__tests__/db-migration.integration.test.sh (real Docker run, 57/57, including both guard-abort paths)"
        status: pass
      - kind: other
        ref: "comment-excluding line-ordering check (see Deviations) — derive_target_db precedes first psql in both importers"
        status: pass
    human_judgment: false
  - id: D3
    description: "docs/DB-MIGRATION.md accurately describes the shipped OPS-18 guard, where it now runs, and the deliberate D-02 divergence from seed-demo.sh"
    requirement: "OPS-18"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-08-29
status: complete
---

# Phase 86 Plan 01: OPS-18 Connect-Time Query-String Guard Summary

**`_parse_db_url` now refuses host/hostaddr/port/dbname/service query parameters case-insensitively before either prod importer opens a connection, closing the gap where libpq honoured `?host=` at connect time even though derivation already displayed the right target.**

## Performance

- **Duration:** ~25 min
- **Tasks:** 3 (all completed)
- **Files modified:** 6
- **Commits:** 3

## Accomplishments

- `scripts/lib/confirm-target.sh`'s `_parse_db_url` rejects any of the five libpq
  connection-overriding query parameters — `host`, `hostaddr`, `port`, `dbname`, `service` —
  case-insensitively, plus any percent-encoded parameter key, immediately after the query is
  stripped and before the userinfo split. The abort message interpolates only the matched
  canonical keyword literal, never the raw key as supplied (review finding 9).
- Both `scripts/db-import-railway.sh` and `scripts/db-import-cloudsql.sh` had their existing
  `derive_target_db` call relocated (not duplicated) to run before the first `psql` call, so
  under `set -euo pipefail` a rejected URL aborts before any connection opens and before the
  DESTRUCTIVE WARNING banner ever displays a target (review finding 3).
- `confirm-target.test.sh`'s golden case 10 flipped from "derives 'futbold'" to "rejects", proven
  RED before the library fix and GREEN after. An 11-entry rejection matrix and a 5-entry
  passthrough matrix were added inside the plan's 11-line budget (measured delta: exactly +11).
  The README assertion figure was set from a real run (124 → 141), proven by a green
  `verify_own_assertion_count`.
- `docs/DB-MIGRATION.md`'s `?query`-value bullet now describes both layers (OPS-13 derivation fix,
  OPS-18 connect-time rejection), quotes the real abort message verbatim, and records the D-02
  divergence from `scripts/seed-demo.sh`'s blanket query rejection as deliberate.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end tracer — crafted `?host=` URL rejected library-through-both-importers** —
   `97e5c93` (feat)
2. **Task 2: OPS-18 parameter matrix inside the +11 budget, README figure from a real run** —
   `e65fad1` (test)
3. **Task 3: Correct docs/DB-MIGRATION.md** — `8725b48` (docs)

## Files Created/Modified

- `scripts/lib/confirm-target.sh` — `_parse_db_url` gained the five-parameter rejection scan
- `scripts/db-import-railway.sh` — `derive_target_db` call hoisted above the table-listing `psql`
- `scripts/db-import-cloudsql.sh` — `derive_target_db` call hoisted above the table-listing `psql`
  (placed after the proxy-alive check, inside section 3 — `SQL_INSTANCE_CONN` preflight in the
  input-validation section left untouched, still last)
- `scripts/__tests__/confirm-target.test.sh` — case 10 flipped, `[D-12]` sanction block entry
  added, new OPS-18 rejection/passthrough matrix (net +11 lines for the whole file)
- `scripts/__tests__/README.md` — `confirm-target.test.sh` assertion figure updated 124 → 141,
  with the OPS-18 coverage line added to its description
- `docs/DB-MIGRATION.md` — the `?query`-value bullet rewritten to describe both OPS-13 and OPS-18

## Decisions Made

- Guard rejects exactly the five libpq connection-overriding keys (D-01), not a blanket
  query-string rejection — `?sslmode=require` and similar still pass, matching D-02's deliberate
  divergence from `seed-demo.sh`.
- The importer hoist is a pure relocation (no new call, no second validation, no touch to the
  DESTRUCTIVE WARNING block, `read -r` prompt, `confirm_target_db`, the sentinel check, or
  `TRUNCATE`) — `git diff` on both importers confirms this.
- New locals for the scan (`ops18_query`, `ops18_pair`, `ops18_key`, `ops18_canon`) were folded
  into the existing single `local` declaration line in `_parse_db_url`, per the plan's
  single-`local`-statement instruction.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug in the plan's own `<verify>` command] Task 1's line-ordering check false-negatives on a pre-existing unrelated comment**
- **Found during:** Task 1, Step C verification
- **Issue:** The plan's `<verify>` command `grep -n "psql " "$f" | head -1` matches the FIRST
  occurrence of the literal substring `"psql "` in the file — including inside comments. Both
  importers already carried a pre-existing comment (`db-import-railway.sh:5`, unrelated to this
  plan: "a missing library aborts here, before any psql runs.") that contains the substring
  `"psql "`. This comment predates this plan (confirmed via `git show HEAD:scripts/db-import-railway.sh`
  before any edit in this plan) and is not touched by the hoist. Because of it, the literal
  verify command as written always reports `firstpsql=5`, regardless of where the real code-level
  `psql` call or the hoisted `derive_target_db` line actually sit — so it could never pass, before
  or after this plan's fix.
- **Fix:** Did not modify the plan's `<verify>` command or the pre-existing unrelated comment
  (out of scope — it is not part of this task's permitted edits). Instead verified the REAL
  property (first code-level `derive_target_db` line precedes the first code-level `psql` line)
  with a comment-excluding check: `grep -vn '^[[:space:]]*#' "$f" | grep 'derive_target_db'` /
  `grep 'psql '`, which correctly reports `db-import-railway.sh derive=19 firstpsql=23` and
  `db-import-cloudsql.sh derive=49 firstpsql=53` — both hoists confirmed correctly ordered.
- **Files modified:** None (verification-only; no source change was needed or made for this
  deviation).
- **Verification:** Corrected command run and passed; `git diff` on both importers additionally
  confirms a pure relocation (see Files Created/Modified).
- **Impact:** No code or plan-required file was changed; this is a false-negative in one
  diagnostic command, not a defect in the shipped guard or hoist. Documented here so a future
  reader running the plan's literal `<verify>` command is not confused by the mismatch.

---

**Total deviations:** 1 auto-diagnosed (1 pre-existing false-negative in a `<verify>` command,
unrelated to this plan's code). **Impact:** None on shipped behavior — the real ordering
invariant holds and was proven with a corrected check.

## Issues Encountered

None beyond the deviation above.

## Verification Evidence

**Step A tracer RED (observed before the library fix, Task 1):**
```
  FAIL: 10: OPS-18 (D-01/D-03) — '?host=' now rejected, no longer derives 'futbold'
        expected: 1
        actual:   0
  FAIL: 10: OPS-18 (D-01) — abort names the canonical parameter 'host'
Results: 123 passed, 2 failed
  SELF-COUNT DRIFT: confirm-target.test.sh — observed 125, README says 124
```

**After Task 1 Step B (library fix), before Task 2's README update:**
```
Results: 125 passed, 0 failed
  SELF-COUNT DRIFT: confirm-target.test.sh — observed 125, README says 124
```
(Expected drift per plan — Task 2 sets the README figure from a real run.)

**Final state, all three tasks complete:**
```
Results: 141 passed, 0 failed
  self-count OK: confirm-target.test.sh — 141 == README
```

**Assertion-count accounting (no numeric prediction, per review finding 6 — accounted
entry-by-entry after the fact):**
- Baseline: 124
- Case 10 net change (1 assertion → 2: `assert_eq` on `RUN_RC` + `assert_contains` on the
  message): +1
- Rejection-list entries actually written (11): `host=evil.example.com`,
  `hostaddr=203.0.113.9`, `port=6432`, `dbname=other`, `service=prod`, `HoSt=evil.example.com`,
  `SERVICE=prod`, `DbName=other`, `%68ost=evil.example.com`, `host=a&host=b`,
  `sslmode=require&host=evil.example.com`: +11
- Passthrough-list entries actually written (5): `sslmode=require`, `application_name=futbold`,
  `connect_timeout=10`, `a=1&b=2`, empty (bare `?`): +5
- Total: 124 + 1 + 11 + 5 = **141**, matching the observed run exactly. No entries were dropped;
  no named residual applies to the assertion count itself.

**Line budget:** `cat scripts/__tests__/*.sh | wc -l` measured **6008** (baseline 5997, ceiling
6019) — a delta of exactly **+11**, matching this plan's full allocation with zero headroom left
for 86-02/86-03's own allocations (+8 and +3 respectively, per the phase-wide table — those are
independent budgets already accounted for in the phase-wide D-14 table, not drawn from this
plan's +11).

**`db-migration.integration.test.sh` — real Docker run (Docker was up throughout):**
```
Results: 57 passed, 0 failed
  self-count OK: db-migration.integration.test.sh — 57 == README
```
This is the primary path (not the "CI covers it" fallback) — it drives the real, unmodified
`db-import-railway.sh`, which Task 1 edited, proving the hoist end-to-end including both
guard-abort paths (wrong typed name, declined `[y/N]` prompt).

**All 12 suites in `scripts/__tests__/` re-run after all three tasks — all green (exit 0):**
`ci-classify-backend-failure.test.sh`, `ci-verify-backend-origin.test.sh`, `ci-wiring.test.sh`,
`confirm-target.test.sh`, `csv-cleanup.test.sh`, `db-import-local.test.sh`,
`db-migration.integration.test.sh`, `deploy-cloudrun-resolution.test.sh`, `doc-links.test.sh`,
`failsafe-binding.test.sh`, `identity-scrub.test.sh`, `seed-demo.test.sh`.

**Importer hoist — `git diff` shows relocation only** (verified for both
`scripts/db-import-railway.sh` and `scripts/db-import-cloudsql.sh`): each diff is a 5-line
comment+assignment addition immediately after input validation, and a 1-line removal of the same
assignment from its old position — no other line touched. `scripts/db-import-cloudsql.sh`'s
`SQL_INSTANCE_CONN` preflight (lines 23-27) and its D-10/T-79-14 comment are byte-identical to
before.

**`git diff --name-only HEAD~3 HEAD`** lists exactly the six files in this plan's
`files_modified`: `docs/DB-MIGRATION.md`, `scripts/__tests__/README.md`,
`scripts/__tests__/confirm-target.test.sh`, `scripts/db-import-cloudsql.sh`,
`scripts/db-import-railway.sh`, `scripts/lib/confirm-target.sh`. `scripts/seed-demo.sh` is
unmodified.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- OPS-18 is closed; the connect-time query-string blind spot no longer exists in either prod
  importer, and the shared library has no bypass lever (verified: no `NO_EXIT`, `SKIP_CONFIRM`,
  or `_BYPASS` token anywhere in `confirm-target.sh`).
- Named residuals R-86-01-a (no durable suite assertion for the importer ordering — proven once
  by this plan's `<verify>`), R-86-01-b (percent-encoding gets one matrix entry, not a
  sub-matrix), and R-86-01-c (no assertion the abort message is free of terminal escape bytes,
  by construction) stand as recorded in the plan — none block 86-02 or 86-03.
- Line budget for the rest of the phase: 86-01 used its full +11 allocation with zero headroom
  left over to roll forward; 86-02 (+8) and 86-03 (+3) must stay within their own allocations —
  current total 6008 leaves 11 lines of headroom against the 6019 ceiling for the remaining two
  plans combined (8 + 3 = 11, exact fit).
- Ready for 86-02 (deploy-cloudrun-resolution.test.sh / origin gate placement) and 86-03
  (ci-wiring.test.sh / min-instances parity), both independent of this plan's changes (wave 1,
  no `depends_on`).

## Self-Check: PASSED

All key files confirmed present on disk (6 source files + this SUMMARY); all 3 task commits
(`97e5c93`, `e65fad1`, `8725b48`) confirmed present in `git log --oneline --all`.

---
*Phase: 86-deploy-path-consistency*
*Completed: 2026-08-29*
