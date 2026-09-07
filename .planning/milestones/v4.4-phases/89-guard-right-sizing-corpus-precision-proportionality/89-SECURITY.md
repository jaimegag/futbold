---
phase: "89"
slug: "guard-right-sizing-corpus-precision-proportionality"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-02"
---

# Phase 89 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

Phase 89 edited one bash test suite, its README pin, and six planning/documentation files in a
single-developer repository. It **takes no untrusted external input** — no network surface, no
user-supplied data, no new dependency, no application code path (0 files under `frontend/`,
0 under `backend/`). Per CLAUDE.md calibration rule 4, the register below is deliberately short and
names realistic failure modes rather than enumerating for completeness.

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| guard suite → deploy gate | `scripts/__tests__/failsafe-binding.test.sh` runs in `test-scripts`, which gates `deploy` in both `ci-cloudrun.yml` and `ci-railway.yml`. A suite that passes while proving nothing, or one that stops running, is the only real hazard in this phase. | pass/fail verdict over `backend/pom.xml` + both workflow files |
| live docs → CI | `CLAUDE.md` and `.planning/STATE.md` are in `doc-links.test.sh`'s `SCAN_FILES` set, also in `test-scripts`. A broken citation is a real red build. | repo-relative path citations |
| planning docs → GSD tooling | `REQUIREMENTS.md`'s traceability table and STATE.md's Quick Tasks table are parsed by exact header match and a Status enum allowlist; a shape or vocabulary change fails silently in both directions. | table headers, Status cell vocabulary |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-89-01 | Tampering | `expected_offenders()` / bypass driver loop | high | mitigate | Wildcard default is `FATAL … exit 2` (`failsafe-binding.test.sh:1947`) — an id in `BYPASS_CORPUS` with no declared set aborts, never skips (D-89-02). Verified live: the id-parsing probe hitting an undeclared id aborted with the FATAL message. | closed |
| T-89-02 | Spoofing | the exact-set comparison | high | mitigate | D-89-05 negative control recorded in `89-VERIFICATION.md` (commit `2414884`): `pom-drop-verify-goal` mis-declared to `POM-GOAL-IT` in a `mktemp` sandbox produced a real captured red run, with a reverted green re-run for discrimination. The assertion is load-bearing, not vacuous. | closed |
| T-89-03 | Denial of Service | `require_parser()` WR-01 patch | medium | mitigate | Both probe stderr captures live inside the failure branch and print unconditionally with `${var:-<none>}` defaults, never behind a `[ -n … ] &&` compound — so under `set -euo pipefail` an empty capture cannot kill the script before the "Pin a known-good mikefarah build" recovery hint prints (commit `62c35ba`, D-89-17/D-89-18). Verified by reading the shipped branch. | closed |
| T-89-04 | Information Disclosure | measurement sandbox | low | mitigate | `git status --porcelain -- scripts/` is empty; no fixture, capture, or scratch artifact entered the repository (D-89-22, CLAUDE.md scratch rule). The two untracked entries repo-wide (`.gsd/`, `.planning/milestone.lock`) are GSD tooling state, not phase-89 artifacts. | closed |
| T-89-05 | Tampering | `BYPASS_CORPUS` reduction (48 → 26) | high | mitigate | Re-derived live against the shipped `expected_offenders()`: **26 ids yield 26 distinct declared sets, zero duplicates, zero empties** — the D-89-06 one-id-per-signature property holds by construction, so the reduction dropped only byte-identical duplicate signatures and no rule signature was lost. | closed |
| T-89-06 | Denial of Service | non-vacuity floor / corpus size | high | mitigate | `BYPASS_NONVACUITY_FLOOR=26` is an **exact pin** (D-89-08), reding in both directions — a silently emptied *or* silently grown corpus both fail. Live run: `PASS: [corpus] non-vacuity floor — BYPASS_CORPUS carries 26 id(s) (exact pin 26)`; `HEALTHY_CORPUS` floor 16 also green. | closed |
| T-89-07 | Tampering | README assertion-count pin | high | mitigate | Same-commit rule (D-89-20) with the OBSERVED figure written, not a predicted one (commit `9e6ba56`). Live run confirms the self-check: `self-count OK: failsafe-binding.test.sh — 31 == README`. A desynchronised figure self-fails and reds `test-scripts` in both workflows. | closed |
| T-89-08 | Tampering | `[self]` block deletion boundary | high | mitigate | Keep-list verified present after the deletion: `line_containing()`, `pom_failsafe_bounds()`, `wf_step_bounds()` each defined exactly once, as are all three verdict functions (`pom_binding_offenders`, `workflow_gate_offenders`, `ledger_offenders`). No `[self]` remnant remains. Full suite green: **31 passed, 0 failed**. | closed |
| T-89-09 | Denial of Service | `doc-links.test.sh` scan set | high | mitigate | Doc-link gate run live post-phase: `PASS: all 73 checkable cited paths resolve` (3 gitignored, 2 allow-listed skipped) — **6 passed, 0 failed**. No repointed or deleted citation in CLAUDE.md, STATE.md, MILESTONES.md or PROJECT.md broke. | closed |
| T-89-10 | Tampering | `REQUIREMENTS.md` Status enum | high | mitigate | Full-column sweep of the traceability table yields exactly two values — `Complete` (5) and `Pending` (7) — both inside the CLI's allowlist. TEST-19 was flipped via the `requirements mark-complete` CLI, not by hand, and its nuance lives in a footnote beneath the table, not in the cell and not in a fourth column. | closed |
| T-89-11 | Repudiation | historical narration in planning docs | medium | **accept** | Accepted risk AR-89-01 below. The sweep was scoped to sentences asserting a rule *in force now*; dated historical entries were deliberately preserved and each is named in `89-03-SUMMARY.md` (MILESTONES.md's Phase 86 line narrating the then-current 6,019-line bound; STATE.md's dated Phase 88 decisions-log entry). | closed |
| T-89-12 | Tampering | scope creep into `frontend/` | medium | mitigate | `git diff --name-only 8b9fb2e^..edd91f5` touches **0 paths under `frontend/`** (17 `.planning`, 1 `CLAUDE.md`, 2 `scripts`). D-89-15 held; CLAUDE.md's frontend test gate was correctly not triggered for a phase that does not run it. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on (`high`) count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

No `critical` threats. No package-manager install tasks were executed in this phase, so no
package-legitimacy gate applies.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-89-01 | T-89-11 | The global-ceiling sweep touched documents that are partly a historical record. Rewriting a sentence that narrates what was true at the time would falsify the record rather than correct it. Scope was therefore bounded to in-force assertions; historical narration was preserved verbatim and each preservation is named in `89-03-SUMMARY.md`. Residual risk is that a reader mistakes a preserved dated figure for a current one — mitigated by the CLOSED/historical markers added alongside each. | Plan 89-03 (`accept` disposition, authored at plan time) | 2026-09-02 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-02 | 12 | 12 | 0 | /gsd-secure-phase (orchestrator, State B — register built from 3 PLAN threat models) |

**Evidence gathered this audit (live, post-phase, not from artifacts):**

- `bash scripts/__tests__/failsafe-binding.test.sh` → **31 passed, 0 failed**, `=== FAILSAFE-BINDING PASSED ===`, `self-count OK: 31 == README`
- `bash scripts/__tests__/doc-links.test.sh` → **6 passed, 0 failed**, all 73 checkable cited paths resolve
- `expected_offenders()` re-derivation over `BYPASS_CORPUS` → 26 ids, **26 distinct declared sets**, no duplicates, no empties
- `git status --porcelain -- scripts/` → empty (no leaked fixtures)
- `git diff --name-only 8b9fb2e^..edd91f5 | grep -c '^frontend/'` → **0**
- `REQUIREMENTS.md` Status column vocabulary → `{Complete: 5, Pending: 7}` only

**Code review cross-check:** `89-REVIEW.md` reports 0 critical / 0 blockers / 0 warnings. Its single
Info finding (IN-01 — two historical comments naming retired corpus ids) was resolved in commit
`17de030` before this audit.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-02
