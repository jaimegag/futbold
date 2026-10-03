---
phase: 113-readme-claude-md-docs-refresh
reviewed: 2026-10-01T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - README.md
  - CLAUDE.md
findings:
  critical: 0
  warning: 5
  info: 3
  total: 8
status: issues_found
---

# Phase 113: Code Review Report

**Reviewed:** 2026-10-01
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

The review covered the `cff3aaec..HEAD` diff of `README.md` and `CLAUDE.md`. Every changed claim was checked against the source. Most of the new product text holds up:

- 16 position codes. `frontend/src/types/player.ts:5` and `Position.java` agree.
- The `1 (3) : 1 (2)` penalty format comes from `formatMatchScore` in `types/match.ts:42`.
- The timeline is in minute order and has a substitutions toggle (`MatchEventsSection.tsx:42`).
- The Stats/Card/Pitch tabs exist (`PlayerDetailPage.tsx:156-158`), and `?token=` is read from the search params.
- The Get Link dialog offers a QR download (`GetLinkDialog.tsx`).
- `html-to-image` handles card export.
- The viewer role is gated: `SecurityConfig` only lets MANAGER write, and `/import` sits behind `ManagerRoute`.
- R2 falls back to local storage (`StorageConfig.java`).
- V10–V15 create no tables.
- The gsd-core URL and the npm name match what the installed 1.15.0 references.
- Every linked file exists and is tracked. `doc-links.test.sh` passes 6/6.

The defects are all in the new **Testing** section and the **Prerequisites** line. The worst is that the README says its frontend command is "the suites CI runs", but the CI type-check step checks zero files. So the README's command is stricter than CI, and a reader is led to believe CI checks types when its test job does not. The backend command block is also broken when pasted, and the scripts loop hides failures behind its exit code.

## Warnings

### WR-01: "These are the suites CI runs" is false for the frontend — CI's type-check step checks zero files

**File:** `README.md:131`, `README.md:136-139`, `README.md:158`
**Issue:** The README says its frontend command is what CI runs, and that `build` is the type-check. CI does not run `npm run build`. Both workflows run `npx tsc --noEmit` (`.github/workflows/ci-cloudrun.yml:68`, `.github/workflows/ci-railway.yml:68`). `frontend/tsconfig.json` is a solution-style config with `"files": []` and only `references`, and `tsc --noEmit` without `-b` does not follow references. Reproduced locally:

```
$ cd frontend && npx tsc --noEmit --listFiles | wc -l
       0        # exit 0
```

So the `test-frontend` "Type-check" step checks nothing. A type error passes all three test jobs and is only caught later, when the deploy job builds the Docker image (`frontend/Dockerfile:14`, `RUN npm run build`). That is after the "deploy only when all three pass" gate the README describes at line 158. The new README text makes CI sound equivalent to the local command when it is weaker. The pre-existing CLAUDE.md "type-check → lint → unit tests" wording has the same problem, but it is outside this diff.
**Fix:** Correct the docs now, and fix the underlying CI defect in the workflows. The workflows are outside this review's scope, but the defect is real and is a one-line change in each file:
```yaml
      - name: Type-check
        run: npx tsc -b --noEmit   # or: npx tsc -p tsconfig.app.json --noEmit
```
Until that lands, README line 131 should not say the local command "is" what CI runs. One option: "`build` runs the full type-check (`tsc -b`); CI's own type-check step is currently weaker — see …".

### WR-02: The Backend code block fails when pasted — the second `cd backend` runs from inside `backend/`

**File:** `README.md:143-146`
**Issue:** The block is
```bash
cd backend && mvn -B test
cd backend && mvn -B verify
```
If a reader pastes both lines into one shell, line 1 leaves the shell in `backend/`. Line 2's `cd backend` then fails with "no such file or directory", the `&&` short-circuits, and `mvn -B verify` never runs. The integration-test suite, which is the one the prose says "needs Docker", is silently skipped, and the first command's green output stays on screen.
**Fix:** Pick one of these:
```bash
cd backend
mvn -B test     # unit tests only, no Docker
mvn -B verify   # adds the Testcontainers ITs; needs Docker running
```
Or wrap each line in a subshell: `(cd backend && mvn -B test)`.

### WR-03: The Scripts loop reports only the last suite's exit status — any earlier failure is hidden

**File:** `README.md:153`
**Issue:** The exit status of `for t in scripts/__tests__/*.test.sh; do bash "$t"; done` is the status of the last iteration only. Alphabetically that is `seed-demo.test.sh`. If `failsafe-binding.test.sh` goes red, for example because mikefarah `yq` is missing (it is RED on absence by design), the loop still exits 0 as long as `seed-demo` passes. Anyone or anything checking `$?` sees green. CI runs each suite as its own step, so this loop is not "the suites CI runs" in the sense of failing the same way. `db-migration.integration.test.sh` also prints `SKIPPED` and exits 0 when Docker is down, which makes a green loop even less informative.
**Fix:**
```bash
rc=0; for t in scripts/__tests__/*.test.sh; do bash "$t" || { echo "FAILED: $t"; rc=1; }; done; exit $rc
```
Or keep the simple loop and add the line "check each suite's own Results line; the loop's exit code reflects only the last suite."

### WR-04: The "Node.js 20.19+" floor is wrong for Node 22.0–22.12 and 23.x, and its floor is an EOL line

**File:** `README.md:48`
**Issue:** "20.19+" tells the reader that any later version works. The installed engine constraints say otherwise:
- `vite` needs `^20.19.0 || >=22.12.0`.
- `@vitejs/plugin-react` needs the same.
- `jsdom` needs `^20.19.0 || ^22.13.0 || >=24.0.0`.
- `vitest` needs `^20.0.0 || ^22.0.0 || >=24.0.0`.

So Node 22.0–22.12 fails the Vite and/or jsdom range, and Node 23.x fails the jsdom and vitest ranges. Both fall inside "20.19+". The floor is also not just "required by Vite 7": jsdom, which the test suite uses, is the stricter constraint on 22.x. Node 20 reached end-of-life in April 2026, while CI (`node-version: '24'`) and `frontend/Dockerfile:1` (`node:24-alpine`) both use 24. D-18 chose 20.19+, but that decision recorded only the Vite floor, not the 22.x/23.x gaps.
**Fix:** `- **Node.js 20.19+ or 22.13+** (24 recommended, matching CI and the Docker image; Node 23 is not supported) — [nvm](…) or direct install`

### WR-05: The R2 runbook link presents R2 as optional with no warning that container-local photos are lost on redeploy

**File:** `README.md:166`
**Issue:** "without it the backend keeps photos on the local filesystem" is true (`StorageConfig.java`), but it sits in the production Deploy overview. On Cloud Run and Railway, that filesystem is the container's ephemeral disk. Every redeploy or new revision wipes uploaded photos. `docs/CLOUDFLARE-R2-SETUP.md:121` itself calls it "the container's ephemeral filesystem". `docs/CLOUD-RUN-SETUP.md:140-144` marks every `R2_*` var as "optional", so nothing on the README's path warns a deployer before photos disappear. Read in the deploy context, the new sentence makes skipping R2 look harmless.
**Fix:** "— store uploaded player photos in Cloudflare R2. Without it the backend writes photos to the container's local filesystem, which is fine for local dev but is wiped on every Cloud Run/Railway redeploy."

## Info

### IN-01: The Stats bullet understates the filter — it is multi-select, not "a tournament, a season"

**File:** `README.md:18`
**Issue:** `StatsPage.tsx:101-125` uses `MultiSelectDropdown` for both seasons and tournaments, and the empty state reads "Select one or more tournaments (or seasons)". The singular wording undersells a feature rather than misdescribing one.
**Fix:** "…for one or more tournaments, one or more seasons, or all time…"

### IN-02: "export and import data between Railway, Cloud SQL, and a local Postgres" implies local can be a source

**File:** `README.md:165`
**Issue:** `docs/DB-MIGRATION.md:4` says "local is always an import-only target", and no `scripts/db-export-local.sh` exists. "Between" reads as bidirectional for all three targets.
**Fix:** "— copy data between Railway and Cloud SQL, or from either into a local Postgres."

### IN-03: The CLAUDE.md migration sentence omits V13's backfill and hard-codes a figure that will go stale

**File:** `CLAUDE.md:723`
**Issue:** The parenthetical names "V14's position-code rename" as the only data change in V10–V15. V13 also rewrites data (`UPDATE tournaments SET squad_size = 7`). The table claim ("add none") is correct. Separately, "so V16 is the next migration" will go stale with the next migration, and nothing guards it. The MEMORY note "next is V13" shows this exact pattern drifting before.
**Fix:** Either drop "so V16 is the next migration" and point to `ls backend/src/main/resources/db/migration/`, or keep it and mention V13's backfill: "(columns, constraints, an index, V13's `squad_size` backfill and V14's position-code rename)".

---

_Reviewed: 2026-10-01_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
