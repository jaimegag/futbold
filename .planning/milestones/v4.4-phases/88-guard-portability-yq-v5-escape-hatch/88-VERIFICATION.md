---
phase: 88-guard-portability-yq-v5-escape-hatch
verified: 2026-09-01T00:00:00Z
status: passed
score: 3/3 must-haves verified
behavior_unverified: 0
overrides_applied: 0
re_verification: No — initial verification
---

# Phase 88: Guard Portability — yq v5 Escape Hatch — Verification Report

**Phase Goal:** The failsafe guard suite survives a `yq` major-version bump instead of failing
closed for the wrong reason — a `brew upgrade` or a runner-image refresh can no longer turn
`failsafe-binding.test.sh` into `exit 1` in every environment before a single assertion runs.

**Verified:** 2026-09-01
**Status:** passed
**Re-verification:** No — initial verification

This section is the verifier's independent goal-backward check, added on top of plan 88-01's own
committed evidence artifact below. Everything under this H2 was re-derived directly against the
codebase and re-run live in this session — none of it is copied from SUMMARY.md or from the
captures below without independent reproduction.

## Goal Achievement

### Observable Truths (roadmap success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `failsafe-binding.test.sh` runs its real assertions (not an immediate preflight abort) against a `yq` v5 binary or an equivalent stand-in, not only against the pinned v4. | VERIFIED | Independently built a fresh `mktemp` PATH shim (outside the repo, in the session scratchpad) printing `yq (https://github.com/mikefarah/yq/) version v5.0.0` for `--version` and `exec`-ing the real installed `4.53.6` binary otherwise. Ran the full suite under it: exit `0`, tail `Results: 33 passed, 0 failed` / `self-count OK: failsafe-binding.test.sh — 33 == README` / `=== FAILSAFE-BINDING PASSED ===` — identical to a freshly-run reference under the real, unshimmed `4.53.6` parser (also captured live in this session, same tail, exit `0`, 95s wall time). Assertion count matches exactly, not just preflight passage. |
| 2 | `require_parser()` still fails closed with a clear error when no supported `yq` is present at all — the fix widens the accepted version set, it does not remove the check. | VERIFIED | Independently re-ran with `env PATH=/usr/bin:/bin:/usr/sbin:/sbin` (no `yq` reachable): exit `1`, `FATAL: yq (mikefarah) is not on PATH.` with actionable recovery text, zero `Results:` lines — abort precedes every assertion. Also independently built a second fresh shim reporting `yq 3.4.3` (kislyuk-style, no mikefarah URL): exit `1`, `FATAL: the 'yq' on PATH is not mikefarah yq.` naming what it got, zero `Results:` lines. Read the live `require_parser()` source (`scripts/__tests__/failsafe-binding.test.sh:57-96`): the `command -v yq` absence branch and the `github.com/mikefarah/yq` identity grep are both present, unconditional, with no `CI` branch and no env-var escape hatch (`grep -E '\$\{?CI\}?|SKIP_PROBE|_SKIP=|--skip'` over the function body returns nothing). |
| 3 | Both CI workflows (`ci-railway.yml`, `ci-cloudrun.yml`) still gate `test-scripts` on this suite exactly as before, with no change to the surrounding preflight ordering. | VERIFIED | `git diff` of both workflow files (base `bdcc317~1` → `HEAD`) touches only the 5-line comment block above the `Verify psql, pg_dump and yq are on PATH` step; the step's name, its 3-line `run:` body (`psql --version` / `pg_dump --version` / `yq --version`), and its position between `actions/checkout@v5` and `Run CI-wiring tests` are untouched in both files, and the two edited comment blocks are byte-identical between `ci-cloudrun.yml` and `ci-railway.yml` (`diff` returns nothing). Independently re-ran `bash scripts/__tests__/ci-wiring.test.sh` (the suite that parses these workflows' job graph and per-suite invocation wiring as closed properties): exit `0`, `Results: 41 passed, 0 failed`. Independently re-ran `bash scripts/__tests__/doc-links.test.sh`: exit `0`, `Results: 6 passed, 0 failed`, all 73 checkable cited paths resolve (CLAUDE.md and STATE.md prose edits from 88-02 did not break any citation). |

**Score:** 3/3 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/__tests__/failsafe-binding.test.sh` | `require_parser()` decides usability by capability probe, not a fixed major-version substring | VERIFIED | Read live source: identity grep (`github.com/mikefarah/yq`) and absence branch preserved byte-for-byte per D-88-01/D-88-04; the `grep -qE 'version v4\.'` operand is gone, replaced by a ~15-line probe (`probe_xml`, `probe_map`, `probe_true`, `probe_false`) comparing against literals pinned to the installed 4.53.6 build; every failure path ends in `exit 1` to stderr. Function is 40 lines (well under the plan's 55-line budget); `scripts/__tests__/*.sh` totals 6,043 lines (matches the documented `6,027 -> 6,043` exceedance exactly). |
| `.planning/phases/88-guard-portability-yq-v5-escape-hatch/88-VERIFICATION.md` (plan 88-01's evidence artifact) | Four real captured runs (reference, v5 shim, no-parser, kislyuk shim) plus R-88-01 | VERIFIED | Present below this report, byte-for-byte as committed in `38af6c4`. All four captures reproduced independently in this verification session with matching exit codes, matching tail lines, and matching FATAL text — the document is not a hand-written transcript. |
| `CLAUDE.md` | No live claim of a fixed parser major-version requirement; limitation item 4 deleted, not rewritten; calibration rule 3 carries a hand-off pointer | VERIFIED | `grep` for the fixed-version literal and the removed limitation headline both return `0` hits. The "What this guard structurally cannot cover" list runs exactly 1–3 (no residual 4th item). Calibration rule 3's paragraph names both `TEST-18` and `Phase 89` and still carries the `6,027` figure plus a new `6,027 -> 6,043` sentence. |
| `scripts/__tests__/README.md` | Five parser mentions swept; assertion figure (33) unmoved and singular | VERIFIED | Fixed-version literal count is `0`. WR-10 clause reworded to reference `R-88-01` rather than a "hard fixed-version pin" claim. Exactly one `**33 assertions.**` figure in the failsafe-binding subsection — matches the live `self-count OK` line from every run in this session. |
| `.github/workflows/ci-cloudrun.yml`, `.github/workflows/ci-railway.yml` | Comment-only edit, matched pair, `test-scripts` gating unchanged | VERIFIED | See truth 3 above. |
| `.planning/STATE.md` | Carried-forward yq-pin gap entry removed outright | VERIFIED | `grep -c 'v5 breaks the guard suite everywhere' .planning/STATE.md` returns `0`; "Open Gaps Carried Forward" now opens with the two other pending-todo/NR-87-01 entries, no stub in its place. |
| `.planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md` | "Caution — price this separately" section struck; file stays pending with `resolves_phase: 89` intact | VERIFIED | File confirmed present under `pending/`. `resolves_phase: 89` present exactly once. `## Sequencing` and `## Evidence` sections both present exactly once each; the struck heading does not appear in the current `##` heading list (`Problem`, `Cause`, `Fix shape`, `Sequencing`, `Evidence`). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| `require_parser()` probe result | the fail-closed `exit 1` path | shared branch shape with the identity/absence branches | WIRED | All three failure modes (absence, wrong identity, wrong capability) independently reproduced to `exit 1` with zero `Results:` lines in this session — none falls through to the assertions. |
| workflow comment edit | `workflow_gate_offenders()` / job graph in `failsafe-binding.test.sh` and `ci-wiring.test.sh` | closed-property parse, not text-match | WIRED | Both suites re-run green in this session after the workflow edits; the parsed step name/run-body/position are unchanged, confirmed by direct `git diff` inspection. |
| README assertion figure (line ~375) | `verify_own_assertion_count` in `_helpers.sh` | the suite's own self-count gate | WIRED | Live run in this session printed `self-count OK: failsafe-binding.test.sh — 33 == README` under all four PATH configurations tested (real parser, v5 shim, absence, kislyuk shim — the last two abort before reaching the self-count line, as expected). |
| CLAUDE.md / STATE.md prose edits | `doc-links.test.sh` SCAN_FILES | repo-relative path resolution | WIRED | `doc-links.test.sh` re-run green in this session (`6 passed, 0 failed`, 73 checkable paths resolve). |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full suite green under real installed parser | `bash scripts/__tests__/failsafe-binding.test.sh` | exit 0, `Results: 33 passed, 0 failed` (95.77s wall) | PASS |
| Full suite green under a freshly-built v5.0.0 banner shim | `PATH="<fresh mktemp>:$PATH" bash scripts/__tests__/failsafe-binding.test.sh` | exit 0, `Results: 33 passed, 0 failed`, identical tail to reference | PASS |
| Suite fails closed with zero parser on PATH | `env PATH=/usr/bin:/bin:/usr/sbin:/sbin bash scripts/__tests__/failsafe-binding.test.sh` | exit 1, FATAL absence message, 0 `Results:` lines | PASS |
| Suite fails closed under a freshly-built kislyuk-style banner shim | `PATH="<fresh mktemp>:$PATH" bash scripts/__tests__/failsafe-binding.test.sh` | exit 1, FATAL identity message naming `yq 3.4.3`, 0 `Results:` lines | PASS |
| `ci-wiring.test.sh` unaffected by the workflow comment edits | `bash scripts/__tests__/ci-wiring.test.sh` | exit 0, `Results: 41 passed, 0 failed` | PASS |
| `doc-links.test.sh` unaffected by the CLAUDE.md/STATE.md prose edits | `bash scripts/__tests__/doc-links.test.sh` | exit 0, `Results: 6 passed, 0 failed` | PASS |
| No shim/scratch artifact leaked into the repo | `git status --porcelain`, `git ls-files --others --exclude-standard \| grep -E '(^\|/)yq$\|(^\|/)scratchpad/'` | clean (only pre-existing unrelated `.gsd/`, `.planning/milestone.lock`) | PASS |

All spot-checks above were executed live in this verification session (not read from SUMMARY.md), using freshly-built, independently-authored shims stored under the session scratchpad and deleted after use.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| TEST-15 | 88-01, 88-02 | Guard suite survives a `yq` major-version bump; `require_parser()` no longer hard-pins `version v4.` with no escape hatch | SATISFIED | All three roadmap success criteria verified above; `.planning/REQUIREMENTS.md` line 41 already marked `[x]` and traceability table row 115 reads `TEST-15 \| Phase 88 \| Complete` — consistent with the evidence. No orphaned requirement: TEST-16/17/18/19 are explicitly Phase 89 scope per `88-CONTEXT.md` and REQUIREMENTS.md, not claimed by either 88-01 or 88-02's frontmatter. |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `scripts/__tests__/failsafe-binding.test.sh` | 83–95 | Capability-probe FATAL branch discards `yq`'s own stderr (all four probe invocations redirect `2>/dev/null` or `2>&1`), so a real accidental failure shows the wrong *values* but not *why* | Warning (disclosed, code-review WR-01, unfixed) | Does not change the fail-closed verdict in any constructible case (confirmed by the reviewer and re-confirmed here: every failure path independently tested in this session still reaches `exit 1`). Purely a diagnostic-quality gap in a branch that is rare to trip. Not a phase-goal blocker — none of the three roadmap success criteria depend on FATAL message richness. Left open per this project's one-gap-closure-round calibration rule; not re-litigated here as a new finding. **Disposition (operator, 2026-09-01): routed to Phase 89**, recorded under "Carried in from Phase 88 — WR-01" in `.planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md`. Deferred rather than fixed here so its ~5 lines land under Phase 89's per-file proportionality rule (TEST-18) instead of forcing a third one-off exceedance of the 6,027 global cap. That note also records two defects in the review's suggested patch (unconditional re-probe on the green path; a `set -e` hazard that would swallow the recovery hint) — do not apply WR-01's snippet verbatim. |

No debt markers (`TBD`/`FIXME`/`XXX`) found in any file touched by this phase. No `TODO`/`HACK`/`PLACEHOLDER` found either.

### Human Verification Required

None. Every truth is independently verifiable and was independently verified by direct command execution in this session (live shim construction, live suite runs, live `git diff` inspection) — no visual, real-time, or external-service behavior is involved in this phase.

### Gaps Summary

No gaps. All three roadmap success criteria are met, independently reproduced against the live
codebase rather than accepted on SUMMARY.md's word. The one open item (WR-01, the discarded-stderr
diagnostic warning from code review) is a disclosed, accepted, non-blocking quality residual under
this project's calibration rules — it does not affect fail-closed correctness and does not gate
phase completion. R-88-01 (the probe's own load-bearingness against a lying parser) and the
6,027 → 6,043 line-ceiling exceedance are both named, operator-acknowledged residuals explicitly
handed off to Phase 89 (TEST-16/17/18/19) per D-88-10/D-88-11 — not gaps in this phase's own scope.

---

_Verified: 2026-09-01_
_Verifier: Claude (gsd-verifier)_

---

# Phase 88 Plan 01 — Verification Evidence

## yq portability — captured shim runs (D-88-07 / D-88-08)

This is a **one-off manual check with no durable in-suite counterpart**. Per D-88-07, a
permanent shim-based test for the version widening would be a checker for the checker in
`scripts/__tests__/failsafe-binding.test.sh` — the one file this milestone is trying to shrink
(CLAUDE.md calibration rule 5). The evidence lives here instead, as real captured runs.

### Environment

- Real installed parser, resolved and saved before any shim touched `PATH`:
  `REAL_YQ=/opt/homebrew/bin/yq`, banner `yq (https://github.com/mikefarah/yq/) version v4.53.6`.
- `brew info yq` reports stable `4.53.6` and `brew search /^yq/` returns exactly one formula —
  there is no real yq v5 to install (D-88-05), so the stand-in below is the operative route.
- Shim construction (D-88-06): two directories under the session scratchpad
  (`mktemp`-style path outside the repository — never `scripts/`, never the repo root), each
  holding one executable file named `yq` (mode `0755`). When invoked with `--version`/`-V` each
  shim prints its fabricated banner and exits 0; for every other invocation it `exec`s the real
  parser by its absolute path (`exec "$REAL_YQ" "$@"`), never a bare `exec yq "$@"` (which would
  re-enter the shim and spin forever).
- No shim was written inside the repository at any point. Both shim directories were deleted at
  the end of this task and the working tree was confirmed to carry no untracked file named `yq`
  and no stray scratch directory (see "Cleanup confirmation" below).

### Run: Reference (no shim, installed v4.53.6 directly)

Command: `bash scripts/__tests__/failsafe-binding.test.sh`

Exit status: `0`

Captured tail (last 4 lines, verbatim):

```
Results: 33 passed, 0 failed
  self-count OK: failsafe-binding.test.sh — 33 == README
=== FAILSAFE-BINDING PASSED ===
```

This supplies the assertion-count figure the shim runs below are compared against.

### Run 1 — v5-banner shim, full suite green (D-88-08 run 1 / roadmap criterion 1)

Command: `PATH="<scratchpad>/yq-v5-shim:$PATH" bash scripts/__tests__/failsafe-binding.test.sh`

Shim banner returned for `--version`: `yq (https://github.com/mikefarah/yq/) version v5.0.0`

Exit status: `0`

Captured tail (last 4 lines, verbatim — identical to the reference run):

```
Results: 33 passed, 0 failed
  self-count OK: failsafe-binding.test.sh — 33 == README
=== FAILSAFE-BINDING PASSED ===
```

Assertion count under this run (`grep -c '  PASS:'` over the captured log): `33` — matching the
reference run exactly. Preflight passage alone is not sufficient evidence; this confirms the
suite ran its real 33 assertions under a v5.0.0 banner, not merely that the FATAL branch was
skipped.

### Run 2 — no parser on PATH at all (D-88-08 run 2 / roadmap criterion 2)

Command: `env PATH=/usr/bin:/bin:/usr/sbin:/sbin bash scripts/__tests__/failsafe-binding.test.sh`

(The parser lives in the Homebrew prefix, so this PATH leaves bash, grep, sed, awk, mktemp and
perl available while removing the parser entirely.)

Exit status: `1`

Captured full stdout+stderr (verbatim — this is the entire output, nothing trimmed):

```
FATAL: yq (mikefarah) is not on PATH.
  This suite reaches its verdict about backend/pom.xml and both workflow files by
  PARSING them with mikefarah yq (D-08) — there is no fallback and no skip path.
  Install it: brew install yq   (macOS)
  It is preinstalled on ubuntu-latest (actions/runner-images); if this step ever fails
  there, install it explicitly in a preceding CI step — never make this suite tolerate
  its absence.
```

No line beginning with two spaces and `PASS:` and no `Results:` line anywhere in this capture —
the absence branch aborted before any assertion.

### Run 3 — kislyuk-style banner shim (D-88-08 run 3 / roadmap criterion 2)

Command: `PATH="<scratchpad>/yq-kislyuk-shim:$PATH" bash scripts/__tests__/failsafe-binding.test.sh`

Shim banner returned for `--version`: `yq 3.4.3` (the python wrapper's banner shape, carrying no
mikefarah URL — drives the identity branch, not the capability probe)

Exit status: `1`

Captured full stdout+stderr (verbatim — this is the entire output, nothing trimmed):

```
FATAL: the 'yq' on PATH is not mikefarah yq.
  Got: yq 3.4.3
  A different tool named 'yq' (e.g. the python kislyuk/yq wrapper) has incompatible
  expression semantics and would silently produce wrong verdicts (T-84-09-02).
  Install the correct one: brew install yq   (macOS) — preinstalled on ubuntu-latest.
```

No line beginning with two spaces and `PASS:` and no `Results:` line anywhere in this capture —
the identity branch aborted before any assertion.

### Verdict table

| Run | Command shape | Result | Evidences |
|---|---|---|---|
| Reference | installed v4.53.6 directly | exit 0, 33 passed | baseline for run 1's comparison |
| Run 1 | v5.0.0 banner shim | exit 0, 33 passed (identical to reference) | Roadmap **criterion 1** — the suite still runs its real assertions under a newer major banner |
| Run 2 | no parser on `PATH` at all | exit 1, zero assertion lines | Roadmap **criterion 2** — absence still fails closed |
| Run 3 | kislyuk-style banner shim | exit 1, zero assertion lines | Roadmap **criterion 2** — a wrong-flavour parser still fails closed |

### Cleanup confirmation

Both shim directories (`yq-v5-shim`, `yq-kislyuk-shim`) were created under the session
scratchpad path, never inside the repository, and were deleted immediately after these four
captures. `git status --porcelain` at the end of Task 2 lists no untracked path named `yq` and no
scratch directory inside the repository.

## Named residual — R-88-01 (NOT work for this phase)

**R-88-01 — the probe's own load-bearingness is unmeasured.** A fourth shim — a valid mikefarah
v5 banner, but deliberately wrong answers to the probe's three queries — was offered during
`/gsd-discuss-phase` and **declined by the operator**. Nothing in this phase therefore
demonstrates that the capability probe actually *rejects* a parser that lies about its answers,
as distinct from a parser that merely passes every input it happens to be given. This is the
same "is the new assertion actually doing work" question the v4.4 roadmap demanded a one-off
check for on Phase 89's own per-id assertion.

This is explicitly **not work for this phase**. Do not plan, add, or execute a fourth shim here.
Reopening R-88-01 requires the operator's explicit approval under CLAUDE.md's test/guard
calibration rule 2 ("one gap-closure round per phase, then stop").
