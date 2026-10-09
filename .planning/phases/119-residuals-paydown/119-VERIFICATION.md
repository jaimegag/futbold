---
phase: 119-residuals-paydown
verified: 2026-10-09T15:02:43Z
status: human_needed
score: 45/45 must-haves verified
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
covered_digest: "v3:sha256:7b7467dbba9f2d437c8f0a2bc7b1fcc4d10e2b77279b96f9d4d4fa3b5678c833"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 44/44
  previous_report_commit: a1b4a9cf
  reason: "One covered test file changed after verification: 9084510b appends R6 to GetLinkDialog.test.tsx. b6b3322b edits 119-UAT.md (planning file, not covered). `git diff --stat a1b4a9cf HEAD` lists only these two files."
  gaps_closed: []
  residuals_closed:
    - "Residual 2 (no committed test guards 'a retry clears the previous error', M-d): closed by R6. M-d now fails R6 at its final assertion."
    - "Residual 1 (no committed test covers a failed Regenerate): closed for the reopened-session half by R6. The same-session half remains as a narrowed residual (see Named Residuals 1)."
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
**Verified:** 2026-10-09T15:02:43Z
**Status:** human_needed
**Re-verification:** Yes, targeted. The prior report (a1b4a9cf, human_needed, 44/44) went stale when one covered test file changed after it.

## What changed since the prior report

| Commit | Files | What it does |
|--------|-------|--------------|
| 9084510b | frontend/src/features/roster/GetLinkDialog.test.tsx | Appends R6 as the last test of the ROST-18 describe (+43 lines, no other line touched) |
| b6b3322b | 119-UAT.md | Aligns UAT item 3 with human item 3 below. Planning file, not covered. This closes the prior Info row "119-UAT.md item 3 still says the text is unchanged" |

`git diff --stat a1b4a9cf HEAD` lists only these two files. `git diff --quiet a1b4a9cf HEAD -- GetLinkDialog.tsx PlayerAvatarLink.tsx scripts README.md docs .github backend` holds. No component, script, doc or workflow changed, so rows 1-44 carry forward on a regression spot-check (whole frontend gate re-run, ROST-18 re-run, source-unchanged diff) rather than a full redo.

## Goal Achievement

### Observable Truths

Rows 1-44 are the prior truths, regression-checked against HEAD b6b3322b. Row 45 is new: R6. Rows 4, 5, 18, 23 and 39 are updated where R6 changes their evidence.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | **SC1 / OPS-20**: fresh bootstrap on a throwaway project shows backups `enabled: true`; the project is deleted and the deletion confirmed | ✓ VERIFIED (regression) | `scripts/` unchanged since a1b4a9cf (and `bootstrap-gcp.sh` since 34c7c56a). 119-05-SUMMARY unchanged. Prior read-only listing: two projects, both DELETE_REQUESTED, 0 active; the default is not a throwaway. Not re-run here: nothing that could change it was touched. |
| 2 | SC2 / DOC-26: README frontend command matches CI or says what `vite build` adds; doc-links green in a clean worktree | ✓ VERIFIED (regression) | README and docs/ unchanged since a1b4a9cf, whose clean-worktree doc-links run was `6 passed, 0 failed`. The only new file in the diff is a test file outside doc-links' scan set. |
| 3 | SC3 / ROST-17: 44x44 tap target at 360-390px, no layout change, pointer-only, real browser | ✓ VERIFIED (regression) | PlayerAvatarLink.tsx unchanged since a1b4a9cf. PlayerTable.test.tsx passes in 610/610. |
| 4 | SC4 / ROST-18: close and reopen mid-request cannot fire a second POST; regression test red-checked | ✓ VERIFIED | `-t ROST-18 --reporter=verbose` at HEAD (scratch copy): R1-R6 all pass (`6 passed / 25 skipped (31)`). R1, R4 and R5 each assert `generateToken` toHaveBeenCalledTimes(1). |
| 5 | SC5: `npm run lint && npm run test && npm run build` pass | ✓ VERIFIED | Run once at HEAD b6b3322b in a `git archive` copy: lint rc=0; `Test Files 47 passed (47)`, `Tests 610 passed (610)` (`--no-file-parallelism`); build rc=0, `✓ built in 2.12s`, no `error TS`. |
| 6 | D-10: Generate guard is per player (R2) | ✓ VERIFIED (regression) | R2 green; component unchanged. |
| 7 | D-11: Phase 111 guarantees kept, extended to the regenerate variable and the gate | ✓ VERIFIED (regression) | Component unchanged since a1b4a9cf; R4 green. The prior reading (two literal-spelling checks stale after the `startGenerate` refactor; behavior proven by R4, M2, VS3) stands. |
| 8 | UC E2/E4 error: a failed in-flight Generate after a reopen re-enables Generate (R3) | ✓ VERIFIED | R3 green. |
| 9 | UC E3: the reopened dialog shows the in-flight request's link and holds "Generating..." until the refetch lands (R1) | ✓ VERIFIED | R1 green. |
| 10 | UC E4 loading: "Yes, regenerate" and Cancel read the per-player flag | ✓ VERIFIED (regression) | Component unchanged; R4 green. |
| 11 | D-13/D-14: extension lives only in PlayerAvatarLink; Phase 112 classes and attributes kept | ✓ VERIFIED (regression) | Unchanged (row 3). |
| 12 | No package added or upgraded | ✓ VERIFIED | No package.json or lockfile in `git diff --name-only a1b4a9cf HEAD`. |
| 13 | DOC-26 precision edge: the clause is true of both deploy paths; no workflow or Dockerfile change | ✓ VERIFIED (regression) | No .github or Dockerfile change. |
| 14 | 119-03 cleanup edges: project deleted, default restored, no real id committed | ✓ VERIFIED (regression) | Row 1. |
| 15 | WR-01 (R4): same-player reopen mid-Regenerate shows the disabled confirm step, never the old link; then the new link, no live "Yes, regenerate", one POST | ✓ VERIFIED | R4 green. |
| 16 | D-12 for R4: red against the 3615cdb0 component | ✓ VERIFIED (regression) | R4's body and the component are unchanged since the prior independent red-check (R4 fails at its `findByRole(/^regenerating\.\.\.$/)` lookup against 3615cdb0). R6 is appended after R4, so R4's line numbers are unchanged. |
| 17 | Concurrency edge: the regenerate gate is per player (M2) | ✓ VERIFIED (regression) | As row 16: R4 and the component unchanged since the prior M2 red-check. |
| 18 | WR-01 settle: the confirm step ends when the request leaves pending; the stored flag clears on a server token change; a same-session failure keeps "Yes, regenerate" re-enabled | ✓ VERIFIED | Success path: R4. Reopened-session failure path: **now committed as R6** (confirm step ends, `tok-old` link and Copy show, error text shown; row 45). Same-session failure path: verifier scratch VS1 from the prior report, component unchanged since; still not committed (Named Residuals 1). |
| 19 | UC E3 populated and loading: a first Generate carries `regenerate: false`, never raises the gate, and shows its link | ✓ VERIFIED (regression) | Component unchanged since the prior VS3 run. |
| 20 | UC E4 loading via a reopen | ✓ VERIFIED | R4 and row 10. |
| 21 | IN-01: the comment names the one shared key and the playerId filter | ✓ VERIFIED (regression) | Component unchanged. |
| 22 | WR-03 scope (119-04): no test body changed; R1-R3 byte-identical; R4 appended | ✓ VERIFIED (scoped to 119-04; superseded at HEAD) | Unchanged from the prior report. 9084510b touches no existing line (pure append), so it adds nothing to the supersession. |
| 23 | WR-03: SHARE-03's afterEach restores spies before real timers; ROST-18 is the last describe, after C16; leak proven gone | ✓ VERIFIED | SHARE-03 (line 242) unchanged; ROST-18 (line 829) is still the last `describe(`. R6 installs a `console.error` spy and the full file passes 31/31 at HEAD; the whole suite passes 610/610, so the new spy does not leak. The prior restore-line red-check (5x timeout over R1-R5) is not re-run: the afterEach it mutates is unchanged. |
| 24 | IN-05 / DOC-26 / D-07: README paragraph split, no sentence over 35 words, Railway clause qualified | ✓ VERIFIED (regression) | README unchanged. |
| 25 | Disposition (119-04 scope): WR-01, WR-03, IN-01, IN-05 fixed with real hashes | ✓ VERIFIED | Unchanged; the `open: 4` clause is superseded by row 43. |
| 26 | OPS-20 gap fix: bounded IAM-readiness wait before the WIF pool create | ✓ VERIFIED (regression) | Script unchanged. |
| 27 | Bound edge: stub proof in both directions, non-vacuous | ✓ VERIFIED (regression) | Script unchanged. |
| 28 | Stub-safety edge | ✓ VERIFIED (regression) | As row 27. |
| 29 | Script edit scope; `bash -n`; identity-scrub 0 failed | ✓ VERIFIED (regression) | Script and identity-scrub inputs unchanged since the prior clean-worktree run (`45 passed, 0 failed`). The new test lines use only the existing `PLAYER` fixture and `tok-old`/`tok-new`/`regen-failed` literals. |
| 30 | The run used the fixed script as committed | ✓ VERIFIED (regression) | `git diff --quiet 34c7c56a HEAD -- scripts/bootstrap-gcp.sh`. |
| 31 | D-01: two operator confirmations, recorded | ✓ VERIFIED (regression) | 119-05-SUMMARY unchanged. |
| 32 | D-04 target edge | ✓ VERIFIED (regression) | Row 1. |
| 33 | D-05: gcloud default restored | ✓ VERIFIED (regression) | Prior read-only check; nothing since touched gcloud. |
| 34 | D-06: no real id committed; leak scan clean | ✓ VERIFIED | The two new commits add no project, billing or project-number shapes. |
| 35 | **WR-02 path 1:** a Generate/Regenerate failure that settles after a same-player reopen is shown in the reopened session | ✓ VERIFIED | R3 (Generate variant) as before. **The Regenerate variant is now committed as R6** (previously only scratch VS2): row 45. |
| 36 | **WR-02 path 2:** a POST that succeeds after a reopen but whose refetch fails shows an error and no enabled Generate, fires no second POST, and a later reopen re-checks and shows the link | ✓ VERIFIED | R5 green; component unchanged since the prior red-checks (1eefcc3c, M-b) and hazard proof (VS4, VS6/VS7). |
| 37 | **WR-02 isolation:** player A's failure never shows in player B's dialog | ✓ VERIFIED | R2 green; component unchanged since the M-a red-check. |
| 38 | **WR-02 diagnostics:** every Generate/Regenerate failure is logged, even with no session open for its player | ✓ VERIFIED | R2 green; unchanged. |
| 39 | **WR-02 hygiene:** the error clears on close and when a new request starts | ✓ VERIFIED | Close: M-c fails C13 (prior). **Retry: now guarded by a committed test.** Independent **M-d** (`setGenerateError(null);` deleted from `startGenerate`, scratch copy): whole file `1 failed \| 30 passed (31)`, R6 failing at its last assertion (`expect(screen.queryByText(/regen-failed/i)).toBeNull()`, test.tsx:1132) with `expected <p class="text-sm text-destructive"></p> to be null`. Prior state: M-d survived 30/30. |
| 40 | Same-session error display preserved after replacing `generateMutation.error` with `generateError` | ✓ VERIFIED (regression) | Component unchanged; C13 and SHARE-02 pass in 31/31. |
| 41 | **IN-02:** R1 no longer clicks a disabled button | ✓ VERIFIED (regression) | R1 untouched by 9084510b. |
| 42 | **IN-04:** the clearance requirement is stated, comment only, and accurate | ✓ VERIFIED (regression) | PlayerAvatarLink.tsx unchanged. |
| 43 | **Disposition:** WR-02, IN-02 and IN-04 fixed with resolvable hashes; IN-03 skipped with a reason; `open: 0` | ✓ VERIFIED (regression) | 119-REVIEW-DISPOSITION.md unchanged since a1b4a9cf. |
| 44 | Prior residual 4 (cheap prose fix): docs/CLOUD-RUN-SETUP.md's expected excerpt matches what gcloud printed in 119-05 | ✓ VERIFIED (regression) | docs/ unchanged. |
| 45 | **R6 (WR-02, Regenerate variant + retry hygiene):** a Regenerate that fails after a same-player reopen ends the confirm step on the still-valid old link and shows its error; a successful retry shows the new link and clears the error; the test is red-checked | ✓ VERIFIED | R6 passes at HEAD (`-t ROST-18`: 6 passed). Body read: it pins the reopened session at disabled "Regenerating...", rejects with `regen-failed`, then asserts the error text, the Copy button and `token=tok-old` in the textbox; it then retries with a succeeding POST and asserts `token=tok-new` and no `regen-failed` text. **Independent red-checks** (all in a `git archive HEAD frontend` scratch copy, test file at HEAD): (a) **1eefcc3c component** (pre-WR-02): `-t R6` fails with `Unable to find an element with the text: /regen-failed/i`, so the reopened-session Regenerate error used to be silent. (b) **M-d**: fails at the final `toBeNull` (row 39). (c) **M-e, verifier's own** (`if (activePlayerIdRef.current === playerId) setGenerateError` replaced by `if (false) setGenerateError`, so `onError` never surfaces an error): `-t R6` fails at the same `/regen-failed/i` lookup. Restored: `1 passed`. |

**Score:** 45/45 truths verified (0 present, behavior-unverified)

Rows 22 and 25 are counted as verified within 119-04's scope. Their HEAD-time supersession is recorded in `re_verification.superseded_scoped_truths`.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/roster/GetLinkDialog.tsx` | `isRegenerating` and the gate; WR-02 `onError`, `activePlayerIdRef`, `tokenCheckFailed` | ✓ VERIFIED | Unchanged since a1b4a9cf; each piece proven by a mutation or red-check (rows 16-17, 35-39, 45). |
| `frontend/src/features/roster/GetLinkDialog.test.tsx` | R1-R6, restore order, ROST-18 last | ✓ VERIFIED | R6 at line 1092, last test of ROST-18 (line 829), which is the last describe. |
| `frontend/src/features/roster/PlayerAvatarLink.tsx` | 44px `::before` box; IN-04 comment | ✓ VERIFIED | Unchanged. |
| `scripts/bootstrap-gcp.sh` | readiness loop | ✓ VERIFIED | Unchanged since 34c7c56a. |
| `README.md` | `docs/RAILWAY-SETUP.md` citation | ✓ VERIFIED | Unchanged. |
| `docs/CLOUD-RUN-SETUP.md` | unquoted `startTime` + note | ✓ VERIFIED | Unchanged. |
| `119-REVIEW-DISPOSITION.md` | open: 0 | ✓ VERIFIED | Unchanged. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| mutation `onError` | `generateError` paragraph | `activePlayerIdRef.current === playerId` | WIRED | R3 and R6 (shown; M-e red on R6), R2 + M-a (isolated). |
| `startGenerate` | `generateError` | `setGenerateError(null)` before `mutate` | WIRED | R6 + M-d (new). |
| `activePlayerIdRef` | open/player props | effect on `[open, player?.id]` | WIRED | R3/R6 reopen shows; R2 other player does not. |
| `existingTokenQuery` error state | Generate branch | `tokenCheckFailed` replaces it | WIRED | R5 + M-b; VS4 hazard. |
| reopen | token re-check | `enabled: open`, query left invalidated after a failed refetch | WIRED | R5 (staleTime 0), VS6/VS7 (staleTime 60s). |
| "Yes, regenerate" (`startGenerate(true)`) | confirm-step gate | MutationCache `variables.regenerate` via `useMutationState` | WIRED | R4, M2; R6 failure-settle. |
| SHARE-03 afterEach | C16 spies | restore before real timers | WIRED | Prior red-check; afterEach unchanged. |
| readiness loop | WIF pool create | loop exits only on a successful probe | WIRED (regression) | Script unchanged. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| GetLinkDialog | `isGenerating`, `isRegenerating` | MutationCache pending mutations' `variables` | Yes (R4, M2) | ✓ FLOWING |
| GetLinkDialog | `generateError` | the mutation's own `onError` (err.message), cleared by `startGenerate` and close | Yes (R3, R6, M-a, M-d, M-e) | ✓ FLOWING |
| GetLinkDialog | `tokenCheckFailed` / `checkingToken` | `existingTokenQuery.isError` / `isFetching` from `playerViewApi.getExistingToken` | Yes (R5, M-b) | ✓ FLOWING |

### Behavioral Spot-Checks

Run in this re-verification (all in a `git archive HEAD frontend` scratch copy under the session scratchpad, node_modules symlinked):

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| ROST-18 R1-R6 | `vitest run GetLinkDialog.test.tsx -t ROST-18 --reporter=verbose` | R1-R6 ✓; `6 passed / 25 skipped (31)` | ✓ PASS |
| Red: 1eefcc3c component | `-t R6` | `1 failed`, `Unable to find ... /regen-failed/i` | ✓ red as required |
| M-d (retry no longer clears error) | whole file | `1 failed \| 30 passed (31)`, R6 at :1132 `toBeNull` | ✓ red as required (residual 2 closed) |
| M-e (onError never sets the error) | `-t R6` | `1 failed`, `/regen-failed/i` lookup | ✓ red as required |
| Restored | `-t R6` | `1 passed` | ✓ PASS |
| Frontend gate | lint; `test -- --no-file-parallelism`; build | lint 0; `47 files, 610 passed (610)`; build 0, `built in 2.12s` | ✓ PASS |
| Source-unchanged check | `git diff --quiet a1b4a9cf HEAD -- <component, avatar, scripts, README, docs, .github, backend>` | exit 0 | ✓ PASS |

Carried from the prior report, not re-run (their inputs are unchanged since a1b4a9cf): the 3615cdb0 and M2 red-checks on R4, M-a, M-b, M-c, the WR-03 restore-line red-check, scratch VS1-VS8, doc-links and identity-scrub in a clean worktree, and the read-only gcloud listing.

The scratch copy was deleted afterwards. `git status --porcelain` on the repository was empty before and after the checks. No gcloud command was run.

### Probe Execution

Not applicable: no plan declares a `probe-*.sh`.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| OPS-20 | 119-03, 119-05 | Fresh bootstrap on a throwaway project, backups on, project deleted | ✓ SATISFIED | Rows 1, 26-34 |
| DOC-26 | 119-02, 119-04 | README frontend command matches CI or says what `vite build` adds | ✓ SATISFIED | Rows 2, 13, 24 |
| ROST-17 | 119-01 | 44x44 avatar tap target, no layout change | ✓ SATISFIED | Rows 3, 11, 42 |
| ROST-18 | 119-01, 119-04 (+ 04b7ce00, 9084510b) | Close/reopen mid-request cannot fire a second POST | ✓ SATISFIED | Rows 4, 6-10, 15-23, 35-41, 45 |

All four IDs are claimed by a plan, and no other ID maps to Phase 119, so nothing is orphaned.

**Bookkeeping note (carried):** REQUIREMENTS.md still shows ROST-17 as `[ ]` / `Gaps Found`. It is satisfied in the code. `phase.complete` should flip it, since phase.cjs accepts `Gaps Found`. Grep the row after the phase closes.

### Prohibitions

| Plan | Prohibition | Tier | Disposition |
|------|-------------|------|-------------|
| 01 | No cross-player token or link leak | test | C8, C14, R4 B step, R2's error isolation (M-a). VERIFIED. |
| 01 | Avatar link not exposed to AT or Tab | test | PlayerTable.test.tsx green in 610/610. VERIFIED. |
| 01 | No player name or live-roster screenshot | judgment | Non-authoritative PASS; R6 uses only the existing `PLAYER` fixture. **Unverified prohibition: human review recommended.** |
| 02 / 04 | Nothing untrue of either workflow | judgment | Non-authoritative PASS. **Unverified prohibition: human review recommended.** |
| 04 | No cross-player token leak | test | As plan 01's row. VERIFIED. |
| 04 | No new user-visible copy | judgment | Still true of 119-04's own diff; R6 adds no copy (test only). The operator-approved WR-02 commit adds one new string and one new `<p>` (human item 3). **Unverified prohibition: human review required.** |
| 03 / 05 | No mutating call against another project | judgment | Non-authoritative PASS. **Unverified prohibition: human review recommended.** |
| 05 | No real id committed | test | No new ids in the two new commits. Treated as verified, as before. |
| 05 | bootstrap-gcp.sh not edited after Task 1 | test | `git diff --quiet 34c7c56a HEAD -- scripts/bootstrap-gcp.sh`. VERIFIED. |

### Anti-Patterns Found

No `TBD`, `FIXME`, `XXX`, `TODO` or `HACK` in GetLinkDialog.test.tsx (re-grepped at HEAD) or in the unchanged GetLinkDialog.tsx, PlayerAvatarLink.tsx and docs/CLOUD-RUN-SETUP.md.

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| GetLinkDialog.tsx | 156-158, 320-324 | New user-visible string and `<p>` element against UI-SPEC "no new error copy / no new element" | ℹ️ Info | Operator-approved scope addition; wording goes to human item 3. |
| GetLinkDialog.tsx | 156-158 | `tokenCheckFailed` also fires on a first open whose token GET fails (was: Generate offered) | ℹ️ Info | Errs in the safe direction; covered by human item 3. |
| 119-04-PLAN.md | Task 1 verify 3 | Source grep for `regenerate: true` / `regenerate: false` literals fails after the `startGenerate` refactor | ℹ️ Info | A stale text check, not a behavior regression (R4, M2, VS3). Recorded so nobody re-runs it and reads it as red. |

The prior Info row about 119-UAT.md item 3 is closed: b6b3322b rewrote item 3 to ask for approval of the new string, matching human item 3.

### Named Residuals (calibration rule 2: the one gap-closure round is spent)

1. **Narrowed further: no committed test covers a *same-session* failed Regenerate.** R6 now commits the reopened-session half (confirm step ends on the still-valid old link, error shown). The remaining half is a Regenerate that fails without a close/reopen: "Yes, regenerate" and Cancel should come back enabled with the error shown. In the test file, `generateToken` is only ever rejected through `deferGenerate` in R2, R3 and R6, all after a reopen. Verifier scratch VS1 proved this path at a1b4a9cf, and the component is unchanged since. This path predates WR-02 and is ordinary mutation-error settling. Recorded, not demanded (rules 1 and 5).
2. **The Cloud SQL describe cannot be re-observed** (carried). The project is deleted by design. Covered by human item 1.
3. **REQUIREMENTS.md ROST-17 row is stale** (carried; see the bookkeeping note).

**Closed since the prior report:**
- Prior residual 2, "no committed test guards 'a retry clears the previous error'": R6 catches M-d (row 39).
- Prior residual 1, reopened-session half: R6 (row 45). The same-session half remains (residual 1 above).
- The 119-UAT.md item 3 prose mismatch (b6b3322b).

### Human Verification Required

These are the four judgment-tier prohibitions, deduplicated across plans (full text in the frontmatter). Unchanged from the prior report.

1. **Throwaway targeting (119-03, 119-05).** Confirm that every mutating gcloud call named the literal throwaway id, and that the quoted backup describe is the one you saw. Read-only listing (prior report): 2 throwaway projects, both DELETE_REQUESTED; 0 active; the default is restored.
2. **README truth on both deploy paths (119-02, 119-04).** Confirm that the Railway `frontend` service's Root Directory is `frontend` and its Builder is Dockerfile.
3. **Get Link copy (119-04 + post-verification WR-02).** Approve the wording `Couldn't check for an existing link — close and reopen to try again`. It is the one new user-visible string, in a new `text-sm text-destructive` paragraph. It shows when the token check has failed and no link is held: after a successful POST whose refetch failed, and also on a first open whose token GET fails, where Generate used to appear. 119-04's own diff still adds no copy; R6 adds none either.
4. **No minors' names or roster screenshots (119-01).** No images are in the phase dir; 119-SECURITY.md reports 0 name matches; the post-verification commits add no roster data.

ROST-17's browser measurement is not re-routed: it was operator-approved, and the component's markup is unchanged.

### Gaps Summary

There are no gaps. All four residuals hold at HEAD:
- **OPS-20:** script and evidence unchanged.
- **DOC-26:** README and docs unchanged.
- **ROST-17:** component unchanged.
- **ROST-18:** unchanged in code, stronger in tests. R6 commits the Regenerate-failure-after-reopen path and the retry-clears-error hygiene. It is red against the pre-WR-02 component, under M-d and under the verifier's own M-e.

The status is `human_needed` solely for the four judgment-tier prohibitions.

---

_Verified: 2026-10-09T15:02:43Z_
_Verifier: Claude (gsd-verifier)_
