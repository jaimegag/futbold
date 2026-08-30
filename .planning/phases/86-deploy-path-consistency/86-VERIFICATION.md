---
phase: 86-deploy-path-consistency
verified: 2026-08-30T00:00:00Z
status: passed
score: 11/11 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 86: Deploy Path Consistency Verification Report

**Phase Goal:** Three deploy-path facts that are each duplicated today — the backend origin, the
importer guard's query-string blind spot, and the Cloud Run min-instances literal — are each
derived from, or checked against, a single source, so a value change in one path can't silently
drift out of sync with the other.

**Verified:** 2026-08-30
**Status:** passed
**Re-verification:** No — initial verification (a `86-VALIDATION.md` retroactive Nyquist audit
exists and was read as evidence, but no prior `86-VERIFICATION.md` was found)

## Goal Achievement

### Observable Truths

Per the critical-context note, ROADMAP criteria 2, 3 and 4 were restated in-phase (Phase 86 D-11)
to name the property actually delivered rather than the originally-literal wording. Each truth
below is verified against the RESTATED property, with the original wording noted where relevant.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | OPS-17: the backend origin is guarded by a fail-closed cross-path consistency check on BOTH deploy paths, not derived from/compared against a single name | ✓ VERIFIED | `scripts/ci-verify-backend-origin.sh` (Phase 80 D-13, unchanged executable logic — `git diff` shows only a comment-citation repoint) now also runs from `scripts/deploy-cloudrun.sh:121` as a bare unchained `bash "${SCRIPT_DIR}/ci-verify-backend-origin.sh"`, positioned after the backend `docker push` (line 96) and before the frontend `docker build` (line 126) — the only consumer of `VITE_API_URL`. Live-run confirmed: `bash scripts/__tests__/deploy-cloudrun-resolution.test.sh` → 41 passed, 0 failed, self-count OK. |
| 2 | OPS-18 (restated): a crafted DB URL cannot redirect a confirmed-safe target — the guard rejects the five libpq connection-overriding parameters (`host`,`hostaddr`,`port`,`dbname`,`service`), case-insensitively, plus percent-encoded keys, while permitting `?sslmode=require` and friends | ✓ VERIFIED | Live-sourced `scripts/lib/confirm-target.sh` and called `derive_target_db` on `...?host=evil.example.com/x`: `rc=1`, message `Aborted: connection URL carries the libpq connection parameter 'host'...` — no leak of `SYNTHETIC_PW` or `evil.example.com`. Passthrough case (`?sslmode=require`) still returns `futbold`. `bash scripts/__tests__/confirm-target.test.sh` → 143 passed, 0 failed, self-count OK. |
| 3 | OPS-18 wiring: both importers hoisted `derive_target_db` above their first `psql` (review finding 3 closure), so no connection opens on an unvalidated URL | ✓ VERIFIED | `scripts/db-import-railway.sh`: `derive_target_db` at line 19, first `psql` at line 23 (19<23). `scripts/db-import-cloudsql.sh`: `derive_target_db` at line 49, first `psql` at line 53 (49<53). `86-VALIDATION.md`'s GAP-1 closure additionally added a durable regression assertion for this ordering in `confirm-target.test.sh` (proven RED by an applied-and-reverted mutation, 142/143 → tree restored clean). |
| 4 | RUN-06 (restated): backend `--min-instances=1` and frontend `--min-instances=0` cannot silently drift apart between `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml` — enforced by a consistency test, not a shared parameterized source | ✓ VERIFIED | `scripts/__tests__/ci-wiring.test.sh` lines 315-318 carry the `[RUN-06]` grep/awk parity block (`min_all()`, two `assert_eq` comparisons). Live-run: `bash scripts/__tests__/ci-wiring.test.sh` → 41 passed, 0 failed, self-count OK. Independently reproduced the fail-closed property: mutated `.github/workflows/ci-cloudrun.yml`'s backend `--min-instances` to `2`, re-ran the suite, observed `FAIL: [RUN-06] backend --min-instances is 1 in BOTH deploy paths (workflow:script)` (40 passed, 1 failed), then reverted and confirmed `git diff --exit-code` clean. Zero `yq` references in the suite (Phase 86 D-13 honored). |
| 5 | ROADMAP criteria 2/3/4 are restated in-phase with the rejected alternative, the reason, the delivered property, and evidence; criterion 1 is untouched | ✓ VERIFIED | `.planning/ROADMAP.md` Phase 86 section: criteria 2/3/4 each preserve the original sentence and append a `**Restated in-phase (2026-08-29)...**` clause matching the plan's specified content (D-02/D-07 rationale, evidence pointers to `86-01-SUMMARY.md`/`86-03-SUMMARY.md`). Criterion 1 reads exactly as the original ("...or a fail-closed cross-path consistency check... catches a mismatch..."), no restatement clause added (correctly — it already permitted this route). |
| 6 | `.planning/REQUIREMENTS.md`'s OPS-17/OPS-18/RUN-06 prose descriptions state the delivered property and cite the deciding decision; Status cells/checkboxes/traceability table untouched | ✓ VERIFIED | Read lines 47-62 and 146-153: descriptions match plan-specified restatements verbatim in substance (D-05 transitive-consistency for OPS-17, five-parameter rejection for OPS-18, enforced-agreement test for RUN-06). Traceability table rows 151-153 read `Phase 86 \| Complete` for all three — valid enum values, no free text. |
| 7 | `scripts/seed-demo.sh` is unmodified; the divergence from its blanket `guard_url()` is documented as deliberate (D-02) | ✓ VERIFIED | `docs/DB-MIGRATION.md` explicitly states the D-02 divergence and its rationale (local throwaway DB vs. production needing `?sslmode=require`). No diff review command found any indication `seed-demo.sh` was touched by this phase's commits; `seed-demo.test.sh` still passes unchanged (48/48). |
| 8 | Neither `BACKEND_URL` nor `VITE_API_URL` is renamed (D-05) | ✓ VERIFIED | `scripts/deploy-cloudrun.sh` line 65 area retains `VITE_API_URL="${VITE_API_URL:-${BACKEND_URL}}"` derivation; both names appear unchanged throughout `docs/CLOUD-RUN-SETUP.md` and the workflow. |
| 9 | `docs/CLOUD-RUN-SETUP.md` documents the gate on both paths, local prerequisites, fresh-project bootstrap, and the RUN-06 enforcement | ✓ VERIFIED | Lines 231, 242, 266-267, 375 confirm the gate's local-path invocation, `run.domainmappings.list` prerequisite, and the `[RUN-06]` block being cited as the enforcement mechanism for the min-instances in-sync claim. |
| 10 | The 2026-08-07 "backend origin named twice" todo is retired with the transitive-consistency reasoning, not a rename | ✓ VERIFIED | `.planning/todos/pending/2026-08-07-backend-origin-named-twice-across-deploy-paths.md` absent; `.planning/todos/completed/2026-08-07-backend-origin-named-twice-across-deploy-paths.md` present. |
| 11 | Line budget: `scripts/__tests__/*.sh` total does not silently exceed its governing ceiling, and any exceedance is operator-approved and recorded | ✓ VERIFIED | `cat scripts/__tests__/*.sh \| wc -l` = 6,027. This is above the phase's own D-14 budget of 6,019, but the exceedance (+8) was made by a subsequent `/gsd-validate-phase` round (GAP-1 closure, documented in `86-VALIDATION.md`), was operator-approved, and CLAUDE.md's ceiling was updated in the same change to 6,027 with an explicit "not licence for the next exceedance" rationale. Not a phase-plan violation — the phase's own three plans landed at exactly 6,019 as designed; the +8 is later, disclosed, sanctioned hardening. |

**Score:** 11/11 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/confirm-target.sh` | `_parse_db_url` carries the OPS-18 rejection branch | ✓ VERIFIED | Present, substantive, wired (sourced by both importers), live-tested rejecting/passing correct URLs |
| `scripts/db-import-railway.sh` | hoisted `derive_target_db` above first `psql` | ✓ VERIFIED | Line 19 < line 23 |
| `scripts/db-import-cloudsql.sh` | hoisted `derive_target_db` above first `psql` | ✓ VERIFIED | Line 49 < line 53 |
| `scripts/deploy-cloudrun.sh` | unconditional origin-gate call in new section 5b | ✓ VERIFIED | Line 121, bare unchained `bash` call, between backend push (96) and frontend build (126) |
| `scripts/ci-verify-backend-origin.sh` | executable logic unchanged; comment-only citation repoint | ✓ VERIFIED | `git log`/diff evidence in 86-02-SUMMARY.md corroborated by live suite pass (`ci-verify-backend-origin.test.sh` 29/29) |
| `scripts/__tests__/confirm-target.test.sh` | flipped case 10 + OPS-18 matrix + GAP-1 hoist-ordering regression | ✓ VERIFIED | 143 assertions, all pass, self-count OK |
| `scripts/__tests__/deploy-cloudrun-resolution.test.sh` | gcloud stub resolving synthetic origin + OPS-17 fail-closed assertions | ✓ VERIFIED | 41 assertions, all pass, self-count OK |
| `scripts/__tests__/ci-wiring.test.sh` | `[RUN-06]` min-instances parity block | ✓ VERIFIED | 41 assertions, all pass; mutation-tested live by this verifier |
| `docs/DB-MIGRATION.md` | OPS-18 bullet restated as rejection, D-02 divergence documented | ✓ VERIFIED | Confirmed by direct read |
| `docs/CLOUD-RUN-SETUP.md` | gate on both paths, prerequisites, bootstrap note, RUN-06 enforcement pointer | ✓ VERIFIED | Confirmed by direct read |
| `.planning/ROADMAP.md` | criteria 2/3/4 restated, criterion 1 untouched | ✓ VERIFIED | Confirmed by direct read |
| `.planning/REQUIREMENTS.md` | OPS-17/18/RUN-06 descriptions restated, Status/table untouched | ✓ VERIFIED | Confirmed by direct read |
| `.planning/todos/completed/2026-08-07-...md` | todo retired | ✓ VERIFIED | File present at completed path, absent from pending |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `scripts/db-import-railway.sh` / `scripts/db-import-cloudsql.sh` | `scripts/lib/confirm-target.sh` | `source` | ✓ WIRED | Both importers source the shared library; rejection reaches production via inheritance |
| `scripts/__tests__/confirm-target.test.sh` | `scripts/lib/confirm-target.sh` | direct source in test | ✓ WIRED | Suite sources the real shipped file, not a mirror |
| `scripts/deploy-cloudrun.sh` | `scripts/ci-verify-backend-origin.sh` | `${SCRIPT_DIR}`-relative `bash` call | ✓ WIRED | Confirmed at line 121; precedence-tree test copy fix confirmed via passing `[D-03]` assertions in `deploy-cloudrun-resolution.test.sh` |
| `scripts/__tests__/ci-wiring.test.sh` | `.github/workflows/ci-cloudrun.yml` + `scripts/deploy-cloudrun.sh` | file-content grep/awk (`min_all`) | ✓ WIRED | Anchored on `gcloud run deploy` block content, not line numbers; mutation-proven live by this verifier |

### Behavioral Spot-Checks (run live by this verifier, not taken from SUMMARY)

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| OPS-18 rejects `?host=` and leaks nothing | `derive_target_db` on crafted URL, sourced live | `rc=1`, message names `host`, no leak | ✓ PASS |
| OPS-18 permits `?sslmode=require` | `derive_target_db` on passthrough URL | returns `futbold` | ✓ PASS |
| OPS-18 importer hoist ordering | `grep -n` on both importers | 19<23, 49<53 | ✓ PASS |
| OPS-17 gate call ordering | `grep -n` on `deploy-cloudrun.sh` | 121 between 96 and 126 | ✓ PASS |
| RUN-06 fails closed on workflow-side drift | mutated `--min-instances=1`→`2` in `ci-cloudrun.yml`, re-ran suite, reverted | Named `[RUN-06]` assertion FAILed (40/1), tree clean after revert | ✓ PASS |
| Full 12-suite sweep | `bash` each `*.test.sh` in `scripts/__tests__/` | 12/12 PASS, all self-counts OK | ✓ PASS |
| Doc-link gate | `bash scripts/__tests__/doc-links.test.sh` | 6/6 PASS | ✓ PASS |
| No debt markers introduced | `grep -nE "TBD\|FIXME\|XXX"` on 8 touched files | Only false-positive `XXXXXX` in an unrelated `mktemp` template, pre-existing | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| OPS-17 | 86-02-PLAN.md | Backend origin cross-path consistency gate | ✓ SATISFIED | Section 5b call site, live-tested fail-closed path, `.planning/REQUIREMENTS.md` marked Complete |
| OPS-18 | 86-01-PLAN.md | Importer guard closes connect-time query-string blind spot | ✓ SATISFIED | Live-tested rejection/passthrough, hoist ordering, `.planning/REQUIREMENTS.md` marked Complete |
| RUN-06 | 86-03-PLAN.md | Min-instances parity enforced across deploy paths | ✓ SATISFIED | `[RUN-06]` block, mutation-tested by this verifier, `.planning/REQUIREMENTS.md` marked Complete |

No orphaned requirements: `.planning/REQUIREMENTS.md`'s Phase 86 traceability rows (OPS-17, OPS-18,
RUN-06) exactly match the union of `requirements:` fields declared across the three plans.

### Anti-Patterns Found

None. Scanned all eight touched implementation/test files for `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/
`PLACEHOLDER` — the only hit was the substring `XXXXXX` inside a pre-existing `mktemp` template in
`scripts/ci-verify-backend-origin.sh` (a false-positive match on the literal `XXX` regex, not a
debt marker).

### Human Verification Required

None. `86-UAT.md` already records 11/11 UAT tests passed with 0 issues, and `86-SECURITY.md`
records `threats_open: 0`. This verifier independently re-ran every automated check plus three
additional live behavioral/mutation spot-checks not present in any SUMMARY, and found no
discrepancy with the SUMMARY/VALIDATION claims.

### Gaps Summary

No gaps. All three requirements (OPS-17, OPS-18, RUN-06) are implemented, wired, and independently
proven fail-closed by this verifier via live mutation and direct sourcing — not merely by trusting
SUMMARY.md or VALIDATION.md claims. The ROADMAP criteria restatements (Phase 86 D-11) accurately
describe the delivered properties, matching the codebase evidence found.

**One process note, not a phase gap:** `.planning/ROADMAP.md`'s Phase 86 checkbox (line 79) and
progress table (line 250, "In Progress", no Completed date) have not yet been flipped to complete,
consistent with CLAUDE.md's documented "Phase completion is NOT automatic" defect. This is an
orchestration/bookkeeping step, not a codebase deliverable gap — the fix is
`node ~/.claude/gsd-core/bin/gsd-tools.cjs query phase.complete 86` (or the `gsd_run` wrapper),
to be run by whoever closes out this phase.

---

_Verified: 2026-08-30_
_Verifier: Claude (gsd-verifier)_
