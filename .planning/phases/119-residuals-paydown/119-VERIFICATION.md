---
phase: 119-residuals-paydown
verified: 2026-10-09T02:36:36Z
status: gaps_found
score: 13/14 must-haves verified
covered_files:
  - .planning/phases/119-residuals-paydown/119-01-PLAN.md
  - .planning/phases/119-residuals-paydown/119-01-SUMMARY.md
  - .planning/phases/119-residuals-paydown/119-02-PLAN.md
  - .planning/phases/119-residuals-paydown/119-02-SUMMARY.md
  - .planning/phases/119-residuals-paydown/119-03-PLAN.md
  - .planning/phases/119-residuals-paydown/119-03-SUMMARY.md
  - README.md
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/roster/GetLinkDialog.tsx
  - frontend/src/features/roster/PlayerAvatarLink.tsx
  - scripts/bootstrap-gcp.sh
covered_digest: "v3:sha256:4c8433a9996750df59b1982f445c818df6671110f2cb5a67c4e8f5af783ae901"
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "ROADMAP SC1 / OPS-20: a fresh scripts/bootstrap-gcp.sh run on a throwaway GCP project brings Cloud SQL up with automated backups enabled (describe shows enabled: true), and the throwaway project is deleted afterwards, with the deletion confirmed"
    status: failed
    reason: "Bootstrap, run unmodified on a project less than two minutes old, exited 1 at step 5. The failing call was `gcloud iam workload-identity-pools create`, which returned PERMISSION_DENIED on iam.workloadIdentityPools.create. No Cloud SQL instance was created, so the backupConfiguration describe was never taken. The deletion half of SC1 was met: the project is DELETE_REQUESTED. The backup half, which is the requirement's substance, was not. REQUIREMENTS.md correctly keeps OPS-20 Pending. No later milestone phase covers it, so it is not deferred."
    artifacts:
      - path: "scripts/bootstrap-gcp.sh"
        issue: "Line 92 `gcloud iam workload-identity-pools create` runs seconds after project creation and `gcloud services enable iam.googleapis.com`, with no wait or retry. On a brand-new project that fails, and a fresh project is the case the script exists for. The cause is inferred to be IAM propagation lag: the same read was denied and then allowed at 02:14:26 UTC. The propagation itself was not observed directly."
      - path: ".planning/phases/119-residuals-paydown/119-03-SUMMARY.md"
        issue: "`## Backup evidence (verbatim)` reads 'Not captured'. Task 2's automated verify (Bootstrap result: completed plus enabled: true / startTime '10:00' / retainedBackups: 7) is red."
    missing:
      - "An IAM-readiness wait or bounded retry in scripts/bootstrap-gcp.sh before the WIF pool/provider creates (step 5)."
      - "A repeat of the 119-03 throwaway run against the fixed script. The SUMMARY must quote the backupConfiguration describe showing enabled: true, startTime '10:00' and retainedBackups: 7, plus DELETE_REQUESTED, MATCH and 'leak scan: clean'."
human_verification:
  - test: "Judgment-tier prohibition (119-03): no mutating gcloud call targeted any project other than the throwaway"
    expected: "Operator confirms that the create, billing link, bootstrap and delete each named the literal throwaway id. Non-authoritative verifier reading: PASS. 0 active futbold-ops20-* projects remain, and the gcloud default is not a throwaway id (read-only checks, 2026-10-09). Only the SUMMARY records the targeting itself."
    why_human: "The per-call targeting happened in the interactive session. Its only record is the SUMMARY narrative, and local/ops20 has been deleted."
  - test: "Judgment-tier prohibition (119-02): README's new clause states nothing untrue of either the Cloud Run or the Railway workflow"
    expected: "Non-authoritative verifier reading: PASS. Both test-frontend jobs run only tsc -b, lint and npm test (lines 70-74 of each workflow). frontend/Dockerfile:14 runs npm run build. Cloud Run runs docker build on frontend/. Railway runs `railway up --service frontend`, and docs/RAILWAY-SETUP.md:66-67 names Root Directory frontend and Builder Dockerfile."
    why_human: "Prose accuracy is a judgment. The Railway half depends on dashboard configuration that only the setup doc records (review IN-05)."
  - test: "Judgment-tier prohibition (119-01): no real player name and no live-roster screenshot in any phase artifact"
    expected: "Non-authoritative verifier reading: PASS. Measurement M output holds indices and numbers only. 119-SECURITY.md reports a fixed-string grep for all 12 local player names over the phase directory with 0 matches. No image files are in the phase directory."
    why_human: "Judgment-tier by plan declaration; the name list lives only in the local database."
---

# Phase 119: Residuals Paydown Verification Report

**Phase Goal:** Four named residuals carried out of v5.6 to v5.8 are closed, each against its own evidence: a fresh GCP bootstrap proven on a throwaway project, a README verification command that matches CI, a roster avatar tap target that fits a thumb, and a Get Link dialog that cannot mint a second token.
**Verified:** 2026-10-09T02:36:36Z
**Status:** gaps_found
**Re-verification:** No (initial verification)

Three of the four residuals are closed with independent evidence: DOC-26, ROST-17 and ROST-18. The fourth, OPS-20, is not. The goal requires all four, so the phase goal is not achieved.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / OPS-20: fresh bootstrap on a throwaway project shows backups `enabled: true`; project deleted and confirmed | ✗ FAILED | 119-03-SUMMARY: bootstrap exit 1 at `workload-identity-pools create` (PERMISSION_DENIED); `gcloud sql instances list` returned `Listed 0 items.`; Backup evidence section reads "Not captured". `scripts/bootstrap-gcp.sh:92` has no wait or retry (grep for sleep/retry: none). Deletion half met (see #14). |
| 2 | SC2 / DOC-26: README frontend command matches CI or says what `vite build` adds; doc-links green in a clean worktree | ✓ VERIFIED | README.md:139 clause present. Plan verify 3 (command line, line-131 sentence, and the terms test-frontend, tsc -b, Docker image, Cloud Run and Railway) passed. README diff from base: exactly 1 hunk. Verifier ran doc-links in a fresh detached worktree: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`; worktree removed, `git worktree list` shows main only. |
| 3 | SC3 / ROST-17: 44x44 tap target at 360-390px, no layout change, still pointer-only, real browser | ✓ VERIFIED | Real-browser measurement M (Claude-in-Chrome, operator-approved checkpoint; per orchestrator, not re-runnable headlessly and not re-routed): at 360, 390 and 1280px every linked row reads ext `44pxx44px`, extPos absolute, hits 8/8, av equal to avNoExt (36x36, 36x36, 40x40), rowH equal to rowHNoExt (116, 116, 65), tab `-1/true`, nameHits true, overlaps 0. Real Tab presses never focused an avatar link. Built class string confirmed in source (`relative ... before:size-11 ...`). |
| 4 | SC4 / ROST-18: close and reopen mid-request cannot fire a second POST; regression test red-checked against the unfixed component | ✓ VERIFIED | Verifier ran `-t ROST-18`: `Tests 3 passed / 25 skipped (28)`. **Independent red-check:** in a scratch copy (outside the repo) with GetLinkDialog.tsx replaced by its 9264ed54 version, R1 and R3 failed at `Unable to find role="button" and name /^generating\.\.\.$/i` and R2 passed (`2 failed / 1 passed`). R1 asserts `generateToken` toHaveBeenCalledTimes(1). |
| 5 | SC5: `npm run lint && npm run test && npm run build` pass | ✓ VERIFIED | Verifier ran it once at HEAD 00f52a83: lint exit 0; `Test Files 47 passed (47)`, `Tests 607 passed (607)` (`--no-file-parallelism`); build `✓ built in 2.02s`, no `error TS`. |
| 6 | D-10: guard is per player; another player's Generate stays enabled, and R2 is not vacuous | ✓ VERIFIED | R2 green. **Independent M1:** with `includes(player.id)` replaced by `length > 0`, R2 failed and R1/R3 passed (`1 failed / 2 passed`). |
| 7 | D-11: Phase 111 guarantees kept (gen guard, close resets incl. `resetGenerate()`, pinned-id invalidation) | ✓ VERIFIED | Plan source check passed (0 non-comment `generateMutation.isPending`, `useMutationState(` present, `GENERATE_TOKEN_MUTATION_KEY` ≥3, gen guard, `resetGenerate();` and the pinned `queryKey` all present). C8, C13 and C14 pass in the 28/28 file run. The test-file diff from base has 0 removed lines (additive only). |
| 8 | UC E2/E4 error: a failed in-flight request after a reopen re-enables Generate | ✓ VERIFIED | R3 green; R3 red against the unfixed component. |
| 9 | UC E3: the reopened dialog shows the in-flight request's link (`token=tok-a`, Copy) and stays "Generating..." until the refetch lands | ✓ VERIFIED | R1 green. onSuccess returns the `invalidated` promise on both branches (diff lines 106 and 114). |
| 10 | UC E4 loading: "Yes, regenerate" and Cancel read the same per-player flag | ✓ VERIFIED | Its own stated criterion is a source check. All five former `isPending` reads now use `isGenerating` (diff). |
| 11 | D-13/D-14: extension lives only in PlayerAvatarLink; every Phase 112 class and attribute kept | ✓ VERIFIED | Class-keep check against 1b606d32: no MISSING. `aria-hidden="true"` and `tabIndex={-1}` are present. Scope diff (frontend, backend, .github, scripts) lists only the three plan files. PlayerTable.test.tsx (aria-hidden, tabIndex -1, deactivated no-anchor): 31/31 green. |
| 12 | No package added or upgraded | ✓ VERIFIED | `git diff --name-only 832ce3a7 -- frontend/package.json frontend/package-lock.json` is empty. |
| 13 | DOC-26 precision edge: the clause is true of both deploy paths; no workflow or Dockerfile change | ✓ VERIFIED | Verifier re-grepped: both workflows lines 70-74 run `npx tsc -b`, `npm run lint` and `npm test`. `frontend/Dockerfile:14 RUN npm run build`. `ci-railway.yml:136 railway up --service frontend --detach`. `docs/RAILWAY-SETUP.md:67 Builder: Dockerfile`. `.github` and `frontend/Dockerfile` are unchanged from base. |
| 14 | OPS-20 cleanup and safety edges (D-03, D-05, D-06, failure edge): project deleted, default restored, no real id committed, script not edited or re-run | ✓ VERIFIED | SUMMARY quotes `lifecycleState: DELETE_REQUESTED`, `gcloud default project restored: MATCH` and `leak scan: clean`. The verifier's read-only `gcloud projects list --filter=projectId:futbold-ops20-*` found 0 active, and the gcloud default is not a throwaway id. Shape grep (throwaway id, billing-account, projectNumber) over the phase directory: no match. `git diff 832ce3a7 -- scripts/bootstrap-gcp.sh` is empty. `local/ops20` is absent. |

**Score:** 13/14 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/roster/GetLinkDialog.tsx` | Per-player in-flight guard (`useMutationState`) | ✓ VERIFIED | Substantive and wired: `GENERATE_TOKEN_MUTATION_KEY` is on both useMutation and useMutationState; `isGenerating` drives all 5 button reads. |
| `frontend/src/features/roster/GetLinkDialog.test.tsx` | ROST-18 R1-R3 | ✓ VERIFIED | `describe('ROST-18: Get Link reopen mid-request')` at line 248; 3 cases; additive-only diff. |
| `frontend/src/features/roster/PlayerAvatarLink.tsx` | 44px `before:` hit area | ✓ VERIFIED | `relative` and six `before:` utilities; imported by columns.tsx and PlayerTable.tsx (unchanged call sites). |
| `README.md` | Clause naming test-frontend and what build adds | ✓ VERIFIED | Line 139. |
| `119-03-SUMMARY.md` `## Backup evidence (verbatim)` | backupConfiguration describe | ✗ MISSING CONTENT | The section exists but reads "Not captured". |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| useMutation `mutationKey` | useMutationState `filters` | `GENERATE_TOKEN_MUTATION_KEY` | WIRED | The same constant in both. The open player is not in the filter; the comparison happens at render. |
| onSuccess | `queryKeys.players.token(playerId)` | `invalidateQueries`, promise returned | WIRED | Returned on both the gen-mismatch and the normal path. |
| PlayerAvatarLink | columns.tsx / PlayerTable.tsx | unchanged imports | WIRED | Both call sites unchanged; M measured both views. |
| README clause | ci-cloudrun.yml / ci-railway.yml test-frontend, frontend/Dockerfile | restated steps | WIRED | Re-grepped; matches. |
| `local/ops20/project-id` | mutating gcloud calls | literal id | UNVERIFIABLE (post hoc) | State dir deleted by design; see the human_verification prohibition item. |
| bootstrap-gcp.sh:127 `--backup-start-time=10:00` | describe backupConfiguration | instance create | NOT EXERCISED | Bootstrap never reached line 122. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| GetLinkDialog | `isGenerating` | QueryClient MutationCache (pending mutations' `variables.playerId`) | Yes. R1/R3 red without it and green with it. | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| ROST-18 tests pass | `npm run test -- src/features/roster/GetLinkDialog.test.tsx -t ROST-18` | `3 passed / 25 skipped (28)` | ✓ PASS |
| Whole dialog file | `npm run test -- src/features/roster/GetLinkDialog.test.tsx` | `28 passed (28)` | ✓ PASS |
| D-12 red-check (scratch copy, 9264ed54 component) | `npx vitest run ... -t ROST-18` | `2 failed / 1 passed`; R1 and R3 fail at the Generating lookup | ✓ PASS (red as required) |
| M1 mutation (scratch copy) | `npx vitest run ... -t ROST-18` | `1 failed / 2 passed`; R2 fails | ✓ PASS (red as required) |
| Avatar structural tests | `npm run test -- src/features/roster/PlayerTable.test.tsx` | `31 passed (31)` | ✓ PASS |
| Frontend gate | lint, `test --no-file-parallelism`, build | lint 0; `607 passed (607)`; `built in 2.02s` | ✓ PASS |
| Doc-links in a clean worktree | `bash scripts/__tests__/doc-links.test.sh` in a detached worktree | `Results: 6 passed, 0 failed` | ✓ PASS |
| Throwaway project gone | `gcloud projects list --filter=projectId:futbold-ops20-*` (read-only) | 0 active | ✓ PASS |

The scratch copy was a `git archive` of `frontend/` under the session scratchpad, with node_modules symlinked in. It was deleted afterwards, and the repo working tree was never modified (`git status --porcelain` is empty).

### Probe Execution

Not applicable: no plan declares a `probe-*.sh`, and the phase is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| OPS-20 | 119-03 | Fresh bootstrap on a throwaway project brings Cloud SQL up with backups enabled; project deleted | ✗ BLOCKED | Bootstrap failed at the WIF pool create before the Cloud SQL create; REQUIREMENTS.md row is `Pending` (correct) |
| DOC-26 | 119-02 | README frontend command matches CI or says what `vite build` adds | ✓ SATISFIED | Truths 2 and 13 |
| ROST-17 | 119-01 | 44x44 avatar tap target at phone width, no layout change | ✓ SATISFIED | Truths 3 and 11 |
| ROST-18 | 119-01 | Close/reopen mid-request cannot fire a second token POST | ✓ SATISFIED | Truths 4 and 6-10 |

All four phase IDs are claimed by a plan. REQUIREMENTS.md maps no other ID to Phase 119, so no requirement is orphaned.

### Prohibitions

| Plan | Prohibition | Tier | Disposition |
|------|-------------|------|-------------|
| 01 | No cross-player token or link leak | test | Enforced by C8 and C14, both green. VERIFIED. |
| 01 | Avatar link not exposed to AT or Tab | test | Enforced by PlayerTable.test.tsx:628-681, 31/31 green; M recorded `tab -1/true`. VERIFIED. |
| 01 | No player name or live-roster screenshot committed | judgment | Non-authoritative PASS. **Unverified prohibition: human review recommended.** |
| 02 | Nothing untrue of either workflow | judgment | Non-authoritative PASS. **Unverified prohibition: human review recommended.** |
| 03 | No mutating call against another project | judgment | Non-authoritative PASS. **Unverified prohibition: human review recommended.** |
| 03 | No real id committed | test | No wired persistent test. The verifier re-ran the plan's shape grep (clean), and the SUMMARY's fixed-string scan reads clean. Treated as verified on the re-run evidence. |
| 03 | bootstrap-gcp.sh not edited to make the run pass | test | `git diff 832ce3a7 -- scripts/bootstrap-gcp.sh` is empty. VERIFIED. |

### Anti-Patterns Found

No `TBD`, `FIXME` or `XXX` markers appear in any phase-modified file. The open findings from this run's code review (119-REVIEW-DISPOSITION.md: 8 open) do not break any success criterion, but are recorded here:

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| GetLinkDialog.tsx | 143-146, 295-320, 397-404 | WR-01: the token-exists/Regenerate entry ignores `isGenerating`. After a reopen mid-regenerate, the old link is copyable. When the POST lands, the dialog can sit on the confirm view with "Yes, regenerate" enabled. | ⚠️ Warning | Does not break SC4: no second POST fires while one is in flight. It is the same root cause in a branch D-09 did not cover. |
| GetLinkDialog.tsx | 142, 408-412 | WR-02: a failure that settles after a reopen is silent. A failed refetch after a successful POST re-offers "Generate Link". | ⚠️ Warning | Accepted as optional by UI-SPEC Contract B and named in 119-01-SUMMARY. The refetch-failure path allows a second POST only after the first has settled. |
| GetLinkDialog.test.tsx | 242-247 | WR-03: the ROST-18 block depends on its position in the file to dodge the C16 fake-setTimeout leak | ⚠️ Warning | Named residual in 119-01-SUMMARY. |
| GetLinkDialog.tsx | 118-119 | IN-01: the comment says the state is "keyed per player", but the key is shared and per-player filtering happens in `select` | ℹ️ Info | A wrong sentence in a comment. Per CLAUDE.md calibration rule 2, a cheap prose fix is made, not carried as a residual. |
| README.md | 139 | IN-05: one long clause chain | ℹ️ Info | Prose only; the facts check out (truth 13). |

### Human Verification Required

Phase status is `gaps_found`, so these items do not set the status. They are listed so the three judgment-tier prohibitions are not silently absorbed. Full text is in the frontmatter `human_verification` list.

1. **Throwaway targeting (119-03).** Confirm that every mutating gcloud call named the literal throwaway id. The verifier's read-only reading is PASS (0 active throwaway projects; the default is restored).
2. **README truth on both deploy paths (119-02).** Confirm that the Railway half matches the live Railway service settings (Root Directory `frontend`, Builder Dockerfile).
3. **No minors' names (119-01).** Confirm that no player name appears in the phase artifacts. 119-SECURITY.md reports 0 matches for all 12 local names.

ROST-17's browser measurement is not routed here again. The operator approved it at the 119-01 Task 3 checkpoint, and the recorded numbers stand as the evidence.

### Gaps Summary

**One gap, one root cause: OPS-20 (ROADMAP SC1).**

The phase goal names four residuals, each closed against its own evidence. Three are closed:
- **ROST-18:** proven by a test the verifier independently red-checked and mutation-checked.
- **ROST-17:** proven by an operator-approved real-browser measurement.
- **DOC-26:** proven by re-grepped CI evidence and a clean-worktree doc-links run.

The fourth is not closed. `scripts/bootstrap-gcp.sh`, run as shipped on a brand-new project, failed at `gcloud iam workload-identity-pools create` (PERMISSION_DENIED) before it reached the Cloud SQL create. The backup setting OPS-20 exists to prove was therefore never observed. Phase 114's `behavior_unverified` item, backups on from the moment the instance exists, stays unverified.

The run itself was handled correctly:
- The script was not edited or re-run.
- The project is DELETE_REQUESTED, and no throwaway project remains active.
- The gcloud default is restored.
- No real id is committed.

That cleanup does not substitute for the evidence.

The run also surfaced a real defect: bootstrap is not reliable on its first run on a fresh project, which is its one use case. Closing OPS-20 needs a gap plan with two parts:
1. An IAM-readiness wait or bounded retry before step 5 of `bootstrap-gcp.sh`.
2. A repeat of the 119-03 throwaway procedure against the fixed script.

Per CLAUDE.md calibration rule 2, that is this phase's one gap-closure round.

---

_Verified: 2026-10-09T02:36:36Z_
_Verifier: Claude (gsd-verifier)_
