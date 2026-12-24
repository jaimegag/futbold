---
phase: "153"
slug: "visibility-flip-public-settings"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-24"
---

# Phase 153 — Validation Strategy

> Reconstructed after execution (State B: no VALIDATION.md, four SUMMARYs). Operations and docs phase:
> the repository's visibility and GitHub settings changed, and so did `CLAUDE.md` and planning docs.
> Nothing under `frontend/`, `backend/`, `.github/` or `docker-compose.yml` changed.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | One-shot read-backs (`gh api`, unauthenticated `curl`, `yq`) written as each plan's `<automated>` verify lines, plus the bash suites under `scripts/__tests__/` |
| **Config file** | none (`SCAN_FILES` array in `scripts/__tests__/doc-links.test.sh`) |
| **Quick run command** | `bash scripts/__tests__/doc-links.test.sh` |
| **Full suite command** | every `<automated>` line in `153-0[1-4]-PLAN.md`, run from the repo root, plus `doc-links.test.sh` in a throwaway clean worktree (`git worktree add --detach "$(mktemp -d)/check" HEAD`) |
| **Estimated runtime** | ~60 seconds (the scrub checks take most of it) |

---

## Sampling Rate

- **After every task commit:** the task's own `<automated>` verify lines
- **After every plan wave:** the same lines for every plan so far, plus doc-links in a clean worktree
- **Before `/gsd-verify-work`:** all 26 lines re-run on 2026-12-24 at `f127fad6`: 22 green, 4 red by design (see the footnote). Re-run after the review fixes, at `db08efde`: doc-links in a clean worktree gave scan set 17 files, `Results: 7 passed, 0 failed`. The narrow and `--broad` scrub over `CLAUDE.md` read 0 hits.
- **Max feedback latency:** ~60 seconds

---

## Per-Task Verification Map

Re-run on 2026-12-24 at HEAD `f127fad6` unless the Status says otherwise.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 153-01-01 | 01 | 1 | PUB-04 | — | Scrub reads 0 in all 42 SCOPE rows before the flip; GCP control is non-zero | measurement record | `D01_OK`, `PREFLIP_FACTS_OK` (153-01-PLAN Task 1) | ✅ (`local/153/`, untracked) | ✅ green at 153-01 (`d020efae`)¹; `PREFLIP_FACTS_OK` re-run green |
| 153-01-02 | 01 | 1 | PUB-04 | — | Run deletion happens only after operator approval | decision checkpoint | — (operator approval, D-02) | — | ✅ approved (see 153-01-SUMMARY) |
| 153-01-03 | 01 | 1 | PUB-04 | — | No workflow run, and so no run log, is left from before the flip | live read-back + record | run `total_count` is 0, `DELETION_RECORD_OK` | ✅ | ✅ green |
| 153-02-01 | 02 | 2 | PUB-04 | — | The flip runs only at a clean, pushed, re-measured HEAD | checklist record | `CHECKLIST_OK`, run `total_count` is 0 | ✅ | ✅ green at flip HEAD `90234628`¹; run count re-run green |
| 153-02-02 | 02 | 2 | PUB-04 | — | The operator answers yes or no on one screen | decision checkpoint | — (operator approval, D-03) | — | ✅ approved (see 153-02-SUMMARY) |
| 153-02-03 | 02 | 2 | PUB-04 | — | The repository is public, as read from outside | live read-back | `gh api` visibility, unauthenticated `curl` of the page and the REST API | ✅ | ✅ green |
| 153-03-01 | 03 | 3 | OPS-32 | — | Fork PRs from any outside contributor need approval; both workflows stay `workflow_dispatch` only | live read-back + file check | fork-PR `approval_policy`, `DISPATCH_ONLY_OK` | ✅ | ✅ green |
| 153-03-02 | 03 | 3 | OPS-33, OPS-34, OPS-35 | — | One `main` ruleset (deletion, non-fast-forward, no bypass); private vulnerability reporting on; read-only default token; issues on, discussions, Projects and wiki off | live read-back | `RULESET_OK`, `SETTINGS_OK` | ✅ | ✅ green |
| 153-03-03 | 03 | 3 | OPS-34 | — | SECURITY.md's reporting link reaches the live advisory form | live read-back + gate | `D18_ROUTE_OK`, `D18_SCRUB_OK`, `DOC_LINKS_CLEAN_OK` | ✅ | ✅ green |
| 153-04-01 | 04 | 4 | DOC-38 | — | The todo lives in `completed/` and every live citation points there | file check + gate | `TODO_MOVED_OK`, `REPOINT_OK`, `D07_AND_ARCHIVE_POLICY_OK`, `DOC_LINKS_CLEAN_OK` | ✅ | ✅ green; `REPOINT_OK` green at 153-04 close¹ |
| 153-04-02 | 04 | 4 | DOC-38 | — | No live doc still calls the purge pending; scrub 0; no file outside the phase boundary changed | doc check + gate | `LIVE_DOCS_OK`, `SCRUB_ZERO_OK`, `BOUNDARY_AND_DOC_LINKS_OK` | ✅ | ✅ green |
| 153-04-03 | 04 | 4 | OPS-33 | — | An ordinary push to `main` is accepted with the ruleset on; 150 and 151 re-verified | live read-back | `REVERIFIED_OK`, the 150 `covered_files` grep, `PUSH_AFTER_RULESET_OK` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

¹ Four lines pin a point in time and are red at a later HEAD by design. They were green when their task ran (see the SUMMARYs).
- `D01_OK` requires `MEASURED-HEAD` to equal HEAD. The measurement was taken at `d020efae`. The recorded result still reads `D01 SCOPE rows=42 nonzero=0`.
- `CHECKLIST_OK` requires `FLIP-HEAD` to equal HEAD and `origin/main`. The flip was at `90234628`.
- `REPOINT_OK` greps the Phase 150 digest `6bbc17dc…`, which `240cdd7f` replaced when it re-verified 150. Since `16a0698e` it also greps the phrase `0 of 3,600 old ids fetchable`, which the IN-01 fix reworded.
- `TODO_MOVED_OK` requires a clean tree. It was red at the first re-run only because the review file was still uncommitted, and green after `d34aca96`.

The durable regression coverage is `doc-links.test.sh` (17 files), which gates `test-scripts` and so `deploy`. It reds on a dead repo path in any live doc, including the repointed todo citations. No suite pins the GitHub settings. They live outside the repo, and only a deliberate change by the repo owner can alter them, so CLAUDE.md calibration rules 1 and 5 rule out building a guard. The read-back lines above are the record, and anyone can re-run them.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| The operator approves deleting every workflow run before the flip | PUB-04 | Decision checkpoint (D-02) | Done in 153-01 Task 2 |
| The operator approves the flip on one screen | PUB-04 | Decision checkpoint (D-03) | Done in 153-02 Task 2 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies, except the two operator decision checkpoints
- [x] Sampling continuity: no 3 consecutive tasks without an automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-12-24
