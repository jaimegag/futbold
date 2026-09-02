---
phase: "88"
slug: "guard-portability-yq-v5-escape-hatch"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-01"
---

# Phase 88 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Register origin: **authored at plan time** — both `88-01-PLAN.md` and `88-02-PLAN.md` shipped a
`<threat_model>` block, so this audit verified existing mitigations rather than building a
register retroactively. ASVS level 1, blocking severity `high`, per `.planning/config.json`.

Scope note, carried from both plans and consistent with CLAUDE.md calibration rule 4: this phase
takes no untrusted external input, installs no package, opens no network or user-facing surface,
and adds no runtime code — it edits one shell guard suite, two CI comment blocks, and prose. The
register below therefore names realistic failure modes rather than enumerating STRIDE for
completeness. No `T-88-SC` supply-chain row exists, deliberately: no npm, pip, or cargo install
occurs anywhere in this phase, so no Package Legitimacy Audit applies.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| developer / CI shell `PATH` → the guard suite | a binary named `yq`, of unverified provenance and version, decides every `backend/pom.xml` and workflow verdict | parsed XML/YAML structure; no secrets |
| the guard suite → both deploy workflows | a wrong or absent verdict from `test-scripts` decides whether the seven Testcontainers ITs gate a deploy | pass/fail signal only |
| a prose edit → the CI workflow document | a comment edit that accidentally lands inside a step body changes what the `test-scripts` job runs | workflow step semantics |
| a doc claim → the next agent that reads it | CLAUDE.md and the pending todo are read as instructions by later planners and executors | behavioural instructions |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-88-01 | Tampering | `require_parser()` identity check | high | mitigate | `grep -qF 'github.com/mikefarah/yq'` verified byte-identical pre/post; only the `version v4\.` operand was removed from the compound condition. Kislyuk-banner shim reaches `exit 1` with zero `Results:` lines | closed |
| T-88-02 | Tampering | future parser major with changed expression semantics | high | mitigate | Four probe assignments over three constructs (xml→json attribute, recursive `!!map` selection, `yq -e` true/false), each compared to a literal measured on the installed build; single `exit 1` in the branch | closed |
| T-88-03 | Elevation of Privilege | probe bypass via env var or `CI` conditional | medium | mitigate | Function-scoped scan of `require_parser()` for `CI`, `GSD_`, `SKIP`, `FORCE`, `ALLOW`, `_YQ` and `export` returns nothing — no escape hatch of any spelling, no CI branch | closed |
| T-88-04 | Denial of Service | an over-broad probe blocking both deploys on a healthy parser | medium | mitigate | Probe limited to the three constructs the suite actually uses; suite exits 0 live under the real mikefarah 4.53.6 and under the v5.0.0 shim, 33/33 both times | closed |
| T-88-05 | Information Disclosure | FATAL message echoes the raw parser version banner | low | accept | A version banner carries nothing sensitive and the message already shipped in this shape pre-phase. See Accepted Risks Log AR-88-01 | closed |
| T-88-06 | Tampering | a scratch file named `yq` left on PATH or inside the repo | medium | mitigate | `find` over the worktree and `git ls-files --others` both return no file named `yq`; shims were built under `mktemp` outside the tree with PATH scoped to one command | closed |
| T-88-07 | Repudiation | a hand-written verification transcript standing in for a real run | medium | mitigate | `88-VERIFICATION.md` carries real captured output, and the phase verifier independently rebuilt its own shims and re-ran all three negative cases rather than reading the document | closed |
| T-88-08 | Tampering | the `test-scripts` job in either workflow | high | mitigate | Diff of both workflows filtered to non-comment changed lines returns **zero** rows — the edit is provably comment-text-only. Step name, run body and steps-sequence position unchanged; `ci-wiring.test.sh` 41/41 green | closed |
| T-88-09 | Tampering | one workflow edited without the other | medium | mitigate | The edited comment block plus its following step compared across both files: byte-identical | closed |
| T-88-10 | Repudiation | a doc that still asserts a now-false requirement | medium | mitigate | Negative grep for every swept fixed-version literal across CLAUDE.md, `scripts/__tests__/README.md` and both workflows returns nothing; CLAUDE.md item 4 and the STATE.md gap entry are deletions, not stubs | closed |
| T-88-11 | Denial of Service | a second or moved assertion figure in the README turning the suite red on every future run | high | mitigate | Exactly one assertion figure in the failsafe-binding subsection, reading 33; suite's own `self-count OK: failsafe-binding.test.sh — 33 == README` line green | closed |
| T-88-12 | Tampering | the pending todo losing its Phase 89 scope | medium | mitigate | Re-verified after the post-phase WR-01 edit: file still in `todos/pending/`, `resolves_phase: 89`, `## Sequencing` and `## Evidence` both present | closed |
| T-88-13 | Information Disclosure | a reworded doc introducing a path that does not resolve | low | mitigate | `doc-links.test.sh` 6/6 green after every edit, including the post-phase WR-01 routing commit; CLAUDE.md, STATE.md and the pending todo are all in its `SCAN_FILES` set | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-88-01 | T-88-05 | The capability-probe FATAL branch echoes `yq --version` output. A version banner is not sensitive, the pre-phase code already printed it in the identical `Got: ${version_banner}` shape, and suppressing it would remove the only diagnostic a cold reader gets. Accepted unchanged from the plan's own disposition. | Operator | 2026-09-01 |

*Accepted risks do not resurface in future audit runs.*

---

## Note for Phase 89 — WR-01 has a disclosure dimension

Code review WR-01 (routed to Phase 89 on 2026-09-01) proposes surfacing `yq`'s **stderr** in the
capability-probe FATAL message. That is a diagnostics improvement, but it widens T-88-05 slightly:
unlike the version banner, `yq` stderr can embed a local filesystem path — a stray `~/.yq.yml`
parse error names the file, which leaks a home-directory path into CI logs.

Severity is low and the blast radius is a username at most, so this is not a reason to drop WR-01.
It is recorded here so the Phase 89 implementer makes the call knowingly rather than inheriting
AR-88-01's "a banner carries nothing sensitive" rationale for a different, slightly wider string.
The mitigation, if wanted, is a one-line trim to the first line of stderr.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-01 | 13 | 13 | 0 | /gsd-secure-phase (orchestrator, L1 short-circuit) |

Short-circuit basis: `threats_open: 0` AND `register_authored_at_plan_time: true` AND
`asvs_level == 1` — per the secure-phase workflow, L1 grep-depth classification is sufficient and
no `gsd-security-auditor` spawn is required. Every row above was classified against the live
implementation and re-run commands, not against SUMMARY.md claims.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-01
