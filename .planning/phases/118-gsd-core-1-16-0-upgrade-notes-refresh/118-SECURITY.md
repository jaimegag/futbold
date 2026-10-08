---
phase: "118"
slug: "gsd-core-1-16-0-upgrade-notes-refresh"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-08"
---

# Phase 118 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Register sized per CLAUDE.md calibration rule 4. The phase's only untrusted input is the
> npm package the operator installed. Everything else edits markdown or runs worktree-confined
> CLI probes. Built from the three PLANs' `<threat_model>` blocks (authored at plan time).
> Verified at L1 (grep depth) with `security_block_on: high`.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| npm registry → ~/.claude | The operator installs `@opengsd/gsd-core` (1.15.0 → 1.16.0) | third-party code executed on the dev box |
| probe worktree → live tree | `phase.complete`, `config-set` and `state.*` probes run in a detached worktree that shares the live `.git` | planning-state writes |
| installed toolchain → config.json | The adopt verdict changes live workflow behaviour | one config key |
| repo → CI | CLAUDE.md, ROADMAP.md and pending todos are in the doc-links scan set, which gates both deploys | repo-relative citations |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-118-01 | Tampering | CLAUDE.md stamps written against a broken or partial install | high | mitigate | 118-01 Task 2 gate: VERSION, runtime-identity and the manifest all agree on 1.16.0, and `init.plan-phase 118` and `progress` both exit 0, before any stamp. `118-01-SUMMARY.md:184` reads `Installed gsd-core version: 1.16.0`. The `STILL-1.15.0` verify passes. | closed |
| T-118-02 | Tampering | todo-move commits | medium | mitigate | `bbca5b78` moves the folded todo from `pending/` to `completed/` as rename `R077`, in one commit. The monitor todo was deliberately not moved (defect 2 is still open). Verifies 118-01 #9 and 118-03 #7 both pass. | closed |
| T-118-SC | Tampering | npm install of `@opengsd/gsd-core` (operator-run) | high | mitigate | Plan 01's blocking-human checkpoint quoted `npm view` maintainers for latest and for 1.15.0. They are the same three (`118-01-SUMMARY.md:80,90`). The operator confirmed at `/gsd-update` before the install ran, and a pinned 1.15.0 rollback was available (D-11). Plans 02 and 03 install nothing, which is their accept disposition. | closed |
| T-118-03 | Tampering | state-writing probe verbs | high | mitigate | Probes ran only in `mktemp` detached worktrees, all removed: `git worktree list` shows the main worktree alone. The live Phase 118 checkbox and the DOC-25 row are still unchecked, and `mode` is still `interactive`. Verify 118-02 #1 passes. | closed |
| T-118-04 | Tampering | `.planning/config.json` adopt | medium | mitigate | One scoped key was added: `gates.confirm_transition: false`. `git diff 0d094c04 HEAD -- .planning/config.json` shows only that key. It reads back through `config-get` and can be reverted with git. Verify 118-02 #3 passes (`verdict=adopt`). | closed |
| T-118-05 | Denial of service | the phase's final HEAD (doc-links scan set) | medium | mitigate | 118-03 Task 3 ran clean-HEAD doc-links at `5a6c0d20` behind the `UNCOMMITTED:` refusal: 6 passed, 0 failed. Re-run during `/gsd-validate-phase 118` and still passing. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

No accepted risks. T-118-SC appears as `accept` in Plans 02 and 03 only because neither plan
installs anything. The threat is mitigated where it actually happens, in Plan 01.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-08 | 6 | 6 | 0 | /gsd-secure-phase 118 (orchestrator, L1 short-circuit; auditor not spawned per Step 3) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-08
