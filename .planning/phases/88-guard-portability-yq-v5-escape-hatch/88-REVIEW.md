---
phase: 88-guard-portability-yq-v5-escape-hatch
reviewed: 2026-09-01T00:00:00Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - scripts/__tests__/failsafe-binding.test.sh
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - CLAUDE.md
  - scripts/__tests__/README.md
findings:
  critical: 0
  warning: 1
  info: 0
  total: 1
status: issues_found
---

# Phase 88: Code Review Report

**Reviewed:** 2026-09-01T00:00:00Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

The substantive change is `require_parser()` in `scripts/__tests__/failsafe-binding.test.sh`
(lines 57–96): the old `grep -qE 'version v4\.'` banner pin is replaced with a three-construct
capability probe (XML attribute extraction, recursive map/`has()` filtering, and `-e` exit-status
semantics on `contains()`), gated behind the pre-existing `github.com/mikefarah/yq` identity check.

I read the full diff, then independently re-typed and ran the four probe lines against the
installed `yq (https://github.com/mikefarah/yq/) version v4.53.6` (all four passed with the exact
pinned literals), and against a hand-written fake binary that reports a bogus "mikefarah v99.0.0"
identity banner but is behaviorally inert — it correctly reached the FATAL branch and `exit 1`.
I traced `set -euo pipefail` interaction for every new line (each `||` construct correctly
short-circuits `errexit`; the two command substitutions swallow failure via an in-substitution
`|| true` rather than letting `set -e` fire on the assignment) and found no incorrect quoting,
no unset-variable hazard under `set -u`, and no path that returns without reaching `exit 1` on a
failed probe.

**The capability-probe design is sound and is a genuine improvement over the version it
replaces**, not just a lateral rename: the old `version v4.` substring check would have accepted
a real-but-broken mikefarah v4.x build too old to support `-p=xml` (XML support landed partway
through the v4 line), whereas the new probe correctly rejects it by exercising the actual feature.
It also correctly rejects a mikefarah v3-shaped binary (different CLI grammar entirely — no
`-p`/`-o`/`-I`/`-e`/`contains()`), and correctly permits a hypothetical future v5 build that keeps
these four specific behaviors, which is the phase's stated goal.

The two CI workflow diffs are comment-text-only, and the edited blocks in `ci-cloudrun.yml` and
`ci-railway.yml` are byte-identical (`diff` on the two blocks returns nothing), consistent with
every other place in this repo that pins the two workflows to matching wording. `CLAUDE.md` and
the suite `README.md` sweeps are internally consistent with the code change — no residual "v4"
literal remains anywhere in prose that describes current behavior, the removed "yq v5 would break
this suite everywhere" limitation item is genuinely resolved (not just deleted), and the
line-count math in CLAUDE.md's second-exceedance note (`6,027 -> 6,043`, `+16` lines) matches the
actual `git diff --stat` delta and the current `wc -l` total of `scripts/__tests__/*.sh`.

One quality gap, not a correctness defect: see WR-01 below. It does not change the fail-closed
verdict in any case I could construct — it only reduces how much a future reader learns from the
FATAL message when a real (accidental) probe failure occurs.

I deliberately did not re-flag the already-documented residual that the capability probe doesn't
exercise every yq construct the rest of the suite depends on (`keys`/`sort`/`join`/`tostring` used
by the `KEYSET` and job-graph rules) — this is explicitly named as R-88-01 in both
`failsafe-binding.test.sh`'s own comments and `scripts/__tests__/README.md`, and per this project's
one-gap-closure-round rule, a named and accepted residual is not something to re-litigate as a new
finding in the same review pass.

## Warnings

### WR-01: Capability-probe failures discard the underlying `yq` stderr, weakening the FATAL diagnostic

**File:** `scripts/__tests__/failsafe-binding.test.sh:83-95`
**Issue:** All four probe invocations redirect stderr to `/dev/null` (the two value probes via
`2>/dev/null || true`, the two exit-status probes via `>/dev/null 2>&1`). When the capability
check trips, the FATAL block prints the version banner and the (wrong) *values* produced, but has
no way to show *why* — e.g. "unknown flag: -p" from an old v4 build, a segfault, a permissions
error on the binary, or a config-driven behavior change (e.g. a custom `--xml-attribute-prefix` in
a stray `~/.yq.yml`). Every other FATAL branch in this same function (the `command -v` miss and
the identity mismatch) prints the full captured diagnostic (`Got: ${version_banner}`) precisely so
a solo developer hitting this cold months from now doesn't have to re-derive the cause by hand.
The capability-probe branch is the one place in `require_parser()` that breaks that established
pattern, and it's also the branch most likely to be tripped by something genuinely surprising (a
`brew upgrade`, a runner-image refresh) rather than plain absence.
**Fix:** Capture stderr from at least the two value probes into a variable and surface it (or the
first line of it) in the FATAL message, without changing the pass/fail logic:
```bash
local probe_xml probe_xml_err probe_map probe_map_err
probe_xml_err="$(yq -p=xml -o=json -I=0 '.r.a."+@id"' <<< '<r><a id="1">x</a></r>' 2>&1 1>/dev/null || true)"
probe_xml="$(yq -p=xml -o=json -I=0 '.r.a."+@id"' <<< '<r><a id="1">x</a></r>' 2>/dev/null || true)"
# ... same pattern for probe_map ...
if [ "${probe_xml}" != '"1"' ] || [ "${probe_map}" != "1" ] \
   || [ "${probe_true}" != "0" ] || [ "${probe_false}" = "0" ]; then
  echo "FATAL: the 'yq' on PATH cannot do what this suite needs (capability probe failed)." >&2
  echo "  version banner: ${version_banner}" >&2
  echo "  probe results — xml-attr: ${probe_xml:-<empty>} (want \"1\"), map-count: ${probe_map:-<empty>} (want 1)," >&2
  echo "  -e true/false exit: ${probe_true}/${probe_false} (want 0/non-zero)." >&2
  [ -n "${probe_xml_err}" ] && echo "  xml probe stderr: ${probe_xml_err}" >&2
  [ -n "${probe_map_err}" ] && echo "  map probe stderr: ${probe_map_err}" >&2
  echo "  Pin a known-good mikefarah build: brew install yq   (macOS) — preinstalled on ubuntu-latest." >&2
  exit 1
fi
```
This doubles the number of `yq` invocations in the rare failure path only (the common, passing
path is unaffected), and does not add a new guard layer or new assertion — it's a message-quality
fix inside the existing fail-closed branch.

---

_Reviewed: 2026-09-01T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
