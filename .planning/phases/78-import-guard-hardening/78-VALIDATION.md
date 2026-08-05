---
phase: 78
slug: import-guard-hardening
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-08-05
---

# Phase 78 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `78-RESEARCH.md` § Validation Architecture.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Bash assertion suites (`scripts/__tests__/*.test.sh`) — no external test framework |
| **Config file** | none — each suite is a standalone executable sourcing `scripts/__tests__/_helpers.sh` |
| **Quick run command** | `bash scripts/__tests__/confirm-target.test.sh` |
| **Full suite command** | `bash scripts/__tests__/confirm-target.test.sh && bash scripts/__tests__/db-migration.integration.test.sh` |
| **Estimated runtime** | quick ~2s (DB-free); full ~90s (second suite needs Docker `postgres:16`) |

---

## Sampling Rate

- **After every task commit:** Run `bash scripts/__tests__/confirm-target.test.sh` — DB-free and
  fast, so there is no excuse to batch. Run after every change to `confirm-target.sh` or either
  importer.
- **After every plan wave:** Full `confirm-target.test.sh` pass including the new positive and
  dynamic assertions, plus a manual re-read of the `docs/DB-MIGRATION.md` diff against D-13.
- **Before `/gsd-verify-work`:** `db-migration.integration.test.sh` green under Docker with its
  assertion count **unchanged at 70** (D-14).
- **Max feedback latency:** ~2 seconds for the guard suite.

---

## Per-Task Verification Map

Task IDs are assigned by the planner; rows are keyed by requirement + behavior until then.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| TBD | TBD | 1 | OPS-13 | T-78-01 | Four degenerate shapes derive correctly or reject (D-01–D-04); no credential printed | unit (golden matrix) | `bash scripts/__tests__/confirm-target.test.sh` | ✅ cases 9 / 8,9,10 exist — flipped in place per D-11 | ⬜ pending |
| TBD | TBD | 1 | OPS-13 | T-78-02 | Raw synthetic password never appears in either function's combined output | unit (negative assertion on captured output) | `bash scripts/__tests__/confirm-target.test.sh` | ❌ W0 new case | ⬜ pending |
| TBD | TBD | 1 | OPS-13 | — | No-path-segment URL aborts with an actionable message that does not echo the URL (D-02, D-05) | unit | `bash scripts/__tests__/confirm-target.test.sh` | ❌ W0 new case | ⬜ pending |
| TBD | TBD | 2 | OPS-14 | T-78-03 | Sentinel is unset after ANY subshell-wrapped call, including F-2's comment-token + `&& true` shape | unit (dynamic regression) | `bash scripts/__tests__/confirm-target.test.sh` | ❌ W0 new case — **the load-bearing test** | ⬜ pending |
| TBD | TBD | 2 | OPS-14 | T-78-03 | Sentinel IS set after a correct bare-statement call (guard does not block legitimate imports) | unit | `bash scripts/__tests__/confirm-target.test.sh` | ❌ W0 new case | ⬜ pending |
| TBD | TBD | 2 | OPS-14 | T-78-04 | Sentinel check present AND ordered before `TRUNCATE` in both importers | structural (positive grep) | `bash scripts/__tests__/confirm-target.test.sh` | ❌ W0 new case | ⬜ pending |
| TBD | TBD | 2 | OPS-14 | T-78-04 | Existing negative regex assertions still present and passing (D-08) | structural | `assert_not_grep_re_flat` block, unchanged | ✅ exists | ⬜ pending |
| TBD | TBD | 3 | D-14 gate | — | Hardening did not leak into normal-URL handling | integration (Docker `postgres:16`) | `bash scripts/__tests__/db-migration.integration.test.sh` | ✅ exists — **must NOT be edited** | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers the framework — `confirm-target.test.sh` and `_helpers.sh` both
exist and run in CI. New **cases** are required inside the existing suite:

- [ ] Dynamic sentinel regression case — wraps the real sourced `confirm_target_db` in the exact
      F-2 shape and asserts the sentinel is unset afterward *even when the typed name is correct*
- [ ] Happy-path sentinel case — asserts the sentinel IS set after a bare-statement call
- [ ] Positive + ordering structural case — sentinel check exists and precedes `TRUNCATE` in both
      importers
- [ ] Credential-never-printed negative case for the D-04 raw-slash input
- [ ] Abort-path cases for D-02 (no path segment) and D-04 (raw slash), asserting message content
      and that the URL is not echoed

No framework install needed.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `docs/DB-MIGRATION.md` reflects current behavior plus the dated "was" note | OPS-13 (D-13) | Prose accuracy is not machine-checkable | Read the diff of §135-149; confirm it describes today's behavior and carries a dated note that the four were closed in v4.2 |
| In-file sanction block names all four flipped cases with requirement ids | OPS-13 (D-12) | Reviewability judgment | Confirm the block exists in `confirm-target.test.sh` and lists all four with `OPS-13` |
| Cloud SQL importer path beyond the proxy start | OPS-14 | Phase 77 D-05/D-07: the guard sits after `cloud-sql-proxy` starts, so it is not script-level testable without a real proxy | Covered indirectly at library level; note the limitation persists and is already documented in `docs/DB-MIGRATION.md` §160-198 |

---

## Known Risk This Strategy Must Not Repeat

This phase's own history is **three successive mitigations, each believed complete, each defeated**
(CR-01 → F-1 → F-2). A structural/static check alone has been wrong every previous time. The
dynamic sentinel regression case is therefore not optional: it is the only proof that distinguishes
*"we added a check that exists"* from *"we proved the property the check depends on is true."*

Research also surfaced a load-bearing implementation pitfall this strategy must catch: **the
sentinel assignment inside `confirm_target_db` must not be `local`** — verified to silently break
the mechanism even on the fully-correct call path. The happy-path sentinel case is what catches it.

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s for the DB-free suite
- [ ] `db-migration.integration.test.sh` assertion count still 70 and file byte-identical (D-14)
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
