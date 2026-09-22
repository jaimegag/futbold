---
phase: "101"
slug: "validation-backfill-planning-hygiene"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-21"
---

# Phase 101 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Register origin:** authored at plan time. All four PLAN files
(`101-01`…`101-04`) carried a parseable `<threat_model>` block, each explicitly sized per CLAUDE.md
calibration rule 4 ("threat registers scale to the app") as a *realistic failure register* rather
than a full STRIDE enumeration. This audit therefore **verifies the declared mitigations exist** —
it does not scan for new threats.

**Scope reality check.** This phase changed only `.planning/**` and `CLAUDE.md` — 20 files, zero
under `frontend/` or `backend/`, zero under `scripts/`. There is no untrusted external input, no
network surface, no authentication or privileged operation, and no new executable code anywhere in
the phase's diff. Every threat below is a *correctness/evidence-integrity* failure mode (a
fabricated verdict, a vacuous green, a guard redded by a doc move) rather than an adversarial one.
No threat rates `critical`; none is a Spoofing or Elevation class.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| archived phase artifacts → triage verdict | Trusted-but-stale input: an archived SUMMARY may name a test that no longer exists. This is the condition being measured, not an attack. | Historical planning text; no secrets, no PII |
| working tree → committed tree | A guard verdict read from local disk can differ from the same verdict in a clean checkout. This phase's one real correctness boundary. | Repo file existence / guard pass-fail state |
| installed toolchain (`~/.claude/gsd-core`) → repo documentation | Version-pinned claims cross from a tree outside the repo into `CLAUDE.md`. The risk is a claim crossing without evidence. | Version strings, file hashes, probe output |
| archived artifacts → retroactive record | A reconstructed validation record can assert coverage that does not exist. | Requirement-to-test traceability claims |
| new test → CI gate | A new bash suite would join `test-scripts`, which gates `deploy` in both workflows. **Not exercised — this phase added no test file.** | n/a (boundary not crossed) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-101-01 | Tampering (accidental) | ledger location | high | mitigate | Ledger written inside the phase directory per D-101-08. Verified: `git ls-tree HEAD .planning/` holds the same 9 pre-existing files (`MILESTONES/PROJECT/REQUIREMENTS/RETROSPECTIVE/ROADMAP/STATE/WINDOWS.md`, `config.json`, `estimation-calibration.json`) — no new top-level entry. `archive-policy.test.sh` group 2 green in a clean-checkout worktree (`11 passed, 0 failed`). | closed |
| T-101-02 | Repudiation | ledger `Command run` column | high | mitigate | Every ledger row cites a command executed in-task with output quoted. Independently re-run at HEAD by the verifier: `failsafe-binding.test.sh` → `31 passed, 0 failed`; `vitest run … ScrollToTop.test.tsx` → `5 passed (5)`; `83-audit-count-sweep.sh` → `10/10 assertions, 0 failed`. All three matched the ledger exactly. | closed |
| T-101-03 | Information Disclosure (omission) | ten-phase coverage | medium | mitigate | Ledger carries 24 requirement rows spanning all ten phase numbers {79,81,82,83,84,85,87,92,94,95}, zero blank verdicts. Confirmed in `101-VERIFICATION.md` truth 1. | closed |
| T-101-04 | Tampering (false-negative scoring) | screen application | medium | mitigate | `RESIDUAL-VACUITY` exists as a first-class verdict value in the ledger vocabulary (3 occurrences incl. the Closing Summary metric row, which reports `0`). Per D-101-05 it requires a structural reason when used. | closed |
| T-101-05 | Tampering (destructive) | the SEED-002 move | high | mitigate | The move named one explicit source path. Verified: `.planning/seeds/` still holds `SEED-001-gcp-identity-history-scrub.md`; `.planning/milestones/seeds/` holds only `SEED-002-global-matches-view-rework.md`. | closed |
| T-101-06 | Denial of Service (self-inflicted CI) | CLAUDE.md classification table | high | mitigate | The backtick-quoted `` `.planning/seeds/` `` literal survives in both split rows (2 occurrences, `(dormant)` → stays live, `(resolved)` → archive). `archive-policy.test.sh` DOC-14 closed-enumeration check green in a clean-checkout worktree. | closed |
| T-101-07 | Repudiation (false evidence) | verification method | high | mitigate | Both guard suites were run inside a throwaway `git worktree add --detach` from HEAD, not the working tree. Re-run independently by the verifier at `bcecf162` with the same result, worktree removed with `--force` afterwards. | closed |
| T-101-20 | Repudiation (false evidence, inverse) | verification ordering | high | mitigate | Commit sequenced ahead of the guard runs; each guard command opened with a scoped `git status --porcelain` gate aborting on `UNCOMMITTED:`. Verifier's own worktree was created at `bcecf162` — the post-change HEAD — so the green is over the change, not over a tree predating it. | closed |
| T-101-08 | Repudiation (overclaimed evidence) | the SUMMARY | medium | mitigate | `101-02-SUMMARY.md` labels the doc-links pass a **vacuous pass for the repoint property** in four places (lines 46, 49, 150, 160), and distinguishes it from the non-vacuous ordering property. `101-VERIFICATION.md` truth 4 independently confirms the label is correct. | closed |
| T-101-09 | Repudiation (unverified restamp) | CLAUDE.md prose edits | high | mitigate | Per D-101-15, no claim was restamped to 1.14.0 without a probe. 6 explicit `not re-checked against the installed 1.14.0` markers carry the out-list items forward as named residual D-101-14 rather than silently re-dating them. | closed |
| T-101-10 | Spoofing (false provenance) | the four probes | high | mitigate | Each probe was pinned to an installed-tree path, not a changelog or issue tracker: `83-audit-count-sweep.sh` (10/10 PASS), `query init.phase-op 87 --raw`, the 33-hook sha256 sweep against `gsd-file-manifest.json` (33/33 MATCH), and the `milestone.cjs`/`phase.cjs` source re-read. | closed |
| T-101-11 | Tampering (softened claim survives) | CLAUDE.md prose edits | medium | mitigate | The overclaiming sentence was **corrected outright, not vaguened**: the former single combined three-value allowlist attributed to both files is replaced by the asymmetric two-file breakdown (`milestone.cjs` two values, `phase.cjs` three), with an explicit "that was wrong for `milestone.cjs`" sentence. | closed |
| T-101-12 | Denial of Service (self-inflicted CI) | CLAUDE.md citations | medium | mitigate | `CLAUDE.md` is in `doc-links.test.sh`'s `SCAN_FILES` set. Suite green in a clean-checkout worktree at post-commit HEAD: `Results: 6 passed, 0 failed`, `self-count OK`, `=== DOC-LINKS PASSED ===`. | closed |
| T-101-21 | Repudiation (false evidence) | verification ordering | medium | mitigate | Same control as T-101-20, applied to plan 03: commit ahead of the guard run, `UNCOMMITTED:` abort gate, verifier's independent worktree run at post-change HEAD. | closed |
| T-101-13 | Tampering (scratch leakage) | plan 03 probe scripts | low | mitigate | `git diff --name-only 6f4a1c10..HEAD` shows 20 files, all under `.planning/` or `CLAUDE.md` — no probe artifact landed in the repo. Nothing under `~/.claude/gsd-core` was edited (the 33-hook manifest sweep read 33/33 as unmodified stock). | closed |
| T-101-14 | Denial of Service (self-inflicted CI) | new bash suite registration | high | mitigate | **Boundary never crossed.** Zero test files added: `scripts/__tests__/` is unchanged (newest mtime Sep 16, predating the phase), and the phase diff contains no `scripts/` path. No README count, workflow wiring, or executable bit to get wrong. Both existing guard suites re-run green regardless. | closed |
| T-101-15 | Repudiation (false traceability) | the written records | high | mitigate | No `{NN}-VALIDATION.md` was written for any of the ten phases — correct, since the deep pass produced zero GAP and zero COVERED outcomes. The ledger is the only record, and each of its CLEAN rows names a file and a command. Absence of an artifact cannot overstate coverage. | closed |
| T-101-16 | Tampering (vacuous test counted as closure) | new tests | high | mitigate | **Precondition never fired** — zero new tests, so no red-then-green observation was owed. The Closing Summary records `GAP outcomes (closed with a new test): 0`. | closed |
| T-101-17 | Denial of Service (unbounded scope) | the round boundary | medium | mitigate | Exactly one gap-closure round ran (101-01 measured, 101-04 deep-audited); Closing Summary records `Gap-closure rounds run: 1`. D-101-06 restated as binding in the plan action. Consistent with CLAUDE.md calibration rule 2. | closed |
| T-101-18 | Tampering (destructive prose edit) | `.planning/REQUIREMENTS.md` | medium | mitigate | The deliberate quotation of the stale six-phase set survives at line ~100 as the object of the correction narrative, while `.planning/MILESTONES.md` now states the full ten-phase set (`grep -n "79, 81, 82, 84, 85, 87" .planning/MILESTONES.md` → no match). Inverted assertion held. | closed |
| T-101-19 | Denial of Service (calibration violation) | new guards | medium | mitigate | No new guard was built. The one flagged item (Phase 83 / TOOL-02) was judged RESIDUAL precisely *because* two candidate check shapes were rejected against calibration rules 1 (no accident path — it asserts a one-time process property over an archived phase) and 5 (no checker-for-the-checker). | closed |
| T-101-22 | Repudiation (false evidence) | verification ordering | high | mitigate | Both plan-04 task actions sequenced the commit ahead of the checks; every committed-state command opened with a scoped `git status --porcelain` gate aborting on `UNCOMMITTED:`; each `fails_when` states what its suite can and cannot observe. The sharpest case (`git ls-files` loop printing `CHECKED` over zero files) is named explicitly in the plan rather than left implicit. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` (`high`) count toward `threats_open`*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

No accepted risks. All 22 threats carried a `mitigate` disposition and all 22 verified closed — none
required acceptance.

**Distinct from the phase's one named residual.** Phase 83 / TOOL-02 is a *validation-coverage*
residual recorded in `101-VALIDATION-LEDGER.md`'s `## Deep-Pass Outcome`, not a security risk: it is
a one-time process-discipline property over an already-closed, archived phase with no forward
accident path. It is listed here only so a future reader does not mistake its absence from this
table for an oversight.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-21 | 22 | 22 | 0 | /gsd-secure-phase (orchestrator, L1 verification) |

**Method.** Register built from the four PLAN `<threat_model>` blocks (22 threats; no SUMMARY
carried a `## Threat Flags` section). Each mitigation verified against current HEAD by direct repo
inspection — `git ls-tree`, `git ls-files`, `git diff --name-only 6f4a1c10..HEAD`, targeted greps
over `CLAUDE.md`, `101-VALIDATION-LEDGER.md` and the plan SUMMARYs — cross-read against
`101-VERIFICATION.md` (status `passed`, 5/5 truths, whose author independently re-ran both guard
suites in a fresh `git worktree add --detach` at `bcecf162` plus three ledger spot-check commands).
ASVS L1 grep-depth applies: `workflow.security_asvs_level: 1`, register authored at plan time,
`threats_open: 0` — no deeper auditor pass required by the workflow's short-circuit rule.

**Non-vacuity note.** Four threats (T-101-14, T-101-16, T-101-19, and the `new test → CI gate`
boundary) closed because their precondition never fired — the phase added no test file and built no
guard. That is a real closure, not an unchecked one: it was established from the phase diff, which
contains zero `scripts/` paths, rather than assumed from the plan's intent.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer) — 22/22 `mitigate`
- [x] Accepted risks documented in Accepted Risks Log — none required; stated explicitly
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-21
