---
phase: "136"
slug: "publish-cleanup-done-docs"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-14"
---

# Phase 136 — Validation Strategy

> Per-phase validation contract, reconstructed from the executed artifacts (validate-phase State B).
> Sources: `136-0{1..6}-PLAN.md`, `136-0{1..6}-SUMMARY.md`, `136-MEASUREMENT.md`. No new tracked guard (calibration rules 1, 3, 5).
> Standing rule: every check below reports counts, paths and labels only, never a value.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Existing bash suites in `scripts/__tests__/` (incl. `doc-links.test.sh`, `archive-policy.test.sh`, `db-migration.integration.test.sh`); CI `test-scripts` and `security-scan` jobs; untracked `local/` tools: `local/134-value-gate.sh`, `local/134-measure.py --scope objects`, `local/136-probe.py` |
| **Config file** | none new |
| **Quick run command** | `bash scripts/__tests__/doc-links.test.sh && bash scripts/__tests__/archive-policy.test.sh` |
| **Full suite command** | every `scripts/__tests__/*.test.sh`; `bash scripts/security-scan.sh`; the `--scope objects` measurement (CLAUDE.md § "Git history: rewritten in v6.2"); clean-checkout `doc-links` |
| **Estimated runtime** | suites as usual; the all-objects measurement a few minutes |

---

## Sampling Rate

- **After every task commit:** `bash local/134-value-gate.sh` (Phase 134 D-11), plus the quick run command when docs changed
- **After every plan wave:** the sentinel tokens of that wave's `<verify>` blocks
- **Before `/gsd-verify-work`:** final all-objects measurement at 0 and clean-checkout `doc-links` green (136-05 Task 3)
- **Max feedback latency:** one CI run (136-02); local checks well under that

---

## Per-Task Verification Map

Each Automated Command cell names the sentinel token(s) the task's `<verify>` block printed; the full
commands live in the PLAN files. Every token below is recorded as printed in the matching SUMMARY.
Wave order: 1:136-01, 2:136-06, 3:136-02, 4:136-03, 5:136-04, 6:136-05.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 136-01-01 | 01 | 1 | OPS-25 | — | ten-label all-scope measurement 30 of 30 at 0 at the commit to publish; dry run screened before any push | tracer (measurement + dry run) | prints `T1-PREPUSH-OK`, `T1-DRYRUN-OK` | ✅ | ✅ green |
| 136-01-02 | 01 | 1 | OPS-25 (D-04) | — | force-push only after operator approval | checkpoint (blocking-human) | manual; operator answer `go` (2026-11-12) | n/a | ✅ green |
| 136-01-03 | 01 | 1 | OPS-25 | — | remote equals the 44 local refs, no ref at a pre-rewrite commit; record written | command | prints `T3-REFS-OK`, `T3-RECORD-OK` | ✅ | ✅ green |
| 136-06-01 | 06 | 2 | OPS-27 | — | import failure reproduced and named; PostgreSQL 16 client recipe proven red-to-green | tracer (container) | prints `T1-REPRO-OK` | ✅ | ✅ green |
| 136-06-02 | 06 | 2 | OPS-27 | — | PostgreSQL 16 client step in `test-scripts` of both workflows; IT hint fixed; hazard documented | command (yq) | prints `T2-CLIENT-FIX-OK` | ✅ | ✅ green |
| 136-06-03 | 06 | 2 | OPS-27 | — | libxslt upgraded in the frontend runtime image; `.trivyignore.yaml` unchanged | command | prints `PKGS-OK`, `T3-LIBXSLT-OK` | ✅ | ✅ green |
| 136-06-04 | 06 | 2 | OPS-27 | — | security scan PASSED, db-migration IT 56/0 on a real container, suites green; push screened at 0 | suites + measurement | prints `T4-GATES-OK`, `T4-SCREEN-OK` | ✅ | ✅ green |
| 136-06-05 | 06 | 2 | OPS-27 | — | ordinary push only after approval | checkpoint (blocking-human) | manual; operator answer `go` (2026-11-12) | n/a | ✅ green |
| 136-06-06 | 06 | 2 | OPS-27 | — | fast-forward push of main only, proven on the remote | command | prints `T6-PUSHED-OK` | ✅ | ✅ green |
| 136-02-01 | 02 | 3 | OPS-27 | — | Cloud Run CI/CD dispatch on the pushed main, all five jobs success | tracer (CI) | prints `T1-DEPLOY-OK` | ✅ | ✅ green |
| 136-02-02 | 02 | 3 | OPS-27 (D-05) | — | manager logs in and opens `/roster` on the live site | checkpoint (human-verify) | manual; operator answer `roster ok` (2026-11-12) | n/a | ✅ green |
| 136-02-03 | 02 | 3 | OPS-27 | — | deploy record holds run id label, five job conclusions and the answer; no URL | command | prints `T3-DEPLOY-RECORD-OK` | ✅ | ✅ green |
| 136-03-01 | 03 | 4 | OPS-28 | — | commit-map kept and checksummed; sampled old commits probed with controls; Support draft built | tracer (probe) | prints `T1-PROBE-OK`, `T1-DRAFT-OK` | ✅ | ✅ green |
| 136-03-02 | 03 | 4 | OPS-28 (D-01) | — | operator files the GitHub Support purge request | checkpoint (human-action) | manual; operator answer `filed` (2026-11-13) | n/a | ✅ green |
| 136-03-03 | 03 | 4 | OPS-28 | — | exposure recorded (purge pending); make-public preconditions written | command | prints `T3-EXPOSURE-OK` | ✅ | ✅ green |
| 136-04-01 | 04 | 5 | OPS-26 | — | `--scope objects` added, `--scope all` byte-identical before/after; clone search done | tracer (measurement) | prints `T1-ENGINE-OK`, `T1-CLONES-OK` | ✅ | ✅ green |
| 136-04-02 | 04 | 5 | OPS-24 (D-06) | — | deletion and prune only after approval | checkpoint (blocking-human) | manual; operator answer `go` (2026-11-13) | n/a | ✅ green |
| 136-04-03 | 04 | 5 | OPS-24, OPS-26 | — | backup and `.git/filter-repo` gone, reflog expired, pruned; every object reads 0 in all cells; recorded | command + measurement | prints `T3-CLEAN-OK`, `T3-OBJECTS-OK`, `T3-RECORD-OK` | ✅ | ✅ green |
| 136-05-01 | 05 | 6 | DOC-34 | — | CLAUDE.md section added in one hunk; value gate clean; clean-checkout doc-links and archive-policy green | tracer (suites in worktree) | prints `T1-CLAUDE-OK`, `T1-DOCLINKS-OK` | ✅ | ✅ green |
| 136-05-02 | 05 | 6 | DOC-34 | — | SEED-001 outcome recorded, scrub todo closed, citations repointed | command | prints `T2-DOCS-OK` | ✅ | ✅ green |
| 136-05-03 | 05 | 6 | DOC-34 | — | final all-objects measurement at 0; ordinary push after operator `go`; memory note written | measurement + command | prints `T3-FINAL-OK`, `T3-PUSH-OK`, `T3-MEMORY-OK` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. The untracked `local/` tools (`134-value-gate.sh`,
`134-measure.py` with its new `--scope objects`, `136-probe.py`) were created or extended inside the
task that first ran them; no separate Wave 0 plan and no framework install.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Live site serves the roster after the deploy | OPS-27 | Needs the manager's login on the live site | 136-02 Task 2: manager logs in, opens `/roster`; recorded answer `roster ok` |
| GitHub Support purge request filed | OPS-28 | Only the repo owner can file through the Support portal | 136-03 Task 2; recorded answer `filed`, purge pending |
| Go-ahead before force-push, CI-fix push, deletion and docs push | OPS-25, OPS-27, OPS-24, DOC-34 | Operator stop points before one-way actions | 136-01 T2, 136-06 T5, 136-04 T2, 136-05 T3; each recorded answer `go` |

The force-push, deploy, deletion and docs push are one-way events: their checks were one-shot and
cannot be re-run. The durable, re-runnable checks are the `--scope objects` measurement (command in
CLAUDE.md § "Git history: rewritten in v6.2") and CI's `test-scripts` job, which covers the 136-06
PostgreSQL 16 client fix through `db-migration.integration.test.sh` (green run recorded in 136-02).

---

## Gap Analysis

| Requirement | Plan(s) | Status |
|-------------|---------|--------|
| OPS-25 | 136-01 | COVERED |
| OPS-27 | 136-06, 136-02 | COVERED |
| OPS-28 | 136-03 | COVERED |
| OPS-24 | 136-04 | COVERED |
| OPS-26 | 136-04 | COVERED |
| DOC-34 | 136-05 | COVERED |

0 gaps; no tests generated.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency within one CI run
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-11-14

## Validation Audit 2026-11-14

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
