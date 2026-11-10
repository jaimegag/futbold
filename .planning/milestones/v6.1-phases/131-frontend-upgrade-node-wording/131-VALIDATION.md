---
phase: "131"
slug: "frontend-upgrade-node-wording"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-29"
---

# Phase 131 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

Reconstructed after execution (State B: no VALIDATION.md was seeded at plan time). Phase 131 is a
dependency-upgrade and docs phase. Its one application change is the `/matches/:id` overflow fix in
`MatchDetailPage.tsx`. DEP-03 is proven by the existing frontend suites running on the upgraded tree,
by a point-in-time rescan record checked against committed trivy JSON, and by a real-browser matrix.
DOC-31 is proven by the README range derivation and the doc-link gate. The only new tests are the two
`MatchDetailPage.test.tsx` overflow regression tests that shipped with the fix, both red-checked.
No other test files were generated. Per CLAUDE.md calibration rules 1 and 5, a durable "the rescan is
clean" test was deliberately not built: trivy's DB changes daily, so it would go red on healthy
builds. The scan is the instrument and `131-RESCAN.md` is its record.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (jsdom) + ESLint + `tsc -b` via `npm run build`; bash suites under `scripts/__tests__/`; trivy 0.x for the rescan |
| **Config file** | `frontend/vite.config.ts`, `frontend/eslint.config.js` |
| **Quick run command** | `cd frontend && npm run lint && npm run test` |
| **Full suite command** | `cd frontend && npm run lint && npx vitest run --no-file-parallelism && npm run build`, plus `bash scripts/__tests__/doc-links.test.sh` in a clean worktree |
| **Estimated runtime** | ~60 s quick; ~2 min full |

---

## Sampling Rate

- **After every task commit:** Run `cd frontend && npm run lint && npm run test`
- **After every plan wave:** Run the full suite command above
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** ~120 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 131-01-01 | 01 | 1 | DEP-03 | T-131-03 | Pre-upgrade gate green; :5173 serves `vite preview` against the local backend | unit + smoke | lint + vitest + build, then the :5173 `vite preview` / `id="root"` / `/api` probe (plan verify block) | ✅ | ✅ green |
| 131-01-02 | 01 | 1 | DEP-03 | T-131-01 / T-131-02 | Baseline browser matrix recorded, no UUID-shaped token in the record | record-check | `131-BROWSER-CHECK.md` Baseline row-set + UUID rejection (plan verify block) | ✅ | ✅ green |
| 131-02-01 | 02 | 2 | DEP-03 | T-131-05 | zod and react-router-dom bumped past their CVEs; gate green with no lost tests | unit + record-check | lint + vitest + build, lockfile version `jq` checks (plan verify block) | ✅ | ✅ green |
| 131-02-02 | 02 | 2 | DEP-03 | T-131-04 / T-131-05 / T-131-06 | Every other direct dep at Wanted, no new name, signatures verified, Linux optional packages kept | unit + supply-chain | gate + `npm outdated` / name-set diff against 064c70c2 + `npm audit signatures` + trivy scratch scan (plan verify block) | ✅ | ✅ green |
| 131-02-03 | 02 | 2 | DEP-03 | — | D-04 decision for an uncleared runtime HIGH/CRITICAL | manual | — (blocking-human checkpoint) | n/a | ✅ green |
| 131-03-01 | 03 | 3 | DEP-03 | T-131-07 / T-131-09 | Lockfile rescan under one DB snapshot; fixability read from JSON, not cells | record-check | `131-RESCAN.md` frontend-lockfile target vs `131-trivy-frontend-lockfile.json` (plan verify block) | ✅ | ✅ green |
| 131-03-02 | 03 | 3 | DEP-03 | — | brotli-libs decision (apk upgrade line, Phase 130 precedent) | manual | — (blocking-human checkpoint) | n/a | ✅ green |
| 131-03-03 | 03 | 3 | DEP-03 | T-131-07 / T-131-08 | Base images current; rescan image local-only; Dockerfile change cites its CVE | record-check | base-image rows + both targets' JSON/record match + RepoDigests local-only + Dockerfile diff check (plan verify block) | ✅ | ✅ green |
| 131-04-01 | 04 | 4 | DEP-03 | T-131-03 | Final tree passes the gate; built dist served on :5173 | unit + smoke | lint + vitest + build, then the :5173 probe (plan verify block) | ✅ | ✅ green |
| 131-04-02 | 04 | 4 | DEP-03 | T-131-10 | Post-upgrade matrix diffed against baseline; `/matches/:id` overflow fixed with regression tests | unit + record-check | `npx vitest run src/features/match/MatchDetailPage.test.tsx` ("390px overflow regression", "320px overflow regression", both red-checked) + `131-BROWSER-CHECK.md` Verdict/UUID check | ✅ | ✅ green |
| 131-04-03 | 04 | 4 | DOC-31 | T-131-11 | README Node line led by 24, ranges derived from the lockfile; doc links resolve | doc-check | `node local/131/node-ranges.cjs` vs README + REQUIREMENTS/ROADMAP match + clean-worktree `doc-links.test.sh` (plan verify block) | ✅ | ✅ green |
| 131-05-01 | 05 | 5 | DEP-03 | T-131-12 / T-131-13 / T-131-14 | Verified run is the pushed tree; Cloud Run only | CI + provenance | `merge-base --is-ancestor $(cat local/131/pushed_sha.txt) origin/main` + run 40697017846 / 40876143719 all-success (plan verify block) | ✅ | ✅ green |
| 131-05-02 | 05 | 5 | DEP-03 | T-131-15 / T-131-16 | Live site works, read-only check | manual | — (operator-approved; second deploy re-checked) | n/a | ✅ green |
| 131-05-03 | 05 | 5 | DOC-31 | — | Folded todo closed; doc links resolve at close | doc-check | todo moved to `completed/` + clean-worktree `doc-links.test.sh` (plan verify block) | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Re-run for this audit (2026-10-29, HEAD `5bfdd128`): `npm run lint` is clean.
`npx vitest run --no-file-parallelism` gives 53 files and 675 tests passed. `npm run build` succeeds.
CI's `test-frontend` re-runs the type-check, lint and unit suite on every deploy dispatch.

**Width note:** the 320px regression test is Phase 131 history. CLAUDE.md now sets 360px as the
narrowest verified width (390px and 360px). The phase UAT checked desktop, 390px and 360px.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Real overflow at phone widths | DEP-03 | jsdom has no layout engine. The regression tests assert class placement only | Built dist via `vite preview` at 390px and 360px. Passed in 131-UAT test 1 on 2026-10-29 |
| D-04 / D-07 dispositions of a finding fixable only in an excluded major or an upstream image | DEP-03 | Reachability and scope decisions belong to the user | Re-run on any future rescan per `131-RESCAN.md` triage rules |
| Rescan freshness | DEP-03 | trivy DB changes daily; a durable assertion would go red on healthy builds | Re-scan under one DB snapshot at the next dependency phase and diff against `131-RESCAN.md` |
| Live production surfaces | DEP-03 | Needs the deployed revision and the operator's own login | Login, /roster, /stats, /cards, /matches/:id and a token link after a deploy. Approved in 131-05 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (the four checkpoint tasks are manual by design)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 120s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-29

## Validation Audit

| Field | Value |
|-------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
