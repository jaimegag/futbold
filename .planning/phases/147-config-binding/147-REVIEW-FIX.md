---
phase: 147-config-binding
fixed_at: 2026-12-13T18:20:49Z
review_path: .planning/phases/147-config-binding/147-REVIEW.md
iteration: 1
findings_in_scope: 6
fixed: 6
skipped: 0
status: all_fixed
---

# Phase 147: Code Review Fix Report

**Fixed at:** 2026-12-13T18:20:49Z
**Source review:** .planning/phases/147-config-binding/147-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 6 (fix scope: all; WR-01, WR-02, IN-01, IN-02, IN-03, IN-04)
- Fixed: 6
- Skipped: 0

Each behavior fix carries exactly one regression test (CLAUDE.md rule 2(b)). No new guard was added beyond those tests. Every new or changed test was red-checked: it failed without its fix and passed with it.

## Fixed Issues

### WR-01: SecurityPropertiesTest fails when common prod env vars are exported in the shell

**Files modified:** `backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java`
**Commit:** e7993172
**Applied fix:**
- The two "unresolved placeholder" cases now use `${FUTBOLD_TEST_NEVER_SET_MANAGER_USERNAME}` and `${FUTBOLD_TEST_NEVER_SET_ALLOWED_ORIGIN}`. No environment sets these names.
- `goodValuesBind` pins `viewer.password=` next to `viewer.username=v`. Test property values outrank the process env, so an exported `VIEWER_PASSWORD` cannot enable the viewer.
- The `VALID` javadoc records why every key an assertion depends on is pinned.

**Proof:**
- With `MANAGER_USERNAME=x ALLOWED_ORIGIN=y VIEWER_PASSWORD=z` exported, `./mvnw -B test -Dtest=SecurityPropertiesTest` gave `Tests run: 6, Failures: 0`, BUILD SUCCESS.
- The pre-fix file (stashed) under the same exports gave `Tests run: 6, Failures: 3`, BUILD FAILURE.

### WR-02: StorageConfigTest no longer covers the `R2_*` env-var contract it used to cover

**Files modified:** `backend/src/test/java/com/futbold/storage/StorageConfigTest.java`
**Commit:** 2a186213
**Applied fix:** Added `r2EnvVarNames_reachTheBindingThroughApplicationYml`. It loads the real config files (`ConfigDataApplicationContextInitializer` plus `StorageConfig`) and checks two cases:
- all five `R2_*` names set selects `R2StorageService`
- all five pinned empty selects `LocalStorageService`

Pinning every `R2_*` key keeps the outcome independent of the developer's shell.

**Red-check:** I renamed `${R2_BUCKET_NAME:}` to `${R2_BUCKET_NAMEX:}` in `application.yml`. The new test failed with `Partial R2 configuration: all five R2_* env vars must be set together or none.` I then restored the file with `git checkout -- src/main/resources/application.yml`, confirmed it was back with `git status` and grep, and the test passed again. The mutation was never committed.

### IN-01: `RequiredProperty` rejects a real credential that contains a literal `${`

**Files modified:** `backend/src/main/java/com/futbold/config/RequiredProperty.java`, `backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java`
**Commit:** 1a0c6b3e
**Status:** fixed: requires human verification (the condition changed: a substring check became a regex)
**Applied fix:**
- `value.contains("${")` became a precompiled `Pattern` (`\$\{[^}]*}`). Only a well-formed placeholder with a closing brace is rejected now. The error message is unchanged and the javadoc explains the narrowing.
- Regression case `unclosedPlaceholderTokenInAValueBinds`: `manager.password=ab${cd` binds and reads back unchanged. It failed before the fix and passes after it.
- The existing unresolved-placeholder cases still pass, so a closed `${...}` is still rejected.

### IN-02: The records' generated `toString()` prints secrets

**Files modified:** `backend/src/main/java/com/futbold/config/ManagerProperties.java`, `backend/src/main/java/com/futbold/config/ViewerProperties.java`, `backend/src/main/java/com/futbold/storage/R2Properties.java`, `backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java`, `backend/src/test/java/com/futbold/storage/StorageConfigTest.java`
**Commit:** 5f0f806a
**Applied fix:**
- Each record overrides `toString()`. The manager and viewer passwords, the R2 `accessKeyId` and the R2 `secretAccessKey` print as `****`, or as `null` when unset, so set-vs-unset stays visible. Non-secret components print as before.
- Tests: `toStringMasksPasswords` in SecurityPropertiesTest, plus one assertion in `allFiveR2Vars_wiresR2StorageService` that the bound `R2Properties.toString()` contains neither key value.
- With the three overrides stashed, both assertions failed (`Failures: 2`).

### IN-03: The R2 runbook's new troubleshooting row gives a fix that contradicts its own cause

**Files modified:** `docs/CLOUDFLARE-R2-SETUP.md`
**Commit:** 94f0523a
**Applied fix:** The Fix column for the `Illegal character in authority` row now opens with "Check `R2_ACCOUNT_ID` for a stray space, quote or brace, often pasted in with the value", which matches the row's Cause. The `gcloud secrets versions access` and redeploy steps are unchanged. This is a docs-only fix, so it has no test.

### IN-04: README says manager and viewer passwords are "stored as `{noop}`-prefixed plaintext", but the code stores bcrypt (pre-existing)

**Files modified:** `backend/README.md`, `CLAUDE.md`, `docs/CLOUD-RUN-SETUP.md`, `docs/RAILWAY-SETUP.md`
**Commits:** 09c69112, f31aa195
**Applied fix:**
- `SecurityConfig.userDetailsService` runs `passwordEncoder.encode(...)` with the delegating encoder (bcrypt) over each plaintext value at startup. The `MANAGER_PASSWORD` and `VIEWER_PASSWORD` rows in `backend/README.md` now read "plaintext; hashed with bcrypt at startup — do not add a `{noop}` prefix or pre-hash it".
- CLAUDE.md § Authentication, the "Password config" bullet only: the plaintext password comes from config/env and `SecurityConfig` encodes it at startup with `PasswordEncoderFactories.createDelegatingPasswordEncoder()` (bcrypt). Do not pre-hash it, and do not add a `{noop}` prefix. Nothing else in CLAUDE.md changed.
- Extra (commit f31aa195): `git grep "{noop}"` found the same wrong sentence in `docs/CLOUD-RUN-SETUP.md:167,169` and `docs/RAILWAY-SETUP.md:61,63`. Those files are outside the review's file list. CLAUDE.md rule 2(b) says a known-wrong sentence is never left in place, so I corrected them to the same wording in a separate commit.
- This is a docs-only fix, so it has no test.

## Verification

All gates ran in the **main checkout** (`workflow.use_worktrees` is `false`, so no isolated worktree was created). The numbers can be reproduced from `main` at `f31aa195`.

- `cd backend && ./mvnw -B verify` with Docker running: BUILD SUCCESS. Surefire ran 214 tests with 0 failures and 0 errors (211 before this pass, plus 3 new test methods). Failsafe ran 129 tests with 0 failures and 0 errors.
- `bash scripts/__tests__/doc-links.test.sh`: `Results: 7 passed, 0 failed` in the working tree, and also in a clean throwaway worktree at HEAD (`=== DOC-LINKS PASSED ===`).
- `frontend/` was not touched, so the frontend gate does not apply.

---

_Fixed: 2026-12-13T18:20:49Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_

## Round 4 fixer pass

**Fixed at:** 2026-12-14
**Source review:** `.planning/phases/147-config-binding/147-REVIEW.md` (round 4, gap-closure plan 147-05, review at `edcac1b8`)
**Iteration:** 2 (the sections above are round 1's fixer pass and are kept as written; the frontmatter counts are round 1's)

**Summary (round 4):**
- Findings in scope: 1
- Fixed: 1
- Skipped: 0

### WR-01 (round 4): A match edit or delete leaves the Import History "Match" column stale; matrix row R-21 understates what it renders

**Files modified:** `frontend/src/features/match/useMatchMutations.ts`, `frontend/src/features/match/useMatchMutations.test.ts`, `.planning/phases/147-config-binding/147-05-CACHE-MATRIX.md`, `.planning/phases/147-config-binding/147-05-SUMMARY.md`
**Commits:** `ee270ecb` (regression test, committed red), `5d8463a6` (hook fix), `60fc76f9` (matrix and SUMMARY corrections)
**Applied fix:**
- `useUpdateMatch` and `useDeleteMatch` each gained one exact-key `queryClient.invalidateQueries({ queryKey: queryKeys.imports.log() })` with a short `147-05 S-10` comment, beside the neighbouring 147-05 lines. `imports.log()` takes no parameters, so no new root was needed.
- Regression test: a sixth observer on `queryKeys.imports.log()` in the existing `147-05` match-delete test (`useMatchMutations.test.ts`), with the same precondition of one call and the same `waitFor` for two calls. The test title and header comment now name the import log. The test covers the delete path only, as the review specified; the `useUpdateMatch` line is the same one-line invalidation and has no test of its own.
- Matrix: R-21 now describes the Match column (opponent and date from the linked match, `import_log.match_id` ON DELETE SET NULL, `—` once the match is deleted); R-21 added to W-02's and W-05's "Readers it changes" and S-10 to their "adds" column; gap row S-10 added citing `5d8463a6` and `ee270ecb`; the "No draft row needed correcting" sentence in the matrix and in `147-05-SUMMARY.md` now says R-21 was corrected by the round-4 review.
- Red-check: the test was committed first (`ee270ecb`) and run against the unfixed hook. It failed as intended: `AssertionError: expected "importLogFn" to be called 2 times, but got 1 times` at `useMatchMutations.test.ts:306`, with the other nine tests in the file passing. After `5d8463a6` the file passes 10/10.

### Verification (round 4)

All gates ran in the **main checkout** (`workflow.use_worktrees` is `false`, so no isolated worktree was created); the numbers are reproducible from `main` at `60fc76f9`.

- `cd frontend && npm run lint`: exit 0, no findings.
- `cd frontend && npm run test`: 53 files, 730 tests, all passed (default parallelism; no flakiness seen, so no `--no-file-parallelism` re-run was needed).
- `cd frontend && npm run build`: exit 0 (type-check and bundle; only the existing chunk-size warning).
- The backend was not touched, so the backend gate does not apply.

---

_Fixed: 2026-12-14_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 2 (round 4)_
