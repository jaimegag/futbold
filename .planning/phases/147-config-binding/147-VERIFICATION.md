---
phase: 147-config-binding
verified: 2026-12-13T21:50:00Z
status: human_needed
score: 26/26 must-haves verified
covered_files:
  - ".planning/phases/147-config-binding/147-01-PLAN.md"
  - ".planning/phases/147-config-binding/147-01-SUMMARY.md"
  - ".planning/phases/147-config-binding/147-02-PLAN.md"
  - ".planning/phases/147-config-binding/147-02-SUMMARY.md"
  - ".planning/phases/147-config-binding/147-03-PLAN.md"
  - ".planning/phases/147-config-binding/147-03-SUMMARY.md"
  - "backend/README.md"
  - "backend/src/main/java/com/futbold/config/CorsProperties.java"
  - "backend/src/main/java/com/futbold/config/ManagerProperties.java"
  - "backend/src/main/java/com/futbold/config/RequiredProperty.java"
  - "backend/src/main/java/com/futbold/config/SecurityConfig.java"
  - "backend/src/main/java/com/futbold/config/ViewerProperties.java"
  - "backend/src/main/java/com/futbold/config/WebConfig.java"
  - "backend/src/main/java/com/futbold/storage/R2Properties.java"
  - "backend/src/main/java/com/futbold/storage/StorageConfig.java"
  - "backend/src/main/java/com/futbold/storage/UploadProperties.java"
  - "backend/src/main/resources/application-local.yml"
  - "backend/src/main/resources/application-prod.yml"
  - "backend/src/main/resources/application.yml"
  - "backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java"
  - "backend/src/test/java/com/futbold/storage/StorageConfigTest.java"
  - "docs/CLOUD-RUN-SETUP.md"
  - "docs/CLOUDFLARE-R2-SETUP.md"
  - "docs/RAILWAY-SETUP.md"
  - "frontend/src/features/player-detail/PlayerDetailPage.test.tsx"
  - "frontend/src/features/roster/usePlayerMutations.ts"
covered_digest: "v4:sha256:713025e5f5a6f7ab4ab8a89c20c342a59ecab4ea96baecb35fb4a75357ac3479"
covered_files_note: "CLAUDE.md (one-line IN-04 wording fix, f31aa195/09c69112) and .planning/debug/resolved/card-photo-stale-after-upload.md are deliberately not covered: both are shared records edited outside this phase's code. ROADMAP.md, REQUIREMENTS.md and STATE.md are excluded per CLAUDE.md § Verification fingerprints."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 20/21
  gaps_closed:
    - "SC5 / D-10 (Cloud Run login, clean startup, R2 upload): confirmed by the operator in 147-UAT.md test 1"
    - "Five judgment-tier prohibitions of plans 01/02: confirmed by the operator in 147-UAT.md test 2"
    - "G-147-1 (stale card photo after upload, found by UAT test 1): fixed by plan 147-03, regression test red-checked independently by this verifier"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "G-147-1 real-browser re-test (UAT 147 test 1 re-test). WHERE: http://localhost:5173/players/{id} logged in as manager, desktop viewport (or the Cloud Run frontend after the next deploy). Click Edit, choose a photo, click Save changes."
    expected: "The trading card photo and the header avatar switch to the new photo as soon as the dialog closes, with no browser refresh. Optional: edit the name or jersey the same way and see the card and header update at once."
    why_human: "jsdom proves the cache-invalidation path (G-147-1 test, red-checked), not the real R2 URL swap rendered in a browser. Plan 147-03 coverage D3 is human_judgment: true."
  - test: "Route review finding IN-02 (147-REVIEW-DISPOSITION.md, disposition open): useStatsMutations.ts:16,30, useMatchMutations.ts:38,83,115 and useImportMutations.ts:41 invalidate only queryKeys.players.all, so /players/:id can show stale totals for up to 60s after a match-stat save."
    expected: "Operator picks one of the CLAUDE.md rule 2(b) routes before phase 147 closes: a fix plan in phase 147, a /gsd-quick task, or a written carry-forward reason recorded in 147-REVIEW-DISPOSITION.md as a NAMED RESIDUAL. Then set the disposition accordingly."
    why_human: "A routing decision, not a code check. The defect is real (confirmed by grep at the cited lines) but pre-existing and outside the phase goal and 147-03's files, so it is not a phase-goal gap; rule 2(b) still forbids leaving it open with no route."
---

# Phase 147: Config Binding Verification Report

**Phase Goal:** Backend configuration is read through typed properties records, so a key in `application.yml` or `application-prod.yml` configures what it says it configures, and a key nothing reads no longer exists.
**Verified:** 2026-12-13T21:50:00Z (against HEAD `4b2a672f`)
**Status:** human_needed
**Re-verification:** Yes. The previous report (20/21, human_needed, against `bbda14bd`) covered plans 01/02. Since then UAT ran, surfaced G-147-1, and gap-closure plan 147-03 plus two round-2 review fixes landed.

## Goal Achievement

The config-binding goal holds at HEAD, unchanged since the previous report: `git diff --stat bbda14bd HEAD -- . ':(exclude).planning'` lists only the two 147-03 frontend files, so no backend, yml or doc byte moved. Quick regression checks re-run here: `grep -rn '@Value' backend/src/main/java` finds 0; `git grep -e 'app\.team' -e 'APP_TEAM' -- . ':(exclude).planning'` exits 1; `yq '.app|keys'` reads `[upload, r2]` for application.yml and `[allowed-origin]` for prod; `./mvnw -B test` is `Tests run: 214, Failures: 0, Errors: 0`, BUILD SUCCESS.

The two human items from the previous report are now closed by the operator in 147-UAT.md: test 1 (login, clean startup log on revision `futbold-backend-00060-qsl`, upload landed in R2) and test 2 (the five prohibitions, pass). Test 1's side observation became G-147-1, a pre-existing frontend cache defect, which 147-03 fixes. I independently reproduced its red-check in a throwaway worktree.

### Observable Truths

Rows 1-21 are the roadmap SCs and the 147-01/147-02 must-haves. Backend and docs are byte-identical to the previous verification, so their evidence carries forward (full per-row evidence in git at the previous report's commit). The table restates it briefly and records what changed.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / CONF-04: R2 through the `app.r2` record, same five env names; 5 set binds, 1-4 fails with the unchanged message, 0 gives local storage; StorageConfigTest binds through `app.r2.*` | ✓ VERIFIED | `R2Properties.java` `@ConfigurationProperties("app.r2")` plus the check; StorageConfigTest green in today's 214/214 run; env names unchanged. The real upload to R2 is now operator-confirmed (UAT test 1). |
| 2 | SC2 / CONF-05: manager login, viewer limits and allowed origin read through records by SecurityConfig; ViewerAuthorizationTest keys unchanged | ✓ VERIFIED | Unchanged code; ViewerAuthorizationTest in today's green run; Cloud Run manager login operator-confirmed (UAT test 1). |
| 3 | SC3 / CONF-06: WebConfig and StorageConfig read the upload dir through one record; WebConfig constructor-injected; no `@Value` | ✓ VERIFIED | `@Value` grep 0 today; unchanged code. |
| 4 | SC4 / CONF-07: every key in both yml files is read; `app.team.*` gone with its doc mentions | ✓ VERIFIED | `app.team` grep exit 1 today; yq key sets as above; 42-row audit table in 147-02-SUMMARY unchanged. |
| 5 | SC5 / D-10: after the next Cloud Run deploy, manager login works and a photo upload lands in R2 | ✓ VERIFIED (operator-observed) | 147-UAT.md test 1: "it worked"; startup log clean, login succeeded, the .png objects are in the bucket. The bucket-name mismatch was the test's own wording (`futbold` vs the doc example `futbold-photos`), not a defect. |
| 6-13 | 147-01 must-haves (no prod `app.r2`; `isActive()`; absent/empty keys give local storage; upload default; yml parse; backstop boundary cases; immutability) | ✓ VERIFIED | Unchanged since previous report; StorageConfigTest green today. |
| 14-21 | 147-02 must-haves (D-01 manager checks, D-05 CORS list, D-02 viewer, ViewerAuthorizationTest unchanged, no `@Value`, D-07 audit table, D-04 placement, SecurityPropertiesTest boundary cases) | ✓ VERIFIED | Unchanged since previous report; SecurityPropertiesTest and ViewerAuthorizationTest green today. |
| 22 | 147-03 / G-147-1: on `/players/:id` (manager), a photo uploaded through the Edit dialog shows in the card photo and header avatar once the upload resolves, with no refresh; test `G-147-1` proves it | ✓ VERIFIED | `PlayerDetailPage.test.tsx:770-823` drives the real `PlayerForm` and hooks, pins both imgs at OLD first (`toHaveLength(2)`), then waits for both at NEW (`toHaveLength(2)` after WR-01 fix `5733eb13`). `vitest run --no-file-parallelism PlayerDetailPage.test.tsx`: 23/23 pass. Real-browser check is a human item. |
| 23 | useUploadPhoto, useUpdatePlayer, useDeactivatePlayer and useReactivatePlayer finish onSuccess through module-private `invalidatePlayerQueries`, which invalidates `players.all`, `detail(id)` and `detailStats(id)` | ✓ VERIFIED | `usePlayerMutations.ts:10-16` (not exported), called at lines 30, 38, 46, 54. Non-comment grep counts: `invalidatePlayerQueries(` 5, `detail(id)` 1, `detailStats(id)` 1. The helper's effect is the mechanism the red-checked G-147-1 test exercises. Each hook's `id` extraction (`(_, { id })` / `(_, id)`) is type-checked against its mutation variables by the green `npm run build`. |
| 24 | `/roster` and `/cards` still refresh after every player mutation: `players.all` invalidated by all six hooks | ✓ VERIFIED | `queryKeys.players.all` appears inline at lines 22 (create) and 62 (delete) and in the helper (line 12); non-comment count 3. |
| 25 | The regression test was seen red against the 7bf5bdfe hooks and passes again with the fix | ✓ VERIFIED (independently reproduced) | Throwaway worktree at HEAD with `usePlayerMutations.ts` replaced by its `7bf5bdfe` bytes: `-t 'G-147-1'` exited 1 with `AssertionError: expected '/api/files/photos/1_old.png' to be '/api/files/photos/1_new.png'`, `Tests 1 failed | 22 skipped`. Restored to HEAD bytes: `Tests 1 passed`. The main working tree was never touched (`git status --porcelain` empty afterwards; worktree removed). |
| 26 | Frontend gate green | ✓ VERIFIED | Run here at HEAD (after the review fixes): `npm run lint` exit 0; `npm run test` `Test Files 53 passed (53)`, `Tests 728 passed (728)` on the default parallel run; `npm run build` `built in 2.21s` (usual chunk-size warning only). |

**Score:** 26/26 truths verified (0 present-but-behavior-unverified)

### 147-03 Prohibitions (deterministic checks)

| # | Prohibition | Result | Evidence |
|---|-------------|--------|----------|
| P6 | MUST NOT change `frontend/src/lib/queryKeys.ts` | Holds | `git diff --quiet 7bf5bdfe HEAD -- frontend/src/lib/queryKeys.ts` exits 0 |
| P7 | MUST NOT add a second test, a test file for usePlayerMutations, a static check or any guard | Holds | `git diff --name-only 7bf5bdfe HEAD -- frontend backend` lists exactly `PlayerDetailPage.test.tsx` and `usePlayerMutations.ts`; the test file gains one `describe` with one `it` |

Plans 01/02's five judgment-tier prohibitions (P1-P5) were confirmed by the operator in 147-UAT.md test 2 (result: pass).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| Plans 01/02 artifacts (R2Properties, UploadProperties, StorageConfig, WebConfig, RequiredProperty, ManagerProperties, ViewerProperties, CorsProperties, SecurityConfig, StorageConfigTest, SecurityPropertiesTest) | as in previous report | ✓ VERIFIED | Byte-identical since `bbda14bd`; tests green today |
| `frontend/src/features/roster/usePlayerMutations.ts` | module-private `invalidatePlayerQueries` returning `Promise.all` of three invalidations; four hooks call it | ✓ VERIFIED | Lines 10-16, 30, 38, 46, 54; comment reworded per IN-01 (`8a8e3670`) now names which keys are listed and why |
| `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` | G-147-1 test, mutable `mockCanWrite`, `update`/`uploadPhoto` mocks | ✓ VERIFIED | Lines 29-33 (`mockCanWrite`, reset at line 224), 47-53, 764-823 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| application.yml | R2Properties | `${R2_*:}` mapping | ✓ WIRED | unchanged |
| StorageConfig | R2Properties / UploadProperties | `isActive()` branch | ✓ WIRED | unchanged |
| WebConfig | UploadProperties | constructor field | ✓ WIRED | unchanged |
| SecurityConfig | Manager/Viewer/CorsProperties | constructor fields | ✓ WIRED | unchanged |
| usePlayerMutations.ts | queryKeys.ts | `queryKeys.players.detailStats(id)` / `detail(id)` / `all` in the helper | ✓ WIRED | `usePlayerMutations.ts:12-14` |
| PlayerDetailPage.tsx | queryKeys.ts | `statsQuery` keyed `detailStats(playerId)`; card and header read `statsQuery.data.player.photoUrl`; `playerQuery` keyed `detail(playerId)` | ✓ WIRED | `PlayerDetailPage.tsx:57, 81, 256-258` |
| PlayerForm.tsx | usePlayerMutations.ts | `await updateMutation.mutateAsync` then `await uploadPhotoMutation.mutateAsync` | ✓ WIRED | `PlayerForm.tsx:62, 70` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| StorageService bean / user store / CORS | R2 creds, upload dir, credentials, origins | env -> yml -> records | Yes | ✓ FLOWING (unchanged) |
| Card photo and header avatar on `/players/:id` | `statsQuery.data.player.photoUrl` | `playerViewApi.getManagerStats` under `detailStats(id)`, refetched by `invalidatePlayerQueries` after upload | Yes (G-147-1 test: the refetched server value reaches both imgs) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| G-147-1 test file green | `npx vitest run --no-file-parallelism src/features/player-detail/PlayerDetailPage.test.tsx` | 23 passed (23) | ✓ PASS |
| G-147-1 red against pre-fix hooks | throwaway worktree, `7bf5bdfe` hooks, `-t 'G-147-1'` | exit 1, stale-src assertion; restored: 1 passed | ✓ PASS |
| Frontend lint / suite / build | `npm run lint`, `npm run test`, `npm run build` | exit 0; 53 files / 728 tests; built | ✓ PASS |
| Backend unit suite | `cd backend && ./mvnw -B test` | 214 run, 0 failures, BUILD SUCCESS | ✓ PASS |
| No `@Value`, `app.team` gone | greps above | 0 hits; exit 1 | ✓ PASS |

`./mvnw -B verify` (the 11 ITs) was not re-run: the backend is byte-identical to the previous verification, whose run gave Failsafe 129/129.

### Probe Execution

Not applicable. No plan declares a probe, and this is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| CONF-04 | 147-01, 147-03 | R2 config through an `app.r2` record; env names unchanged; exact fail-fast message; StorageConfigTest binds through the record | ✓ SATISFIED | Truths 1, 5-13. 147-03 claims CONF-04 because G-147-1 surfaced during its R2 upload UAT; the fix itself is frontend cache invalidation, not R2 binding (truths 22-26). |
| CONF-05 | 147-02 | Credentials and allowed origin through records consumed by SecurityConfig; ViewerAuthorizationTest unchanged; manager login works on Cloud Run | ✓ SATISFIED | Truths 2, 14-21; Cloud Run login operator-confirmed |
| CONF-06 | 147-01, 147-02 | `app.upload.dir` through one record; WebConfig constructor injection; no `@Value` | ✓ SATISFIED | Truths 3, 9, 13, 18 |
| CONF-07 | 147-01, 147-02 | Every yml key read; `app.team.*` deleted with doc mentions | ✓ SATISFIED | Truths 4, 10, 19 |

No orphaned requirements: REQUIREMENTS.md maps exactly CONF-04..07 to Phase 147, and each is claimed by at least one plan.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (none in 147-03 files) | | | | `grep -nE 'TBD|FIXME|XXX|TODO|HACK|PLACEHOLDER'` over both changed frontend files: no hits. Plans 01/02 files unchanged (clean in previous report). |
| `frontend/src/features/match/useStatsMutations.ts` | 16, 30 | Same-class stale invalidation (review IN-02), also `useMatchMutations.ts:38,83,115`, `useImportMutations.ts:41` | ⚠️ Warning | Pre-existing, outside the phase goal and 147-03's files. Disposition `open` pending the operator's rule 2(b) route. Escalated as human decision item 2. |

Code-review state: round 1 (plans 01/02) 6/6 fixed; round 2 (147-03) WR-01 fixed (`5733eb13`, verified: end state is `toHaveLength(2)`), IN-01 fixed (`8a8e3670`, verified: comment at `usePlayerMutations.ts:7-9`), IN-02 open.

### Human Verification Required

#### 1. G-147-1 real-browser re-test (UAT 147 test 1 re-test)

**Where:** http://localhost:5173/players/{id}, logged in as manager, desktop viewport (or the Cloud Run frontend after the next deploy).
**Test:** Click Edit, choose a photo, click Save changes.
**Expected:** The trading card photo and the header avatar switch to the new photo with no browser refresh. Optionally edit the name or jersey the same way and see the card and header update immediately.
**Why human:** jsdom proves the cache path, not the browser render of the real R2 URL.

#### 2. Route review finding IN-02 (decision)

**Where:** `.planning/phases/147-config-binding/147-REVIEW-DISPOSITION.md`, row IN-02; code at `frontend/src/features/match/useStatsMutations.ts:16,30`, `useMatchMutations.ts:38,83,115`, `useImportMutations.ts:41`.
**Test:** Choose the CLAUDE.md rule 2(b) route: a fix plan in phase 147, a `/gsd-quick` task, or a written carry-forward reason (NAMED RESIDUAL).
**Expected:** The disposition row no longer reads `open` with no route.
**Why human:** A routing decision. The defect is not part of the config-binding goal, so it does not block that goal, but rule 2(b) does not allow it to stay open without a route.

### Gaps Summary

There are no gaps against the phase goal. Typed-record config binding, the key audit and the deletion of unread keys all hold at HEAD with green backend and frontend gates. The roadmap's deploy-time SC5 and the plans 01/02 prohibitions are now operator-confirmed. G-147-1 is fixed in code with a regression test that this verifier saw fail against the pre-fix hooks.

The status is `human_needed`, not `passed`, for two reasons: the G-147-1 browser re-test (plan 147-03's own human-judgment item) and the open IN-02 routing decision.

---

_Verified: 2026-12-13T21:50:00Z_
_Verifier: Claude (gsd-verifier)_
