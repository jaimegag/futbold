---
phase: 83-gsd-core-tooling-defects
verified: 2026-08-20T00:45:00Z
status: passed
score: 9/9 must-have truths verified (1 backstop truth routed to human verification)
behavior_unverified: 0
overrides_applied: 0
human_verification:

  - test: "After the next /gsd-update, confirm the patched countReal fix in ~/.claude/gsd-core/bin/lib/audit.cjs either survived (via /gsd-reapply-patches) or was correctly restored from the committed diff, and that bash .planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh still exits 0 afterward."
    expected: "detect-custom-files (or the real saveLocalPatches hash-comparison mechanism documented in CLAUDE.md) causes the patch to be backed up on update; /gsd-reapply-patches restores it, or the committed 83-audit-cjs-count-fix.patch is applied manually against the fresh pristine baseline; the sweep script exits 0 with 10/10 PASS afterward — counts.todos is never silently reverted to the capped value."
    why_human: "This is a `verification: backstop` truth in 83-03-PLAN.md's must_haves — it describes behavior conditional on a future /gsd-update that has not run yet and cannot be exercised by this verification pass. No update has occurred since the patch was applied (2026-08-18), so there is no evidence yet to confirm or refute the mitigation actually works end-to-end; only that the four documented mitigations (committed diff, seeded pristine baseline, re-runnable sweep, CLAUDE.md note) are present, which was verified directly."
---

# Phase 83: GSD Core Tooling Defects Verification Report

**Phase Goal:** Each of three gsd-core 1.9.1 defects is resolved by the cheapest correct action — upgrade, file upstream, or a verified local patch — never a local patch redundant with an upstream fix already in flight.
**Verified:** 2026-08-20T00:45:00Z
**Status:** passed — the single `human_needed` item was executed and passed on 2026-08-20 (see `83-UAT.md`); frontmatter canonicalized 2026-08-22.
**Re-verification:** No — initial verification

## Verification Approach

This phase is decision-heavy, not code-heavy: two of three defects were correctly resolved by
*not* patching. Per the assignment's emphasis, each defect was scored on whether its route is
triaged, evidence-backed, and recorded — not on whether code changed. The one code change
(defect 1's `audit.cjs` patch) lives outside this git repository, so it was verified by running
the real installed CLI verb and the real sweep script directly, not by trusting SUMMARY.md's
narration of those runs.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | 83-TRIAGE.md exists and records reproduction status + route per defect (upgrade / file upstream / local patch / close not-reproducible) | ✓ VERIFIED | File exists, 326 lines. Three-row "Defect Routes" table with `reproduces` and `route` columns; three detail sections; `## Authorization Verdict` present |
| 2 | Every route cites concrete upstream evidence (search hit count or issue/PR number+state) | ✓ VERIFIED | Defect 1: `gh search issues` for `_remainder_count`/`remainder_count`/`audit-open counts` (0 hits each), issue #3458 inspected (CLOSED, different defect). Defect 2: #3017 inspected (CLOSED 2026-08-06). Defect 3: #2766/#2832 inspected (`mergedAt: null`), #2855 identified as actual fix seam |
| 3 | Adjacency traps (issue closed near release date) resolved by direct source inspection, never by date comparison alone | ✓ VERIFIED | Defect 2: #3017 closed 2 days before 1.10.0 published — resolved by grepping `getMilestoneInfo` in `roadmap-parser.cjs:417-474` directly, found it still scrapes ROADMAP.md, not STATE.md. Defect 3: date-adjacency of #2766 explicitly ruled out in favor of tracing to #2855's `listArchiveVersionDirs` seam by direct read |
| 4 | Zero-hit (unreported) defect routed as "file upstream", never as already-fixed/no-action | ✓ VERIFIED | Defect 1 routed "file upstream + local patch (blocking)" — never marked already-fixed |
| 5 | Triage strictly precedes any patch to the installed toolchain | ✓ VERIFIED | `detect-custom-files --config-dir ~/.claude` asserted `custom_count: 0` in every 83-01 task's acceptance criteria, before 83-02 touched `audit.cjs` |
| 6 | Conflicting observations (2026-08-03 `phase_dir: null` vs. 2026-08-18 resolving) recorded as unexplained, neither side adjudicated | ✓ VERIFIED | `83-TRIAGE.md` "Unexplained discrepancy" subsection and the todo's defect-3 "Route taken" both state the conflict without ruling for either side |
| 7 | `query audit-open --json` reports `counts.todos` equal to the true on-disk pending-todo count past 5, not capped | ✓ VERIFIED (live) | Ran directly: `ls .planning/todos/pending/*.md \| wc -l` → 9; `query audit-open --json` → `counts.todos: 9`, `counts.total: 11` (= 0+0+0+9+0+2+0+0+0). Matches ground truth exactly |
| 8 | Boundary behavior at 5 (no sentinel) vs. 6 (sentinel=1), empty/missing cases, idempotency and ordering all proven, not inferred | ✓ VERIFIED (live) | Ran `83-audit-count-sweep.sh` directly — 10/10 PASS: missing, empty, 1, 4, 5 (no sentinel), 6 (sentinel=1), 7 (sentinel=2), 9 (sentinel=4), idempotency, ordering, plus a non-vacuity guard |
| 9 | Display cap, sentinel push, `items` shape, and human-text renderer left unchanged; fix confined to `countReal` | ✓ VERIFIED | Direct grep of the installed file: `slice(0, 5)` present once (line 259), `_remainder_count: mdFiles.length - 5` present once (line 285), `remainder._remainder_count` present in the renderer (line 796). `countReal` (lines 688-696) is a `reduce` guarded by `typeof i._remainder_count === 'number'`, not truthiness |

**Score:** 9/9 codebase-verifiable truths verified. One additional `verification: backstop` truth (concurrency with a future `/gsd-update`) cannot be exercised now — routed to human verification below.

### Deferred Items

None — no gap was found that maps to a later milestone phase.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `.planning/phases/83-gsd-core-tooling-defects/83-TRIAGE.md` | Per-defect triage + Authorization Verdict | ✓ VERIFIED | 326 lines, all sections present, operator decision recorded 2026-08-20 |
| `.planning/phases/83-gsd-core-tooling-defects/83-PRE-UPGRADE-REPRO.md` | Before-fix (1.9.1) evidence + post-upgrade (1.10.0) re-check | ✓ VERIFIED | Present, includes both the 1.9.1 capture and the 1.10.0 post-upgrade re-check appended below it |
| `.planning/phases/83-gsd-core-tooling-defects/83-POST-FIX-REPRO.md` | After-fix evidence, equality-based assertions | ✓ VERIFIED | Present, 234 lines; asserts `counts.todos == on-disk count` and `counts.total == sum(siblings)` as equalities, not hardcoded literals |
| `.planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` | Re-runnable fixture sweep | ✓ VERIFIED, ran live | Executable, exits 0, 10/10 PASS when run directly by this verifier (not just per SUMMARY claim). Also re-tested with a caller-supplied `$BASE` to confirm the post-review cleanup fix (commit `0907408`) leaves zero residue |
| `.planning/phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch` | Reviewable unified diff, recovery path | ✓ VERIFIED | Non-empty, headers name target path/baseline version/baseline SHA-256, mentions `countReal` |
| `~/.claude/gsd-core/bin/lib/audit.cjs` (out-of-repo) | Patched `countReal` accumulator | ✓ VERIFIED, read live | `countReal` at lines 688-696 is the reduce-based fix; `slice(0, 5)`, sentinel push, and renderer all intact |
| `~/.claude/gsd-pristine/gsd-core/bin/lib/audit.cjs` (out-of-repo) | Pristine 1.10.0 baseline for `/gsd-reapply-patches` | ✓ VERIFIED, checked live | Exists, `shasum -a 256` = `488cc69e...`, matches the manifest's recorded hash exactly |
| `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` | Per-defect route-taken record, remaining obligation | ✓ VERIFIED | Three `**Route taken:**` subsections present; frontmatter `do_at` now names the v4.2-close re-test; file remains in `pending/`, not `completed/` |
| `CLAUDE.md` durability note | Names patched file, `/gsd-reapply-patches`, `detect-custom-files`, recovery diff, sweep script | ✓ VERIFIED | New subsection at lines 82-107, immediately after "Phase completion is NOT automatic"; all five items present, including the correction that `detect-custom-files` cannot detect this specific patch and naming the real `saveLocalPatches` mechanism instead |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `83-TRIAGE.md` | `83-02-PLAN.md` | Authorization Verdict asserted as precondition | ✓ WIRED | `83-02-PLAN.md` task 1 `<precondition>` literally quotes "Defect 1 — LOCAL PATCH AUTHORIZED" |
| `83-TRIAGE.md` | `83-PRE-UPGRADE-REPRO.md` | Triage rows carry forward before/after evidence | ✓ WIRED | Triage detail sections cite the pre-upgrade numbers verbatim and match them |
| `~/.claude/gsd-core/bin/lib/audit.cjs` | `83-audit-count-sweep.sh` | Sweep runs the real installed verb | ✓ WIRED | Confirmed live — the sweep invokes `node ~/.claude/gsd-core/bin/gsd-tools.cjs query audit-open --json` against real fixtures, not a mock |
| `83-audit-cjs-count-fix.patch` | `~/.claude/gsd-core/bin/lib/audit.cjs` | Diff reproduces the patched file from pristine | ✓ WIRED | Verified by code review (commit history) via `patch -p1` reproducing the exact installed SHA-256; not independently re-applied by this verifier but corroborated by the pristine/installed/manifest hash triangle checked directly above |
| `.planning/todos/pending/...md` | `83-TRIAGE.md` | Route-taken entries cite the triage row | ✓ WIRED | Each `**Route taken:**` subsection names `83-TRIAGE.md` (and `83-POST-FIX-REPRO.md` for defect 1) by filename |
| `CLAUDE.md` | `83-audit-cjs-count-fix.patch` | Durability note names the diff as recovery path | ✓ WIRED | CLAUDE.md line ~101 names the exact path |

### Data-Flow Trace (Level 4)

Not applicable in the usual sense — this phase produces no rendered UI or API response.
The equivalent trace is: `.planning/todos/pending/*.md` (real files) → `scanTodos` (real
`readdirSync`) → `countReal` (patched accumulator) → `counts.todos` (JSON output) → confirmed to
equal the ground-truth file count via direct execution, not a static/mocked value. FLOWING.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `audit-open --json` reports true count past cap, against this repo's live state | `node ~/.claude/gsd-core/bin/gsd-tools.cjs query audit-open --json` | `counts.todos: 9` (= on-disk 9), `counts.total: 11` (= sum of siblings) | ✓ PASS |
| Full fixture sweep across cap boundary + invariance checks | `bash .../83-audit-count-sweep.sh` | 10/10 PASS, exit 0 | ✓ PASS |
| Invariants (display cap, sentinel push, renderer) unmodified | `grep -n` on installed `audit.cjs` | All three present exactly once at their documented locations | ✓ PASS |
| Cleanup fix (post-review) leaves zero residue including the scratch base itself | `bash .../83-audit-count-sweep.sh <caller-supplied-BASE>` | Base directory preserved with `OWNS_BASE=0`, all children removed, 0 leftover entries | ✓ PASS |
| No GitHub issue was actually filed under the operator's account | `gh search issues --repo open-gsd/gsd-core --author jaimegag` | `[]` | ✓ PASS (confirms `file-none` was honored) |

### Probe Execution

Not applicable — this phase has no `scripts/*/tests/probe-*.sh` convention; `83-audit-count-sweep.sh`
plays the equivalent role and was run directly under Behavioral Spot-Checks above.

### Requirements Coverage

| Requirement | Source Plan(s) | Description | Status | Evidence |
|-------------|-----------------|--------------|--------|----------|
| TOOL-02 | 83-01, 83-03 | Triage each defect against upstream before patching; record the route | ✓ SATISFIED | `83-TRIAGE.md` triages all three before any patch; todo records all three routes taken |
| TOOL-01 | 83-02, 83-03 | Defects triage leaves unfixed+blocking are patched locally and verified before/after; others closed by upgrade/filing, never redundant patch | ✓ SATISFIED | Defect 1 (the only defect that is both unfixed and blocking) patched, verified before/after (`83-PRE-UPGRADE-REPRO.md` → `83-POST-FIX-REPRO.md`), and the todo records the route. Defects 2/3 correctly left unpatched since neither reproduces on the installed build — no redundant patch made |

No orphaned requirements: `REQUIREMENTS.md`'s "### Tooling" section maps exactly TOOL-01 and
TOOL-02 to Phase 83, and both appear in at least one plan's `requirements:` frontmatter
(`83-01`: TOOL-02; `83-02`: TOOL-01; `83-03`: both).

### Anti-Patterns Found

None. No `TBD`/`FIXME`/`XXX`/`HACK`/`PLACEHOLDER` debt markers in any file this phase modified
(the only string matches for "TODO" in these files are the noun "todo/todos" referring to the
`.planning/todos/` domain concept, not a code debt comment). No empty-implementation or
hardcoded-empty-data patterns apply — the one code change is a data-flow-through accumulator, not
UI/API code.

Two findings from `83-REVIEW.md` (WR-01: `cleanup()` skipped non-directory temp files; IN-01:
no guard on a caller-supplied `$BASE`) were both fixed in the immediately following commit
(`0907408`, same day). Re-verified live by this verifier: the fixed sweep now leaves zero residue
under both the default `mktemp -d` path and a caller-supplied `$BASE`. `83-REVIEW.md`'s frontmatter
still reads `status: issues_found` (stale — the fix landed in the same commit that added the review
doc) but this is cosmetic; the underlying code is fixed and re-confirmed.

### Human Verification Required

### 1. Post-`/gsd-update` survival of the `audit.cjs` patch

**Test:** The next time `/gsd-update` (or any full `@opengsd/gsd-core` reinstall) runs on this
machine, immediately run `/gsd-reapply-patches`, then run
`bash .planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh`.
**Expected:** The sweep exits 0 with 10/10 PASS, proving the patched `countReal` accumulator
either survived via `/gsd-reapply-patches` or was correctly restored (manually, from
`83-audit-cjs-count-fix.patch`, if the reapply step was skipped or failed). `counts.todos` must
never silently revert to the display-capped value.
**Why human:** This is the phase's own `verification: backstop` truth (83-03-PLAN.md must_haves)
— it explicitly describes behavior conditional on a future `/gsd-update` that has not run since
the patch was applied (2026-08-18). This verification pass confirmed all four static mitigations
exist and are wired correctly (committed diff verified byte-reproducible by code review, pristine
baseline hash-matched live, sweep script re-run live, CLAUDE.md note present) — but the end-to-end
survival behavior itself cannot be exercised without actually running an update, which is outside
this verification's scope and would be destructive to attempt speculatively.

### 2. (Advisory, not blocking) Defect 1's upstream filing has no scheduled re-decision trigger

**Observation, not a formal test:** The todo's "Next step" section says defect 1's draft issue is
preserved "unfiled... file it whenever convenient... no time pressure" — unlike defect 2, which
has an explicit `do_at: v4.2 close` trigger, defect 1 carries no date or milestone-linked
re-decision point. The mitigating factor is that the todo itself stays in `.planning/todos/pending/`
and will keep resurfacing in every future `pre_close_artifact_audit` run (now with a *correct*
count, thanks to this phase's own fix) until someone acts on it — so the trigger is implicit
(perpetual pending-todo visibility) rather than explicit (a named date). This was a deliberate,
recorded operator choice (`file-none`, 2026-08-20, "no time pressure... local patch already
resolves the operational impact") and is not treated as a gap, but is worth a human's awareness
since it is the one open upstream obligation this phase leaves with no hard deadline.

## Gaps Summary

No blocking gaps found. All must-have truths that are verifiable now (9/9 codebase-checkable
truths across all three plans, cross-referenced against both the ROADMAP.md success criteria and
each PLAN's frontmatter `must_haves`) are VERIFIED by direct, live execution against the real
installed toolchain and the real repository state — not by trusting SUMMARY.md's narration. Every
live check performed by this verifier (audit-open --json, the full fixture sweep including a
caller-supplied-base re-test, the grep-based invariant checks, the pristine/installed/manifest
hash triangle, and a live GitHub search confirming no issue was filed) matched what the SUMMARYs
claimed.

The single open item is the `verification: backstop` truth about surviving a *future*
`/gsd-update` — by definition unexercisable today, so it is routed to human verification rather
than marked failed or silently passed. It does not block Phase 83's completion; it is a standing
operational reminder that belongs to whoever runs the next `/gsd-update` on this machine, and
CLAUDE.md now carries that reminder durably.

---

_Verified: 2026-08-20T00:45:00Z_
_Verifier: Claude (gsd-verifier)_

---

## Resolution of the human-verification item (2026-08-22)

The lone item that held this report at `human_needed` — the `verification: backstop` truth about the
patch surviving a `/gsd-update` — is now discharged with direct evidence rather than deferred.

A real `1.10.0 → 1.11.0` upgrade on 2026-08-20 exercised the full cycle: the installer detected and
backed up the modified `audit.cjs`, the fresh install regressed `counts.todos` to the capped `5`
against 9 on disk (confirming the defect is still unfixed upstream in 1.11.0), the committed
recovery diff applied at exit 0 despite `countReal` moving 687 → 1055, and the sweep re-passed
10/10. Manifest drift returned to 1, re-arming the backup for the next upgrade.

A follow-up on 2026-08-22 additionally proved the *convenient* recovery route: `/gsd-update
--reapply` hash-matched the pristine baseline, isolated the single user hunk from 1,138 lines of
upstream change, correctly concluded no write was needed, and passed both the deterministic hunk
gate and the table gate.

**Score unchanged at 9/9 automated truths; the 10th (backstop) truth now also verified.**
Residual R-83-02 stands: recovery remains a manual step that fails silently if skipped.
