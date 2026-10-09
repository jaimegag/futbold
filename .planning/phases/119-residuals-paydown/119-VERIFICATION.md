---
phase: 119-residuals-paydown
verified: 2026-10-09T14:27:40Z
status: human_needed
score: 34/34 must-haves verified
covered_files:
  - .planning/phases/119-residuals-paydown/119-01-PLAN.md
  - .planning/phases/119-residuals-paydown/119-01-SUMMARY.md
  - .planning/phases/119-residuals-paydown/119-02-PLAN.md
  - .planning/phases/119-residuals-paydown/119-02-SUMMARY.md
  - .planning/phases/119-residuals-paydown/119-03-PLAN.md
  - .planning/phases/119-residuals-paydown/119-03-SUMMARY.md
  - .planning/phases/119-residuals-paydown/119-04-PLAN.md
  - .planning/phases/119-residuals-paydown/119-04-SUMMARY.md
  - .planning/phases/119-residuals-paydown/119-05-PLAN.md
  - .planning/phases/119-residuals-paydown/119-05-SUMMARY.md
  - .planning/phases/119-residuals-paydown/119-REVIEW-DISPOSITION.md
  - README.md
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/roster/GetLinkDialog.tsx
  - frontend/src/features/roster/PlayerAvatarLink.tsx
  - scripts/bootstrap-gcp.sh
covered_digest: "v3:sha256:5ff91d1efed3e5737c90680e748f5d4b193aadaa01dc21f356e7568c18464ed7"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 13/14
  gaps_closed:
    - "ROADMAP SC1 / OPS-20: a fresh scripts/bootstrap-gcp.sh run on a throwaway GCP project brings Cloud SQL up with automated backups enabled (describe shows enabled: true), and the throwaway project is deleted afterwards, with the deletion confirmed"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Judgment-tier prohibitions (119-03 and 119-05): no mutating gcloud call targeted any project other than that run's throwaway, and the backup describe quoted in 119-05-SUMMARY is the one shown in the session"
    expected: "Operator confirms. Non-authoritative verifier reading: PASS. Read-only `gcloud projects list` shows exactly two futbold-ops20-* projects, both DELETE_REQUESTED, created 2026-10-09 02:12 UTC (119-03) and 11:42 UTC (119-05, matching the SUMMARY's createTime). None is active, and the gcloud default is not a throwaway id."
    why_human: "The per-call targeting and the describe happened in the interactive session. Their only record is the SUMMARY, the project is deleted, and local/ops20 is gone by design."
  - test: "Judgment-tier prohibition (119-02, carried into 119-04): README's frontend paragraph states nothing untrue of either the Cloud Run or the Railway workflow"
    expected: "Non-authoritative verifier reading: PASS. Both test-frontend jobs run only `npx tsc -b`, lint and `npm test` (lines 69-74 of each workflow). frontend/Dockerfile:14 runs `npm run build`. ci-railway.yml:136 runs `railway up --service frontend`. docs/RAILWAY-SETUP.md:66-67 records Root Directory `frontend` and Builder Dockerfile, and the paragraph now says that the Railway half depends on those dashboard settings."
    why_human: "Prose accuracy is a judgment, and the Railway half rests on dashboard configuration that only the setup doc records."
  - test: "Judgment-tier prohibition (119-04): no new user-visible copy, element, layout or style in GetLinkDialog"
    expected: "Non-authoritative verifier reading: PASS. The diff from 3615cdb0 adds comments, the `regenerate` variable (`regenerate: true` / `regenerate: false` in the two mutate calls), the `isRegenerating` flag, one branch condition and one `setConfirmRegenerate(false)`. It adds no JSX text, string literal or className."
    why_human: "Judgment-tier by plan declaration (UI-SPEC Copywriting Contract and Contract B)."
  - test: "Judgment-tier prohibition (119-01): no real player name and no live-roster screenshot in any phase artifact"
    expected: "Non-authoritative verifier reading: PASS. There are no image files in the phase directory. 119-SECURITY.md reports a fixed-string grep for all 12 local player names with 0 matches. 119-04 and 119-05 added no roster data."
    why_human: "Judgment-tier by plan declaration; the name list lives only in the local database."
---

# Phase 119: Residuals Paydown Verification Report

**Phase Goal:** Four named residuals carried out of v5.6 to v5.8 are closed, each against its own evidence: a fresh GCP bootstrap proven on a throwaway project, a README verification command that matches CI, a roster avatar tap target that fits a thumb, and a Get Link dialog that cannot mint a second token.
**Verified:** 2026-10-09T14:27:40Z
**Status:** human_needed
**Re-verification:** Yes, after the gap-closure round (plans 119-04 and 119-05)

The one prior gap, OPS-20 (ROADMAP SC1), is closed. The fix to `scripts/bootstrap-gcp.sh` is in the code, and the verifier proved it independently in both directions against a stub gcloud. The second throwaway run is recorded with backups `enabled: true`. The verifier's read-only gcloud check confirms that this project exists, was created at the time the SUMMARY states, and is DELETE_REQUESTED.

The other three residuals (DOC-26, ROST-17, ROST-18) show no regression. ROST-18 and DOC-26 were strengthened by 119-04, and the verifier re-ran every red-check independently.

All 34 must-haves are verified. The status is `human_needed` only because four judgment-tier prohibitions need the operator's sign-off. Each has a non-authoritative PASS reading.

## Goal Achievement

### Observable Truths

Rows 1-5 are the ROADMAP contract. Rows 6-14 are the first-round truths, regression-checked. Rows 15-25 are 119-04's must-haves and rows 26-34 are 119-05's.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | **SC1 / OPS-20** (previously FAILED): fresh bootstrap on a throwaway project shows backups `enabled: true`; the project is deleted and the deletion confirmed | ✓ VERIFIED | 119-05-SUMMARY `## Backup evidence (verbatim)`: `enabled: true`, `retainedBackups: 7`, `startTime: 10:00`, state `RUNNABLE`. `Bootstrap result: completed`, exit 0, `Bootstrap complete.` in the log tail. Deletion proof: `lifecycleState: DELETE_REQUESTED`. **Independent read-only check:** `gcloud projects list --filter='lifecycleState:DELETE_REQUESTED AND projectId:futbold-ops20-*'` returns two projects, created `2026-10-09T02:12` (119-03) and `2026-10-09T11:42`. The second matches the SUMMARY's createTime `2026-10-09T11:42:08.354Z`. 0 active. The stub run confirms `--backup-start-time=10:00` reaches the single `sql instances create` call. `startTime` is rendered unquoted where the doc and the plan grep show `'10:00'`: same value, YAML rendering only (judged on substance, see Residuals). |
| 2 | SC2 / DOC-26: README frontend command matches CI or says what `vite build` adds; doc-links green in a clean worktree | ✓ VERIFIED | Command line unchanged (`grep -x` hit). Paragraph names test-frontend, `tsc -b`, the Docker image, Cloud Run and Railway. The verifier ran doc-links in a fresh detached worktree at HEAD f927cd14: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. The worktree was removed, and `git worktree list` shows main only. |
| 3 | SC3 / ROST-17: 44x44 tap target at 360-390px, no layout change, pointer-only, real browser | ✓ VERIFIED (regression) | `git diff 3615cdb0 HEAD` on PlayerAvatarLink.tsx, columns.tsx and PlayerTable.tsx is empty. The file was last changed by dbd663c2 (2026-10-09 01:31 UTC), before the prior verification. The operator-approved measurement M stands. PlayerTable.test.tsx is included in the 608/608 run. |
| 4 | SC4 / ROST-18: close and reopen mid-request cannot fire a second POST; regression test red-checked | ✓ VERIFIED | `-t ROST-18` verbose run: R1, R2, R3 and R4 all pass (`4 passed / 25 skipped (29)`). R1 and R4 each assert `generateToken` toHaveBeenCalledTimes(1). Red-checks below. |
| 5 | SC5: `npm run lint && npm run test && npm run build` pass | ✓ VERIFIED | Verifier ran it once at HEAD f927cd14: lint rc=0; `Test Files 47 passed (47)`, `Tests 608 passed (608)` (`--no-file-parallelism`); `✓ built in 2.12s`, no `error TS`. |
| 6 | D-10: Generate guard is per player (R2) | ✓ VERIFIED (regression) | R2 green. The guard is now `inFlightTokenRequests.some((v) => v?.playerId === player.id)`, the same semantics as the old `includes(player.id)`. |
| 7 | D-11: Phase 111 guarantees kept (gen guard, close resets incl. `resetGenerate()`, pinned-id invalidation, no read of the observer's pending flag), extended to the regenerate variable and the gate | ✓ VERIFIED | 119-04 Task 1 verify 3, re-run by the verifier: `SOURCE-CHECK-OK`. onSuccess body and close branch unchanged in the diff. C8, C13 and C14 are green in the 29/29 file run. |
| 8 | UC E2/E4 error: a failed in-flight Generate after a reopen re-enables Generate (R3) | ✓ VERIFIED | R3 green. |
| 9 | UC E3: the reopened dialog shows the in-flight request's link and holds "Generating..." until the refetch lands (R1) | ✓ VERIFIED | R1 green; R1-R3 are byte-identical to the 3615cdb0 block (row 22). |
| 10 | UC E4 loading: "Yes, regenerate" and Cancel read the per-player flag | ✓ VERIFIED | Both confirm-step buttons keep `disabled={isGenerating}` (diff). R4 asserts disabled "Regenerating..." and disabled Cancel after a reopen. |
| 11 | D-13/D-14: extension lives only in PlayerAvatarLink; Phase 112 classes and attributes kept | ✓ VERIFIED (regression) | File unchanged since the prior verification (row 3). |
| 12 | No package added or upgraded | ✓ VERIFIED | `git diff --stat 3615cdb0 -- scripts backend .github frontend README.md` lists only README.md, GetLinkDialog.tsx, GetLinkDialog.test.tsx and bootstrap-gcp.sh. No package.json or package-lock.json. |
| 13 | DOC-26 precision edge: the clause is true of both deploy paths; no workflow or Dockerfile change | ✓ VERIFIED | Re-grepped: ci-railway.yml:69-74 runs `npx tsc -b`, `npm run lint` and `npm test`. docs/RAILWAY-SETUP.md:66-67 records Root Directory and Builder. `git diff --name-only 832ce3a7 -- .github frontend/Dockerfile` is empty. |
| 14 | 119-03 cleanup edges: project deleted, default restored, no real id committed | ✓ VERIFIED (regression) | The 02:12 UTC project is DELETE_REQUESTED (row 1 listing). Its "script not edited" clause governed 119-03's own run. 119-05 edited the script deliberately per the gap list, which its `## Scope note` records. That is not a regression. |
| 15 | WR-01 (R4): a same-player reopen mid-Regenerate shows the disabled confirm step and never the old link; after the refetch, the new link, no live "Yes, regenerate", one POST | ✓ VERIFIED | R4 (test.tsx:969) green. It asserts that there is no textbox, Copy, Download QR or Regenerate after the reopen, disabled "Regenerating..." through the held refetch, `token=tok-new` at the end, no "Yes, regenerate", and exactly one call. Gate in source: `confirmRegenerate \|\| isRegenerating`. |
| 16 | D-12 for R4: red against the 3615cdb0 component | ✓ VERIFIED | **Independent** (scratch `git archive` copy, repo untouched): with GetLinkDialog.tsx from 3615cdb0, `-t ROST-18` gives `1 failed \| 3 passed`. R4 fails at test.tsx:1009, the `findByRole('button', { name: /^regenerating\.\.\.$/i })` lookup. Restored: 4 passed. |
| 17 | Concurrency edge: the regenerate gate is per player (R4 B step, M2) | ✓ VERIFIED | **Independent M2:** with `v?.playerId === player.id &&` removed from `isRegenerating`, the result is `1 failed \| 3 passed`, with R4 failing at test.tsx:997 (B step's Copy lookup). |
| 18 | WR-01 settle: the confirm step ends when the request leaves pending (success or failure); the stored flag clears when the server token changes; a same-session failure keeps "Yes, regenerate" re-enabled | ✓ VERIFIED | Success path: R4. Source: `setConfirmRegenerate(false)` in the seed effect's token branch, with no onError or onSettled. **Failure paths, verifier scratch tests (one-off, not committed):** VS1 (same-session Regenerate fails: "Yes, regenerate" and Cancel enabled, no textbox, error shown) passes. VS2 (reopened-session Regenerate fails: the confirm step ends and the still-valid `tok-old` link shows, one POST) passes. VS2 is red against 3615cdb0. |
| 19 | UC E3 populated and loading: a first Generate carries `regenerate: false`, never raises the gate, and shows its link as before | ✓ VERIFIED | `regenerate: false` on the Generate button (diff). R1-R3, C6, C8, C13, C14 and the SHARE-02 Regenerate tests are green in the 29/29 file run. Verifier scratch test VS3 (first Generate in its refetch window shows `token=tok-a`, with no confirm or "Regenerating" button) passes. |
| 20 | UC E4 loading via a reopen | ✓ VERIFIED | Covered by R4 (row 15) and row 10. |
| 21 | IN-01: the comment names the one shared key and the playerId filter; "keyed per player" is gone | ✓ VERIFIED | Source check includes `grep -q 'one shared key'` and `! grep -q 'keyed per player'`: passed. |
| 22 | WR-03 scope: no test body changed; R1-R3 and helpers byte-identical; R4 appended; removed lines come only from the old ROST-18 block | ✓ VERIFIED | Verifier re-ran 119-04 Task 1 verify 4 (`R1-R3-BYTE-IDENTICAL`, no MISSING, no R5) and Task 2 verify 4's removed-line check (`REMOVED-LINES-ONLY-FROM-OLD-ROST18`). |
| 23 | WR-03: SHARE-03's afterEach restores spies before real timers; ROST-18 is the last describe, after C16; leak proven gone | ✓ VERIFIED | `RESTORE-ORDER-OK`. ROST-18 describe at line 829, C16 at 799, and the position paragraph is absent (0 hits). `-t 'C16\|ROST-18'`: `5 passed`. **Independent red-check:** with `vi.restoreAllMocks();` deleted from SHARE-03's afterEach (scratch copy), the run gives `4 failed \| 1 passed`, all four `Test timed out in 5000ms`. Restored: 5 passed. |
| 24 | IN-05 / DOC-26 / D-07: README paragraph split, no sentence over 35 words, Railway clause qualified with a docs/RAILWAY-SETUP.md citation, still one hunk | ✓ VERIFIED | `longest sentence: 29 words`. Contains `Root Directory` and `docs/RAILWAY-SETUP.md`. `git diff -U0 832ce3a7 -- README.md` has 1 hunk. Doc-links is clean-worktree green (row 2). |
| 25 | Disposition: WR-01, WR-03, IN-01, IN-05 fixed with real commit hashes; `open: 4`; the others untouched | ✓ VERIFIED | 119-04 Task 3 verify 5's yq check, re-run: `DISPOSITION-OK`. c0ef8123, 83951b6c and c5d5e4f0 resolve as commits. |
| 26 | OPS-20 gap fix: bounded IAM-readiness wait before the WIF pool create (30 x 10s, read-only list probe, loud exit 1 with the last error, no create retried) | ✓ VERIFIED | bootstrap-gcp.sh step 5: `IAM_READY_ATTEMPTS=30`, `IAM_READY_INTERVAL_SECONDS=10`, a `for` loop over `gcloud iam workload-identity-pools list --location=global --project=...` inside an `if`. It breaks on success, prints `ERROR: IAM permissions not ready after ...` and the probe error and exits 1 on the last attempt, and sleeps otherwise. The pool create follows the loop and is not wrapped. |
| 27 | Bound edge: stub proof in both directions, non-vacuous | ✓ VERIFIED | **Independent** (verifier's own copy of the plan's stub command, run from the scratchpad): committed script gives `ok: rc=0 probes=3 \| deny: rc=1 probes=30 creates-after-gate=0`, prints `Bootstrap complete.`, and creates the pool after the last probe. The deny tail is `ERROR: IAM permissions not ready after 30 attempts (about 300 seconds).` / `ERROR: PERMISSION_DENIED (stub probe 30)`. The 3615cdb0 script gives `ok: rc=0 probes=0 \| deny: rc=0 probes=0 creates-after-gate=3`. |
| 28 | Stub-safety edge: stub first on PATH, empty CLOUDSDK_CONFIG | ✓ VERIFIED | The stub command asserts `command -v gcloud` is the stub before running. After the verifier's stub run, the real `gcloud config get-value project` does not read `stub-proj`, and `git status --porcelain` is empty. |
| 29 | Script edit scope: additions only, in step 5; `bash -n` passes; identity-scrub 0 failed | ✓ VERIFIED | `git diff 3615cdb0 -- scripts/bootstrap-gcp.sh` removes 0 lines and adds 20. Since 832ce3a7, the only changed path under scripts, backend, .github and docs is scripts/bootstrap-gcp.sh. `SYNTAX-OK`. identity-scrub: `Results: 45 passed, 0 failed`. |
| 30 | The run used the fixed script as committed; readiness line recorded | ✓ VERIFIED | `Script under test: 34c7c56a`. The 34c7c56a commit carries bootstrap-gcp.sh alone (+20). `git diff --quiet 34c7c56a -- scripts/bootstrap-gcp.sh` holds at HEAD. `IAM readiness wait: ready at attempt 3 of 30`, with the log lines quoted (attempts 1-2 waiting, 3 ready). This also confirms the 119-03 cause on a real project. |
| 31 | D-01: two operator confirmations, recorded | ✓ VERIFIED | `Operator decision (gate 1): create` and `Operator decision (gate 2): delete` are each present exactly once in 119-05-SUMMARY. The interactive-session targeting is in the human item. |
| 32 | D-04 target edge: fresh id of the run-sheet shape, not 119-03's, overrides unset, non-existent GitHub repo, `.example` domain | ✓ VERIFIED | The SUMMARY run sheet and narrative say so. The read-only listing shows two distinct throwaway projects with different create times, so the second id was not 119-03's. |
| 33 | D-05: gcloud default restored | ✓ VERIFIED | `gcloud default project restored: MATCH` is present. The verifier's read-only check shows the default is not a throwaway id. |
| 34 | D-06: no real id committed; leak scan clean | ✓ VERIFIED | `leak scan: clean` is present. The verifier's shape grep (`futbold-ops20-[0-9]{6}`, billing-account shape, `projectNumber: <digits>`, `projects/<digits>`) over the phase directory, README.md and bootstrap-gcp.sh finds no match. `local/ops20` is absent. |

**Score:** 34/34 truths verified (0 present, behavior-unverified)

119-05's conditional failure-edge truth did not fire, because the run completed. It is not counted.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/bootstrap-gcp.sh` | `IAM_READY_ATTEMPTS=30` and the bounded loop | ✓ VERIFIED | Substantive, and on the only path to the WIF create. Exercised by the stub proof and the real run. |
| `frontend/src/features/roster/GetLinkDialog.tsx` | `isRegenerating` and the gate | ✓ VERIFIED | `isRegenerating` drives the branch condition; `regenerate` is carried on both mutate calls. |
| `frontend/src/features/roster/GetLinkDialog.test.tsx` | `R4:` and the restore order | ✓ VERIFIED | R4 at line 969. Restore-first order in SHARE-03's afterEach. ROST-18 is the last describe. |
| `README.md` | `docs/RAILWAY-SETUP.md` citation | ✓ VERIFIED | Present in the frontend paragraph. |
| `119-REVIEW-DISPOSITION.md` | `\| WR-01 \| warning \| fixed \|` | ✓ VERIFIED | Present; open: 4. |
| `119-05-SUMMARY.md` `## Backup evidence (verbatim)` | backupConfiguration describe | ✓ VERIFIED | Present with `enabled: true` (previously "Not captured"). |
| `119-04-SUMMARY.md` `## R4 and WR-03 runs` | quoted runs | ✓ VERIFIED | Present. The verifier reproduced every red and green line independently. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| readiness loop | WIF pool create | loop exits only on a successful probe, else exit 1 | WIRED | Stub: probes=3 then create, and 30 probes with 0 creates on deny. Real run: ready at attempt 3, then `Created workload identity pool [github-pool].` |
| `--backup-start-time=10:00` | describe `backupConfiguration` | the single `sql instances create` | WIRED | Stub call log shows the flag on `sql instances create`. The real describe shows `enabled: true`, `startTime: 10:00`. |
| `local/ops20/project-id` | every mutating gcloud call | literal id | UNVERIFIABLE post hoc | State dir deleted by design; routed to the human item. Read-only listing corroborates. |
| "Yes, regenerate" (`regenerate: true`) | confirm-step gate | MutationCache variables via `useMutationState` | WIRED | `confirmRegenerate \|\| isRegenerating`; R4 and M2. |
| seed effect token branch | `confirmRegenerate` | `setConfirmRegenerate(false)` | WIRED | R4 end state shows no "Yes, regenerate". |
| SHARE-03 afterEach | C16 spies | `vi.restoreAllMocks()` before `vi.useRealTimers()` | WIRED | Red-check: removing it times out four ROST-18 tests. |
| useMutation `mutationKey` | useMutationState `filters` | `GENERATE_TOKEN_MUTATION_KEY` | WIRED (regression) | Unchanged filters (shared key, status pending). |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| GetLinkDialog | `isGenerating`, `isRegenerating` | MutationCache pending mutations' `variables` (`playerId`, `regenerate`) | Yes. R4 is red without the gate, and M2 is red without the per-player match. | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Whole dialog file | `npx vitest run src/features/roster/GetLinkDialog.test.tsx` | `29 passed (29)` | ✓ PASS |
| ROST-18 R1-R4 | `... -t ROST-18 --reporter=verbose` | R1, R2, R3, R4 ✓; `4 passed / 25 skipped` | ✓ PASS |
| WR-03 order | `... -t 'C16\|ROST-18'` | `5 passed / 24 skipped` | ✓ PASS |
| D-12 red (scratch, 3615cdb0 component) | `-t ROST-18` | `1 failed \| 3 passed`, R4 at :1009 | ✓ red as required |
| M2 (scratch) | `-t ROST-18` | `1 failed \| 3 passed`, R4 at :997 | ✓ red as required |
| WR-03 red (scratch, restore line removed) | `-t 'C16\|ROST-18'` | `4 failed \| 1 passed`, 4x timeout | ✓ red as required |
| Failure-path settle (scratch VS1-VS3) | `-t 'VS[123]'` | `3 passed`. Against 3615cdb0: VS2 and VS3 fail, VS1 passes (an unchanged path) | ✓ PASS |
| Frontend gate | lint; `test -- --no-file-parallelism`; build | lint 0; `608 passed (608)`; `built in 2.12s` | ✓ PASS |
| Bootstrap stub proof (fixed / 3615cdb0) | plan Task 1 verify 2, scratchpad copy | `probes=3 / probes=30 creates-after-gate=0` and `probes=0 / creates-after-gate=3` | ✓ PASS |
| identity-scrub | `bash scripts/__tests__/identity-scrub.test.sh` | `Results: 45 passed, 0 failed` | ✓ PASS |
| Doc-links in a clean worktree | detached worktree at HEAD | `Results: 6 passed, 0 failed` | ✓ PASS |
| Throwaway projects (read-only) | `gcloud projects list --filter=...` | 2 DELETE_REQUESTED (02:12, 11:42 UTC); 0 active; default not a throwaway | ✓ PASS |

Every scratch run used a `git archive` copy of `frontend/` under the session scratchpad, with node_modules symlinked in, or a scratchpad copy of the old script. The repository working tree was never modified: `git status --porcelain` was empty after each run. No mutating gcloud command was run.

### Probe Execution

Not applicable: no plan declares a `probe-*.sh`. The bootstrap stub proof is a plan verify command, run above.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| OPS-20 | 119-03, 119-05 | Fresh bootstrap on a throwaway project, backups on, project deleted | ✓ SATISFIED | Rows 1, 26-34 |
| DOC-26 | 119-02, 119-04 | README frontend command matches CI or says what `vite build` adds | ✓ SATISFIED | Rows 2, 13, 24 |
| ROST-17 | 119-01 | 44x44 avatar tap target, no layout change | ✓ SATISFIED | Rows 3, 11 |
| ROST-18 | 119-01, 119-04 | Close/reopen mid-request cannot fire a second POST | ✓ SATISFIED | Rows 4, 6-10, 15-23 |

All four phase IDs are claimed by a plan, and no other ID maps to Phase 119, so nothing is orphaned.

**Bookkeeping note:** REQUIREMENTS.md still shows ROST-17 as `[ ]` / `Gaps Found`. The bulk revert in 3615cdb0 flipped all three first-round rows. No gap plan claimed ROST-17, so nothing flipped it back. It is satisfied on the code (rows 3 and 11). `phase.complete` should flip it, since phase.cjs's allowlist accepts `Gaps Found`. Grep the row after the phase closes.

### Prohibitions

| Plan | Prohibition | Tier | Disposition |
|------|-------------|------|-------------|
| 01 | No cross-player token or link leak | test | C8, C14 and R4's B step green. VERIFIED. |
| 01 | Avatar link not exposed to AT or Tab | test | PlayerTable.test.tsx green in 608/608. VERIFIED. |
| 01 | No player name or live-roster screenshot | judgment | Non-authoritative PASS. **Unverified prohibition: human review recommended.** |
| 02 / 04 | Nothing untrue of either workflow | judgment | Non-authoritative PASS. **Unverified prohibition: human review recommended.** |
| 04 | No cross-player token leak (WR-02 supersession, pinned id) | test | C8, C14, R4 B step and M2. VERIFIED. |
| 04 | No new user-visible copy | judgment | Non-authoritative PASS. **Unverified prohibition: human review recommended.** |
| 03 / 05 | No mutating call against another project | judgment | Non-authoritative PASS. **Unverified prohibition: human review recommended.** |
| 05 | No real id committed | test | No wired persistent test. The verifier's shape grep is clean and the SUMMARY's fixed-string scan reads clean. Treated as verified on the re-run evidence, as in the prior report. |
| 05 | bootstrap-gcp.sh not edited after Task 1, only the committed script run | test | `git diff --quiet 34c7c56a -- scripts/bootstrap-gcp.sh` holds at HEAD; no later commit touches it. VERIFIED. |

### Anti-Patterns Found

No `TBD`, `FIXME` or `XXX` in GetLinkDialog.tsx, its test, bootstrap-gcp.sh or README.md.

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| GetLinkDialog.tsx | — | WR-02 (failure that settles after a reopen is silent; failed refetch re-offers Generate) | ℹ️ Info | Open by the user's scope for this round; named residual. |
| GetLinkDialog.test.tsx | — | IN-02 (R1 clicks a disabled button) | ℹ️ Info | Open by scope; named residual. |
| GetLinkDialog.tsx | — | IN-03 (hold spans the GET refetch as well as the POST) | ℹ️ Info | Open by scope; 119-04 extends it to Regenerate as a FLAGGED consequence. |
| PlayerAvatarLink.tsx | — | IN-04 (hit-area protection relies on caller spacing) | ℹ️ Info | Open by scope; named residual. |

### Named Residuals (not new must-haves; calibration rule 2: the one gap-closure round is spent)

1. **WR-02, IN-02, IN-03, IN-04** stay open in 119-REVIEW-DISPOSITION.md, by the user's scope for this round.
2. **No committed test covers the Regenerate failure paths:** a same-session failure keeping "Yes, regenerate" enabled, and a reopened-session failure ending the confirm step. The verifier's one-off scratch tests VS1 and VS2 pass against HEAD, and VS2 is red against 3615cdb0, so the behavior holds. It is just not guarded against regression. Recorded, not demanded (calibration rules 1 and 5).
3. **The Cloud SQL describe cannot be re-observed.** The project is deleted by design. The evidence is the operator-session SUMMARY, corroborated read-only by the project's create time and DELETE_REQUESTED state. It is covered by human item 1.
4. **Cheap prose fix (rule 2 exempt, so fix rather than carry):** docs/CLOUD-RUN-SETUP.md:98 shows `startTime: '10:00'` quoted, while the gcloud used in 119-05 renders `startTime: 10:00`. Same value. A one-line note that some gcloud versions print it unquoted would make the expected excerpt match. No behavior is affected.
5. **REQUIREMENTS.md ROST-17 row** is stale (`Gaps Found`); see the bookkeeping note above.

### Human Verification Required

These are the four judgment-tier prohibitions, deduplicated across plans. Each already has a non-authoritative PASS reading (full text in the frontmatter).

1. **Throwaway targeting (119-03, 119-05).** Confirm that every mutating gcloud call named the literal throwaway id, and that the quoted backup describe is the one you saw. Read-only: 2 throwaway projects, both DELETE_REQUESTED; 0 active; the default is restored.
2. **README truth on both deploy paths (119-02, 119-04).** Confirm that the Railway `frontend` service's Root Directory is `frontend` and its Builder is Dockerfile.
3. **No new user-visible copy (119-04).** The diff adds no JSX text, string literal or class.
4. **No minors' names or roster screenshots (119-01).** No images are in the phase dir, and 119-SECURITY.md reports 0 name matches.

ROST-17's browser measurement is not re-routed: it was operator-approved at the 119-01 Task 3 checkpoint, and the file is unchanged since.

### Gaps Summary

There are no gaps. OPS-20 is now closed against its own evidence:
- The bounded IAM-readiness wait is in `scripts/bootstrap-gcp.sh`. The verifier proved it in both directions with a stub, plus a non-vacuous control against the unfixed script.
- On a real fresh project it waited two attempts, then created the WIF pool.
- Bootstrap completed, and the Cloud SQL instance reads backups `enabled: true`, 10:00 UTC, 7 retained.
- The project is DELETE_REQUESTED, which the verifier confirmed with a read-only gcloud listing.

The other three residuals hold, with no regression:
- **ROST-18** is stronger than in the first round: R4 closes WR-01, and the verifier reproduced every red-check and the M2 mutation.
- **DOC-26's** paragraph is shorter, with its Railway half properly qualified.
- **ROST-17's** files are untouched.

The status is `human_needed` solely for the four judgment-tier prohibitions above.

---

_Verified: 2026-10-09T14:27:40Z_
_Verifier: Claude (gsd-verifier)_
