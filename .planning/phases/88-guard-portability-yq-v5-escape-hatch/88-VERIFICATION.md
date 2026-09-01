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
