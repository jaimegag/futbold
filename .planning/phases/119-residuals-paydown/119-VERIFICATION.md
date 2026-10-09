---
phase: 119-residuals-paydown
verified: 2026-10-09T14:54:52Z
status: human_needed
score: 44/44 must-haves verified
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
  - docs/CLOUD-RUN-SETUP.md
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/roster/GetLinkDialog.tsx
  - frontend/src/features/roster/PlayerAvatarLink.tsx
  - scripts/bootstrap-gcp.sh
covered_digest: "v3:sha256:2b2e588bb22f051ccf5bd33ba2d7d9e8f6b65acecb3287d1462fe443c6fa31cd"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 34/34
  previous_report_commit: 05d694f1
  reason: "Covered source changed after verification, operator-approved: 04b7ce00 (WR-02, IN-02), 186300f2 (IN-04 comment), 9931b245 (disposition), 57278cd7 (CLOUD-RUN-SETUP prose)"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  superseded_scoped_truths:
    - "Row 22 (119-04 scope): R1-R3 byte-identical to 3615cdb0. Held at 05d694f1 (re-run: R1-R3-BYTE-IDENTICAL). At HEAD, R1-R3 changed by design in 04b7ce00 (IN-02 removed R1's no-op click; R2/R3 gained WR-02 assertions). Not a regression."
    - "Row 25 (119-04 scope): disposition open: 4. Superseded by row 43 (open: 0)."
human_verification:
  - test: "Judgment-tier prohibitions (119-03 and 119-05): no mutating gcloud call targeted any project other than that run's throwaway, and the backup describe quoted in 119-05-SUMMARY is the one shown in the session"
    expected: "Operator confirms. Non-authoritative verifier reading: PASS. Read-only `gcloud projects list` (re-run during this verification) shows exactly two futbold-ops20-* projects, both DELETE_REQUESTED, created 2026-10-09T02:12:42Z (119-03) and 2026-10-09T11:42:08Z (119-05, matching the SUMMARY's createTime). None is active, and the gcloud default is not a throwaway id."
    why_human: "The per-call targeting and the describe happened in the interactive session. Their only record is the SUMMARY, the project is deleted, and local/ops20 is gone by design."
  - test: "Judgment-tier prohibition (119-02, carried into 119-04): README's frontend paragraph states nothing untrue of either the Cloud Run or the Railway workflow"
    expected: "Non-authoritative verifier reading: PASS. README.md is unchanged since the prior report (git diff --quiet 05d694f1 HEAD). Both test-frontend jobs run only `npx tsc -b`, lint and `npm test`. frontend/Dockerfile runs `npm run build`. docs/RAILWAY-SETUP.md:66-67 records Root Directory `frontend` and Builder Dockerfile, and the paragraph says the Railway half depends on those dashboard settings."
    why_human: "Prose accuracy is a judgment, and the Railway half rests on dashboard configuration that only the setup doc records."
  - test: "Judgment-tier prohibition (119-04), now with a post-verification scope addition: GetLinkDialog's user-visible copy. Approve the wording of the one new string, `Couldn't check for an existing link — close and reopen to try again`, rendered in a new <p className=\"text-sm text-destructive\">"
    expected: "Operator approves the wording (or supplies a replacement). Facts: 119-04's own diff added no copy (prior reading PASS, still true of 119-04). The operator-approved WR-02 commit 04b7ce00 adds exactly one new user-visible string and one new <p> element, using the existing destructive-error class and the same shape as the existing `Couldn't copy — select the link and copy it manually`. This deviates from UI-SPEC's Copywriting Contract row `Error state: no new error copy` and Contract B's `no new element`. It shows wherever the token check has failed and no link is held: after a POST that succeeded but whose refetch failed (R5), and also on a first open whose token GET fails, where Generate used to appear (verifier scratch VS5). The existing generic error paragraph now also shows a failure that settles after a reopen (R3); UI-SPEC Contract B left that to executor discretion, so it is not new copy."
    why_human: "Judgment-tier by plan declaration (UI-SPEC Copywriting Contract and Contract B). The wording is new and only the operator can approve it."
  - test: "Judgment-tier prohibition (119-01): no real player name and no live-roster screenshot in any phase artifact"
    expected: "Non-authoritative verifier reading: PASS. There are no image files in the phase directory. 119-SECURITY.md reports a fixed-string grep for all 12 local player names with 0 matches. The post-verification commits add no roster data (test fixtures use `Other Player` and the existing PLAYER fixture)."
    why_human: "Judgment-tier by plan declaration; the name list lives only in the local database."
---

# Phase 119: Residuals Paydown Verification Report

**Phase Goal:** Four named residuals carried out of v5.6 to v5.8 are closed, each against its own evidence: a fresh GCP bootstrap proven on a throwaway project, a README verification command that matches CI, a roster avatar tap target that fits a thumb, and a Get Link dialog that cannot mint a second token.
**Verified:** 2026-10-09T14:54:52Z
**Status:** human_needed
**Re-verification:** Yes. The prior report (05d694f1, human_needed, 34/34) went stale when covered source changed after it, with operator approval.

## What changed since the prior report

| Commit | Files | What it does |
|--------|-------|--------------|
| 57278cd7 | docs/CLOUD-RUN-SETUP.md | Closes prior residual 4: `startTime: 10:00` unquoted, plus a note that some gcloud versions quote it |
| 1eefcc3c | 119-UAT.md | Persists the four human items. No source change: `git diff --quiet 05d694f1 1eefcc3c -- frontend` holds, so "1eefcc3c's component" below is exactly the component the prior report verified |
| 04b7ce00 | GetLinkDialog.tsx, GetLinkDialog.test.tsx | WR-02 and IN-02 (detail in rows 35-41) |
| 186300f2 | PlayerAvatarLink.tsx | IN-04: comment only |
| 9931b245 | 119-REVIEW-DISPOSITION.md | WR-02, IN-02 and IN-04 fixed; IN-03 skipped; open: 0 |

`git diff --name-only 05d694f1 HEAD` lists only these six files. scripts/, backend/, .github/, README.md and package files are untouched.

## Goal Achievement

### Observable Truths

Rows 1-34 are the prior truths, regression-checked against HEAD 9931b245. Rows 35-44 are new: the WR-02 fix and the other post-verification changes.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | **SC1 / OPS-20**: fresh bootstrap on a throwaway project shows backups `enabled: true`; the project is deleted and the deletion confirmed | ✓ VERIFIED (regression) | `git diff --quiet 34c7c56a HEAD -- scripts/bootstrap-gcp.sh` holds. The 119-05-SUMMARY evidence is unchanged. Read-only listing re-run: two projects, both DELETE_REQUESTED, created `2026-10-09T11:42:08.354Z` and `2026-10-09T02:12:42.889Z`; 0 active; the default is not a throwaway. |
| 2 | SC2 / DOC-26: README frontend command matches CI or says what `vite build` adds; doc-links green in a clean worktree | ✓ VERIFIED (regression) | README unchanged since 05d694f1. Doc-links in a fresh detached worktree at HEAD 9931b245: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. The worktree was removed, and `git worktree list` shows main only. |
| 3 | SC3 / ROST-17: 44x44 tap target at 360-390px, no layout change, pointer-only, real browser | ✓ VERIFIED (regression) | The 186300f2 diff touches only `//` comment lines. The className string and JSX are byte-identical, so the operator-approved browser measurement still applies. PlayerTable.test.tsx passes in 609/609. |
| 4 | SC4 / ROST-18: close and reopen mid-request cannot fire a second POST; regression test red-checked | ✓ VERIFIED | `-t ROST-18 --reporter=verbose`: R1-R5 all pass (`5 passed / 25 skipped (30)`). R1, R4 and R5 each assert `generateToken` toHaveBeenCalledTimes(1). R5 adds the case where a second POST was still possible: a POST succeeds and its refetch fails (row 36). |
| 5 | SC5: `npm run lint && npm run test && npm run build` pass | ✓ VERIFIED | Run once at HEAD: lint rc=0; `Test Files 47 passed (47)`, `Tests 609 passed (609)` (`--no-file-parallelism`); `✓ built in 2.14s`, no `error TS`. |
| 6 | D-10: Generate guard is per player (R2) | ✓ VERIFIED (regression) | R2 green; guard is unchanged (`v?.playerId === player.id`). |
| 7 | D-11: Phase 111 guarantees kept (gen guard, close resets incl. `resetGenerate()`, pinned-id invalidation, no read of the observer's pending flag), extended to the regenerate variable and the gate | ✓ VERIFIED | Every sub-check of 119-04's Task 1 verify 3 passes except two literals: `regenerate: true` and `regenerate: false` no longer appear, because 04b7ce00 routed both buttons through `startGenerate(true/false)`, which passes `{ playerId, gen: dialogGenRef.current, regenerate }`. Same values, different spelling (see Anti-Patterns, Info). R4, M2 and VS3 confirm the behavior. onSuccess and the close branch keep `gen !== dialogGenRef.current`, `resetGenerate()` and the pinned `queryKeys.players.token(playerId)`. `generateMutation.isPending` count 0. |
| 8 | UC E2/E4 error: a failed in-flight Generate after a reopen re-enables Generate (R3) | ✓ VERIFIED | R3 green; it now also asserts the error text (row 35). |
| 9 | UC E3: the reopened dialog shows the in-flight request's link and holds "Generating..." until the refetch lands (R1) | ✓ VERIFIED | R1 green. IN-02 removed only the click on the disabled button; the `disabled` assertion before it remains. |
| 10 | UC E4 loading: "Yes, regenerate" and Cancel read the per-player flag | ✓ VERIFIED (regression) | Both keep `disabled={isGenerating}`. R4 green. |
| 11 | D-13/D-14: extension lives only in PlayerAvatarLink; Phase 112 classes and attributes kept | ✓ VERIFIED (regression) | Comment-only change (row 3). |
| 12 | No package added or upgraded | ✓ VERIFIED | No package.json or lockfile in `git diff --name-only 05d694f1 HEAD`. |
| 13 | DOC-26 precision edge: the clause is true of both deploy paths; no workflow or Dockerfile change | ✓ VERIFIED (regression) | No .github or Dockerfile change since 05d694f1. |
| 14 | 119-03 cleanup edges: project deleted, default restored, no real id committed | ✓ VERIFIED (regression) | Row 1 listing. |
| 15 | WR-01 (R4): same-player reopen mid-Regenerate shows the disabled confirm step, never the old link; then the new link, no live "Yes, regenerate", one POST | ✓ VERIFIED | R4 green. |
| 16 | D-12 for R4: red against the 3615cdb0 component | ✓ VERIFIED | Independent scratch run, with the 3615cdb0 component and the HEAD test file: R4 fails at test.tsx:1013:39, the `findByRole(/^regenerating\.\.\.$/)` lookup (same assertion as before; the line moved by +4). R2, R3 and R5 also fail there, as expected of a pre-fix component. |
| 17 | Concurrency edge: the regenerate gate is per player (M2) | ✓ VERIFIED | Independent M2 (`v?.playerId === player.id &&` removed from `isRegenerating`): `1 failed \| 4 passed`, with R4 failing at test.tsx:1001 (B step's Copy lookup). |
| 18 | WR-01 settle: the confirm step ends when the request leaves pending; the stored flag clears on a server token change; a same-session failure keeps "Yes, regenerate" re-enabled | ✓ VERIFIED | Success path: R4. Failure paths, verifier scratch tests (not committed), re-written and re-run at HEAD: **VS1** (same-session Regenerate fails: "Yes, regenerate" and Cancel enabled, no textbox, error text shown) passes. **VS2** (reopened-session Regenerate fails: confirm step ends, still-valid `tok-old` link shows, error text shown, one POST) passes. Against the 1eefcc3c component VS2 fails only at the error-text line (:1125). The settle behavior was already correct there and the message was silent, which is WR-02. |
| 19 | UC E3 populated and loading: a first Generate carries `regenerate: false`, never raises the gate, and shows its link | ✓ VERIFIED | `startGenerate(false)` on the Generate button. Scratch VS3 (first Generate in its refetch window shows `token=tok-a`, with no confirm step and no "Regenerating") passes at HEAD. |
| 20 | UC E4 loading via a reopen | ✓ VERIFIED | R4 and row 10. |
| 21 | IN-01: the comment names the one shared key and the playerId filter | ✓ VERIFIED (regression) | `one shared key` 1 hit; `keyed per player` 0 hits. |
| 22 | WR-03 scope (119-04): no test body changed; R1-R3 byte-identical; R4 appended | ✓ VERIFIED (scoped to 119-04; superseded at HEAD) | Re-run against the 05d694f1 file: `R1-R3-BYTE-IDENTICAL`. At HEAD R1-R3 differ by design: 04b7ce00 deliberately edited them (IN-02 and WR-02 assertions) and appended R5. That is operator-approved new scope. 119-04's own change is unaffected, so this is not a regression. |
| 23 | WR-03: SHARE-03's afterEach restores spies before real timers; ROST-18 is the last describe, after C16; leak proven gone | ✓ VERIFIED | `RESTORE-ORDER-OK`. Independent red-check (scratch, `vi.restoreAllMocks();` deleted from SHARE-03's afterEach): `5 failed \| 1 passed`, five `Test timed out in 5000ms` (now R1-R5). Restored: `6 passed`. |
| 24 | IN-05 / DOC-26 / D-07: README paragraph split, no sentence over 35 words, Railway clause qualified | ✓ VERIFIED (regression) | README unchanged since the prior report. |
| 25 | Disposition (119-04 scope): WR-01, WR-03, IN-01, IN-05 fixed with real hashes | ✓ VERIFIED | c0ef8123, 83951b6c and c5d5e4f0 resolve as commits. The `open: 4` clause is superseded by row 43. |
| 26 | OPS-20 gap fix: bounded IAM-readiness wait before the WIF pool create | ✓ VERIFIED (regression) | Script unchanged since 34c7c56a. |
| 27 | Bound edge: stub proof in both directions, non-vacuous | ✓ VERIFIED (regression) | Script unchanged since the prior independent stub proof. |
| 28 | Stub-safety edge | ✓ VERIFIED (regression) | As row 27. |
| 29 | Script edit scope; `bash -n`; identity-scrub 0 failed | ✓ VERIFIED | identity-scrub re-run in a clean worktree at HEAD: `Results: 45 passed, 0 failed`. |
| 30 | The run used the fixed script as committed | ✓ VERIFIED (regression) | `git diff --quiet 34c7c56a HEAD -- scripts/bootstrap-gcp.sh`. |
| 31 | D-01: two operator confirmations, recorded | ✓ VERIFIED (regression) | 119-05-SUMMARY unchanged. |
| 32 | D-04 target edge | ✓ VERIFIED (regression) | Two distinct create times (row 1). |
| 33 | D-05: gcloud default restored | ✓ VERIFIED | Read-only re-check: the default does not match `^futbold-ops20-`. |
| 34 | D-06: no real id committed; leak scan clean | ✓ VERIFIED | The post-verification commits add no project, billing or project-number shapes. This report gives create times and states only, never ids. |
| 35 | **WR-02 path 1:** a Generate/Regenerate failure that settles after a same-player reopen is shown in the reopened session | ✓ VERIFIED | Mutation-level `onError` (it still runs after `resetGenerate()` detaches the observer) sets `generateError` when `activePlayerIdRef.current === playerId`. R3 asserts `getByText(/boom/i)`. **Red-check** (1eefcc3c component, HEAD tests): R3 fails with `Unable to find an element with the text: /boom/i`. The Regenerate variant is VS2 (row 18). |
| 36 | **WR-02 path 2:** a POST that succeeds after a reopen but whose refetch fails shows an error and no enabled Generate, fires no second POST, and a later reopen re-checks and shows the link | ✓ VERIFIED | `tokenCheckFailed = isError && !isFetching` replaces the Generate branch with the error paragraph; `checkingToken` shows "Checking..." during a re-check. R5 asserts the message, no "Generate Link", no "No link exists yet", 1 POST, then `token=tok-a` after a reopen with still 1 POST. **Red-checks:** the 1eefcc3c component fails R5 at `/couldn't check for an existing link/`; M-b (`tokenCheckFailed = false`) fails R5 at the same lookup. **Hazard non-vacuity (scratch VS4):** after the failed refetch, an enabled "Generate Link" *is* offered by the 1eefcc3c component and by M-b (fails at :1162), and not at HEAD (passes). So the second-token path was real and is now closed. **Production config (scratch VS6/VS7):** with `staleTime: 60_000` as in src/lib/queryClient.ts, the reopen still re-checks, after a failed refetch post-POST and after a failed first GET. Both pass. |
| 37 | **WR-02 isolation:** player A's failure never shows in player B's dialog | ✓ VERIFIED | R2 rejects A's POST while B's dialog is open and asserts `queryByText(/boom-a/i)` is null. **M-a** (player check removed from onError): R2 fails, `expected <p class="text-sm text-destructive"></p> to be null`. |
| 38 | **WR-02 diagnostics:** every Generate/Regenerate failure is logged, even with no session open for its player | ✓ VERIFIED | `console.error('Generate link failed:', err)` runs before the session check. R2 waits on `console.error` being called. The 1eefcc3c component fails R2 on exactly that (`expected "error" to be called at least once`). |
| 39 | **WR-02 hygiene:** the error clears on close and when a new request starts | ✓ VERIFIED | Close: `setGenerateError(null)` in the close branch. **M-c** (removed) fails C13. Retry: `startGenerate` clears it first. **M-d** (removed) passes the whole committed file (30/30), so no committed test guards it. Scratch **VS8** (a failed Generate shows its message; a retry hides it while pending and after the link shows) passes at HEAD and fails under M-d at :1105. Recorded as residual 2. |
| 40 | Same-session error display preserved after replacing `generateMutation.error` with `generateError` | ✓ VERIFIED | VS1 and VS8 show a same-session failure's message. C13 and the SHARE-02 tests pass in 30/30. |
| 41 | **IN-02:** R1 no longer clicks a disabled button | ✓ VERIFIED | The 04b7ce00 test diff removes only `fireEvent.click(generating);`; the `disabled` assertion stays. |
| 42 | **IN-04:** the clearance requirement is stated, comment only, and accurate | ✓ VERIFIED | Comment-only diff (row 3). Accurate: `before:size-11` (44px) centred on `size-9` (36px, sm) overhangs by 4px, or on `size-10` (40px, md) by 2px, so "up to 4px" holds. PlayerTable's `gap-2.5` is 10px. |
| 43 | **Disposition:** WR-02, IN-02 and IN-04 fixed with resolvable hashes; IN-03 skipped with a reason; `open: 0` | ✓ VERIFIED | yq: fixed = `IN-01,IN-02,IN-04,IN-05,WR-01,WR-02,WR-03`; `.open` = `0`. 04b7ce00 and 186300f2 resolve as commits. IN-03's Source cell: "review: no fix required; the hold is acceptable for D-09", which matches 119-REVIEW. |
| 44 | Prior residual 4 (cheap prose fix): docs/CLOUD-RUN-SETUP.md's expected excerpt matches what gcloud printed in 119-05 | ✓ VERIFIED | Line 98 reads `startTime: 10:00`, with the note `Some gcloud versions print the time quoted ('10:00'); it is the same value.` Doc-links clean-worktree green (row 2). |

**Score:** 44/44 truths verified (0 present, behavior-unverified)

Rows 22 and 25 are counted as verified within 119-04's scope. Their HEAD-time supersession is recorded in `re_verification.superseded_scoped_truths`.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/roster/GetLinkDialog.tsx` | `isRegenerating` and the gate; WR-02 `onError`, `activePlayerIdRef`, `tokenCheckFailed` | ✓ VERIFIED | All wired into render; each proven by a mutation or red-check (rows 16-17, 35-39). |
| `frontend/src/features/roster/GetLinkDialog.test.tsx` | R1-R5, restore order, ROST-18 last | ✓ VERIFIED | R5 at line 1045; ROST-18 is the last describe. |
| `frontend/src/features/roster/PlayerAvatarLink.tsx` | 44px `::before` box; IN-04 comment | ✓ VERIFIED | Comment-only change. |
| `scripts/bootstrap-gcp.sh` | readiness loop | ✓ VERIFIED | Unchanged since 34c7c56a. |
| `README.md` | `docs/RAILWAY-SETUP.md` citation | ✓ VERIFIED | Unchanged. |
| `docs/CLOUD-RUN-SETUP.md` | unquoted `startTime` + note | ✓ VERIFIED | Row 44. |
| `119-REVIEW-DISPOSITION.md` | open: 0 | ✓ VERIFIED | Row 43. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| mutation `onError` | `generateError` paragraph | `activePlayerIdRef.current === playerId` | WIRED | R3 (shown), R2 + M-a (isolated). |
| `activePlayerIdRef` | open/player props | effect on `[open, player?.id]` | WIRED | R3 reopen shows; R2 other player does not. |
| `existingTokenQuery` error state | Generate branch | `tokenCheckFailed` replaces it | WIRED | R5 + M-b; VS4 hazard. |
| reopen | token re-check | `enabled: open`, query left invalidated after a failed refetch | WIRED | R5 (staleTime 0), VS6/VS7 (staleTime 60s). |
| "Yes, regenerate" (`startGenerate(true)`) | confirm-step gate | MutationCache `variables.regenerate` via `useMutationState` | WIRED | R4, M2. |
| SHARE-03 afterEach | C16 spies | restore before real timers | WIRED | Red-check: 5x timeout. |
| readiness loop | WIF pool create | loop exits only on a successful probe | WIRED (regression) | Script unchanged. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| GetLinkDialog | `isGenerating`, `isRegenerating` | MutationCache pending mutations' `variables` | Yes (R4, M2) | ✓ FLOWING |
| GetLinkDialog | `generateError` | the mutation's own `onError` (err.message) | Yes (R3, M-a) | ✓ FLOWING |
| GetLinkDialog | `tokenCheckFailed` / `checkingToken` | `existingTokenQuery.isError` / `isFetching` from `playerViewApi.getExistingToken` (404 → `null`, a success, not an error) | Yes (R5, M-b) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| ROST-18 R1-R5 | `vitest run GetLinkDialog.test.tsx -t ROST-18 --reporter=verbose` | R1-R5 ✓; `5 passed / 25 skipped (30)` | ✓ PASS |
| Whole dialog file | `vitest run GetLinkDialog.test.tsx` | `30 passed (30)` | ✓ PASS |
| Red: 1eefcc3c component | `-t ROST-18` (scratch) | `3 failed \| 2 passed`: R2 (console.error), R3 (/boom/), R5 (/couldn't check/) | ✓ red as required |
| M-a (onError ignores player) | `-t ROST-18` | `1 failed \| 4 passed`, R2 | ✓ red as required |
| M-b (`tokenCheckFailed = false`) | `-t ROST-18` | `1 failed \| 4 passed`, R5 | ✓ red as required |
| M-c (close no longer clears error) | whole file | `1 failed \| 29 passed`, C13 | ✓ red as required |
| M-d (retry no longer clears error) | whole file / VS8 | `30 passed` / VS8 fails :1105 | ⚠ unguarded by committed tests (residual 2) |
| Red: 3615cdb0 component | `-t ROST-18` | `4 failed \| 1 passed`, R4 at :1013 | ✓ red as required |
| M2 | `-t ROST-18` | `1 failed \| 4 passed`, R4 at :1001 | ✓ red as required |
| WR-03 red (restore line removed) | `-t 'C16\|ROST-18'` | `5 failed \| 1 passed`, 5x timeout; restored `6 passed` | ✓ red as required |
| Scratch VS1-VS5 at HEAD | `-t VS` | `5 passed` | ✓ PASS |
| Scratch VS4 hazard at 1eefcc3c / M-b | `-t VS4` | fails :1162 (enabled Generate offered) | ✓ hazard real pre-fix |
| Scratch VS6/VS7 (staleTime 60s) | `-t 'VS[67]'` | `2 passed` | ✓ PASS |
| Frontend gate | lint; `test -- --no-file-parallelism`; build | lint 0; `609 passed (609)`; `built in 2.14s` | ✓ PASS |
| Doc-links (clean worktree, HEAD) | `bash scripts/__tests__/doc-links.test.sh` | `6 passed, 0 failed` | ✓ PASS |
| identity-scrub (clean worktree) | `bash scripts/__tests__/identity-scrub.test.sh` | `45 passed, 0 failed` | ✓ PASS |
| Throwaway projects (read-only) | `gcloud projects list --filter=...` | 2 DELETE_REQUESTED; 0 active; default not a throwaway | ✓ PASS |

Every mutation and red-check ran in a `git archive HEAD frontend` copy under the session scratchpad, with node_modules symlinked in. The scratch copy has been deleted. `git status --porcelain` on the repository was empty before and after. No mutating gcloud command was run.

### Probe Execution

Not applicable: no plan declares a `probe-*.sh`.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| OPS-20 | 119-03, 119-05 | Fresh bootstrap on a throwaway project, backups on, project deleted | ✓ SATISFIED | Rows 1, 26-34 |
| DOC-26 | 119-02, 119-04 | README frontend command matches CI or says what `vite build` adds | ✓ SATISFIED | Rows 2, 13, 24 |
| ROST-17 | 119-01 | 44x44 avatar tap target, no layout change | ✓ SATISFIED | Rows 3, 11, 42 |
| ROST-18 | 119-01, 119-04 (+ 04b7ce00) | Close/reopen mid-request cannot fire a second POST | ✓ SATISFIED | Rows 4, 6-10, 15-23, 35-41. WR-02 closed the last known second-POST path (row 36). |

All four IDs are claimed by a plan, and no other ID maps to Phase 119, so nothing is orphaned.

**Bookkeeping note (carried):** REQUIREMENTS.md still shows ROST-17 as `[ ]` / `Gaps Found`. It is satisfied in the code. `phase.complete` should flip it, since phase.cjs accepts `Gaps Found`. Grep the row after the phase closes.

### Prohibitions

| Plan | Prohibition | Tier | Disposition |
|------|-------------|------|-------------|
| 01 | No cross-player token or link leak | test | C8, C14, R4 B step, and now R2's error isolation (M-a). VERIFIED. |
| 01 | Avatar link not exposed to AT or Tab | test | PlayerTable.test.tsx green in 609/609. VERIFIED. |
| 01 | No player name or live-roster screenshot | judgment | Non-authoritative PASS. **Unverified prohibition: human review recommended.** |
| 02 / 04 | Nothing untrue of either workflow | judgment | Non-authoritative PASS. **Unverified prohibition: human review recommended.** |
| 04 | No cross-player token leak | test | As plan 01's row. VERIFIED. |
| 04 | No new user-visible copy | judgment | **Still true of 119-04's own diff. The post-verification, operator-approved WR-02 commit adds one new string and one new `<p>`** (human item 3). The wording needs the operator's approval. **Unverified prohibition: human review required.** |
| 03 / 05 | No mutating call against another project | judgment | Non-authoritative PASS. **Unverified prohibition: human review recommended.** |
| 05 | No real id committed | test | Shape check clean; no new ids in post-verification commits. Treated as verified on re-run evidence, as before. |
| 05 | bootstrap-gcp.sh not edited after Task 1 | test | `git diff --quiet 34c7c56a HEAD -- scripts/bootstrap-gcp.sh`. VERIFIED. |

### Anti-Patterns Found

No `TBD`, `FIXME`, `XXX`, `TODO` or `HACK` in GetLinkDialog.tsx, its test, PlayerAvatarLink.tsx or docs/CLOUD-RUN-SETUP.md.

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| GetLinkDialog.tsx | 156-158, 320-324 | New user-visible string and `<p>` element against UI-SPEC "no new error copy / no new element" | ℹ️ Info | Operator-approved scope addition; wording goes to human item 3. |
| GetLinkDialog.tsx | 156-158 | `tokenCheckFailed` also fires on a first open whose token GET fails (was: Generate offered) | ℹ️ Info | A wider change than the reopen case. It errs in the safe direction (no blind second token), and the copy's "close and reopen" advice works there (VS7). Covered by human item 3. |
| 119-04-PLAN.md | Task 1 verify 3 | Source grep for `regenerate: true` / `regenerate: false` literals now fails after the `startGenerate` refactor | ℹ️ Info | A stale text check, not a behavior regression: R4, M2 and VS3 prove the values. It needs no fix; record it so nobody re-runs it and reads it as red. |
| 119-UAT.md | item 3 `expected:` | Still says the dialog's text is unchanged from before 119-04 | ℹ️ Info | Cheap prose fix (calibration rule 2 exempt): align it with human item 3 here before the UAT runs. |

### Named Residuals (calibration rule 2: the one gap-closure round is spent)

1. **No committed test covers a failed Regenerate. Still open, but narrowed.** R3 and R5 both start from a first Generate (`regenerate: false`). They cover the shared `onError` and token-check paths, but not the Regenerate-specific settle on failure: a same-session failure keeping "Yes, regenerate" enabled, and a reopened-session failure ending the confirm step on the still-valid old link. Verifier scratch VS1/VS2 pass at HEAD, and VS2 now also proves the error text shows. Recorded, not demanded (rules 1 and 5).
2. **New and minor: no committed test guards "a retry clears the previous error".** M-d survives the committed file (30/30). Scratch VS8 proves the behavior at HEAD and is red under M-d. Recorded, not demanded.
3. **The Cloud SQL describe cannot be re-observed** (carried). The project is deleted by design. Covered by human item 1.
4. **REQUIREMENTS.md ROST-17 row is stale** (carried; see the bookkeeping note).

**Closed since the prior report:** the open review findings (WR-02, IN-02 and IN-04 fixed; IN-03 skipped with reason; `open: 0`), and the docs/CLOUD-RUN-SETUP.md `startTime` prose residual (row 44).

### Human Verification Required

These are the four judgment-tier prohibitions, deduplicated across plans (full text in the frontmatter).

1. **Throwaway targeting (119-03, 119-05).** Confirm that every mutating gcloud call named the literal throwaway id, and that the quoted backup describe is the one you saw. Read-only, re-run today: 2 throwaway projects, both DELETE_REQUESTED; 0 active; the default is restored.
2. **README truth on both deploy paths (119-02, 119-04).** Confirm that the Railway `frontend` service's Root Directory is `frontend` and its Builder is Dockerfile. README is unchanged since the prior report.
3. **Get Link copy (119-04 + post-verification WR-02).** Approve the wording `Couldn't check for an existing link — close and reopen to try again`. It is the one new user-visible string, in a new `text-sm text-destructive` paragraph. It shows when the token check has failed and no link is held: after a successful POST whose refetch failed, and also on a first open whose token GET fails, where Generate used to appear. 119-04's own diff still adds no copy.
4. **No minors' names or roster screenshots (119-01).** No images are in the phase dir; 119-SECURITY.md reports 0 name matches; the post-verification commits add no roster data.

ROST-17's browser measurement is not re-routed: it was operator-approved, and the component's markup is unchanged (comment-only edit).

### Gaps Summary

There are no gaps. All four residuals hold at HEAD:
- **OPS-20:** script and evidence unchanged; read-only listing re-confirms both throwaways DELETE_REQUESTED.
- **DOC-26:** README unchanged; doc-links green in a clean worktree at HEAD.
- **ROST-17:** only a comment changed, and it is accurate.
- **ROST-18:** stronger than at the prior report. WR-02 closed the last known path to a second token, where a POST succeeds after a reopen and its refetch fails, which used to re-offer an enabled Generate. The verifier showed that hazard real against the prior component (VS4) and gone at HEAD. R3 and R5 are red against the prior component, and M-a, M-b and M-c are each caught by a committed test.

The status is `human_needed` solely for the four judgment-tier prohibitions. Item 3 now needs a real decision: approve the wording of one new error string, added after verification with operator approval.

---

_Verified: 2026-10-09T14:54:52Z_
_Verifier: Claude (gsd-verifier)_
