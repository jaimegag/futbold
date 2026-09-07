# Phase 88: Guard Portability — yq v5 Escape Hatch - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-01
**Phase:** 88-guard-portability-yq-v5-escape-hatch
**Areas discussed:** Acceptance rule shape, How we prove v5 works, Line budget for the fix, Doc sweep scope

---

## Acceptance rule shape

| Option | Description | Selected |
|--------|-------------|----------|
| Capability probe | Keep the mikefarah-URL banner check; replace the `version v4.` regex with a smoke test of the yq features the suite depends on. Version-agnostic by construction | ✓ |
| Version floor (v4 or newer) | Parse the major from the banner, accept >= 4. Simplest diff, but accepts a v5 whose expression semantics changed | |
| Explicit v4+v5 allowlist | Accept `version v4.` or `version v5.` with a comment to add the next major. Reintroduces the same trap one major later | |
| Probe + floor together | Both checks. Belt-and-braces, most lines | |

**User's choice:** Capability probe
**Notes:** Survives v6 too; never needs editing again when a major ships.

---

## Acceptance rule shape — probe scope

| Option | Description | Selected |
|--------|-------------|----------|
| One XML + one YAML round-trip | Two tiny fixtures, ~10 lines | |
| Full expression coverage | Probe every distinct construct the suite uses (~40 lines) | (first pick, then trimmed) |
| Minimal XML-only probe | Just `-p=xml -o=json`, ~5 lines | |

**User's choice:** Full expression coverage — then trimmed on the follow-up below.

### Follow-up: confirm or trim

| Option | Description | Selected |
|--------|-------------|----------|
| Confirm full coverage | Accept the ~40 lines and the rule-5 tension as a named exception | |
| Trim to constructs that can silently lie | Probe only `-p=xml -o=json`, `select(type == "!!map")`, `-e` exit codes — the ones whose failure mode is a wrong answer rather than a crash. ~15 lines | ✓ |
| Full coverage, funded by a deletion | Keep full coverage, delete `[self] D-08` to pay for it | |

**User's choice:** Trim to constructs that can silently lie
**Notes:** Claude flagged that full coverage re-states the suite's own queries in a second place, colliding with CLAUDE.md calibration rule 5 and the proportionality ceiling. The trim keeps protection where a wrong answer is possible and drops it where the construct crashes loudly anyway.

---

## Acceptance rule shape — failure behaviour

| Option | Description | Selected |
|--------|-------------|----------|
| Hard fail with actionable message | Exit 1 naming the failed probe, got-vs-expected, and the recovery. Preserves criterion 2 | ✓ |
| Warn and continue | Run assertions anyway with a loud warning | |
| Hard fail, plus an env escape hatch | `FAILSAFE_YQ_SKIP_PROBE=1` bypass for an informed operator | |

**User's choice:** Hard fail with actionable message
**Notes:** Escape hatch rejected as owner-sabotage surface under calibration rule 1.

---

## Acceptance rule shape — the banner check's other half

| Option | Description | Selected |
|--------|-------------|----------|
| Keep it, drop only the version regex | mikefarah-URL check stays as the cheap identity check; only `version v4.` is replaced | ✓ |
| Drop both, rely on the probe alone | Probe already rejects kislyuk; fewer lines but a worse error message | |
| Keep it, and also record the observed version | Echo the detected banner into suite output for CI forensics | |

**User's choice:** Keep it, drop only the version regex
**Notes:** The URL half has no portability problem — mikefarah's banner URL is stable across majors.

---

## How we prove v5 works

**User's first response was a question, not a selection:** *"Does it make sense for me to install in this machine? I'm happy to bump to v5, but I don't want to break what we are trying to do here by removing v4."*

**Claude checked rather than answered from memory:** `brew info yq` → stable `4.53.6`; `brew search /^yq/` → one formula. No yq v5 exists and there are no versioned `yq@N` formulae. So there is nothing to install and no v4-vs-v5 tradeoff — which is why the roadmap criterion says "or an equivalent stand-in". The stand-in is a `mktemp` PATH shim that cannot disturb the installed binary.

### Re-asked: one-off or durable?

| Option | Description | Selected |
|--------|-------------|----------|
| One-off in VERIFICATION.md | Build shim, run suite, paste real output, delete shim. Zero durable lines | ✓ |
| Durable test in the suite | Permanent shim-based test case; protects against silent reversion but grows the file | |
| Both | Highest confidence, largest line cost | |

**User's choice:** One-off in VERIFICATION.md
**Notes:** Matches the precedent the v4.4 roadmap already set for Phase 89's own load-bearing check.

### What the run must demonstrate

| Option | Description | Selected |
|--------|-------------|----------|
| Full suite green under the v5 shim | Reaches `=== FAILSAFE-BINDING PASSED ===` with the same assertion count as under real v4 | ✓ |
| Preflight passage only | Just show require_parser() no longer aborts | |
| Green under v5 shim plus a negative control | The above plus kislyuk and broken-probe shims | |

**User's choice:** Full suite green under the v5 shim

### Evidencing criterion 2 (still fails closed)

| Option | Description | Selected |
|--------|-------------|----------|
| Two more shim runs in the same VERIFICATION.md | Empty PATH (absence branch) and kislyuk banner (identity branch), both exit 1 before any assertion | ✓ |
| Broken-probe shim as well | A third shim with a valid v5 banner but wrong probe answers — proves the probe itself is load-bearing | |
| Reason from the code, no captured run | Argue from the diff that the untouched branches still fire | |

**User's choice:** Two more shim runs
**Notes:** Broken-probe shim declined → recorded as named residual R-88-01 rather than re-litigated.

---

## Line budget for the fix

| Option | Description | Selected |
|--------|-------------|----------|
| Named exemption, recorded like R-86-01-a | Document the exceedance in CLAUDE.md the way the 6,019→6,027 one-off already is | |
| Fund it by deleting the `[self] D-08` assertion | Net-neutral; CLAUDE.md already documents that assertion as not the durable guarantee | |
| Defer the cap question entirely to Phase 89 | Land the probe, let the number rise; Phase 89's TEST-18 replaces the global cap anyway | ✓ |

**User's choice:** Defer the cap question entirely to Phase 89

### Follow-up: say anything about the now-stale ceiling?

| Option | Description | Selected |
|--------|-------------|----------|
| One-line pointer in CLAUDE.md | One sentence on calibration rule 3: knowingly exceeded by Phase 88, superseded by Phase 89's TEST-18 | ✓ |
| Stay silent, note it in CONTEXT.md only | Zero doc churn; risk of a wrong number with no signal for one phase | |
| Record it as a named residual instead | File it like NR-87-01 without touching CLAUDE.md | |

**User's choice:** One-line pointer in CLAUDE.md

---

## Doc sweep scope

| Option | Description | Selected |
|--------|-------------|----------|
| Everything that becomes false | CLAUDE.md §82/§99/item 4, README.md's 5 mentions, both workflow step comments | ✓ |
| Code + CLAUDE.md only | Smallest diff; leaves README.md contradicting the code | |
| Everything, plus close the CLAUDE.md limitation list entry | Full sweep and remove item 4 outright | (resolved by the follow-up below) |

**User's choice:** Everything that becomes false

### Follow-up: rewrite item 4 or remove it?

| Option | Description | Selected |
|--------|-------------|----------|
| Remove it, renumber the list | The list is titled "permanent, not open work items"; a fixed entry doesn't belong | ✓ |
| Rewrite in place as the new posture | Keeps numbering stable for existing citations | |
| Remove from that list, add to Testing & Verification | Move the knowledge to where a guard-editor meets it | |

**User's choice:** Remove it, renumber the list

### Follow-up: STATE.md gap entry and the Phase 89 todo

| Option | Description | Selected |
|--------|-------------|----------|
| Clear the STATE.md gap, leave the todo for Phase 89 | Strike only the todo's yq "Caution" section; the todo stays pending as `resolves_phase: 89` | ✓ |
| Clear STATE.md only, touch nothing in the todo | Leaves a live instruction to do shipped work | |
| Leave both, handle at milestone close | Phase 89 starts before that close and reads the todo | |

**User's choice:** Clear the STATE.md gap, leave the todo for Phase 89

---

## Claude's Discretion

- Exact probe fixture content, variable naming, and error-message wording inside `require_parser()`.
- Exact placement of the probe lines within the existing preflight block.
- Wording of the CLAUDE.md one-line pointer and the reworded v4 → version-agnostic prose.

## Deferred Ideas

- **R-88-01** — broken-probe shim (valid v5 banner, wrong probe answers) declined; the probe's own load-bearingness stays unmeasured.
- Full expression coverage in the probe — cut under calibration rule 5.
- Durable in-suite test for the version widening — cut in favour of the one-off.
- Deleting `[self] D-08` to fund lines — declined here as out of remit; live candidate for Phase 89.
- Three pending todos reviewed and not folded (all already mapped to Phases 89/91 or monitor-only).
