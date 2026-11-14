---
phase: 136-publish-cleanup-done-docs
reviewed: 2026-11-14T00:00:00Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - CLAUDE.md
  - docs/DB-MIGRATION.md
  - frontend/Dockerfile
  - scripts/__tests__/db-migration.integration.test.sh
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
  necessity: 0
status: issues_found
---

# Phase 136: Code Review Report

**Reviewed:** 2026-11-14
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

Scope is the Phase 136 diff (diff base to HEAD) of the six files: the new `Install PostgreSQL 16 client`
step in `test-scripts` of both workflows (plan 136-06), the libxslt upgrade replacing the brotli-libs/curl/libcurl
upgrade in `frontend/Dockerfile` (136-06), the client-major-16 prerequisite and `transaction_timeout`
troubleshooting entry in `docs/DB-MIGRATION.md` (136-06), the preflight hint in the DB-migration IT (136-06),
and the `## Git history: rewritten in v6.2` section in `CLAUDE.md` (136-05).

Checked and sound:

- The workflow step is byte-identical in both workflows' `test-scripts` jobs. `$GITHUB_PATH` prepends
  `/usr/lib/postgresql/16/bin` ahead of the `/usr/bin` pg_wrapper (which would otherwise pick the newest
  installed major), the DB-migration IT does not reset `PATH`, and the exporters call bare `pg_dump`, so the
  16 client is what the IT exercises. The following "Verify psql, pg_dump and yq" step already prints both
  client versions (the 136-06 SUMMARY's R2 claim holds). The phase's second dispatch on the fixed head went
  green on all five jobs (136-02 SUMMARY), which is the real-runner proof.
- The troubleshooting entry's "target is left empty" claim matches the importers: each runs the TRUNCATE
  and the `psql -f` load as two separate `psql` invocations with no `--single-transaction`
  (`scripts/db-import-local.sh:37-39`, `db-import-railway.sh:59-61`, `db-import-cloudsql.sh:90-92`).
- Every commit SHA cited in `CLAUDE.md` resolves in the rewritten history; the untracked `local/` paths in the
  new section are gitignored and skipped by the doc-link gate by design; the cited pending todo exists.

One warning: dropping the brotli-libs/curl/libcurl upgrade line is safe only for a build that pulls a fresh
`nginx:alpine`, and the local deploy script does not pull. Three info items are prose accuracy and one
hardening candidate that calibration rule 2(a) routes to a named residual rather than a fix.

## Warnings

### WR-01: Dropped brotli-libs/curl upgrade reopens two HIGH CVEs on any build from a stale cached `nginx:alpine` (local deploy path)

**File:** `frontend/Dockerfile:17-19` (with `scripts/deploy-cloudrun.sh:94,126`)
**Issue:** The removed line upgraded `brotli-libs curl libcurl` unconditionally inside the image build, so the
fixed versions landed whatever `nginx:alpine` the builder had cached. Its drop condition ("once nginx:alpine
ships ...") was judged against a freshly pulled base: `scripts/security-scan.sh:162,165` builds with `--pull`,
and the GitHub-hosted deploy runner has no cache. `scripts/deploy-cloudrun.sh`, the documented local deploy
route (`docs/CLOUD-RUN-COST.md`, `docs/CLOUD-RUN-SETUP.md`), runs `docker build` without `--pull`, and Docker
then uses the local `nginx:alpine` if one is present without checking the registry. An operator whose cached
base predates the brotli-libs 1.2.1-r0 / curl 8.23.0-r0 base now deploys a frontend image carrying both HIGH
CVEs again, and the security-scan gate cannot see it because it scans a different (pulled) image. This is a
regression of shipped image content introduced by this phase, reachable by accident (an old cache), not by a
deliberate edit, so it is a rule 2(b) defect.
**Fix:** Make the local deploy pull the base the same way the scan does: add `--pull` to both builds in
`scripts/deploy-cloudrun.sh` (one flag each), which also makes every future "drop this line" decision in the
Dockerfile hold for that path:
```bash
docker build --pull --platform linux/amd64 -t "${REPO}/backend:latest" backend/
docker build --pull --platform linux/amd64 --build-arg ... -t "${REPO}/frontend:latest" frontend/
```
(Alternative: keep `brotli-libs curl libcurl` in the `apk upgrade` list next to `libxslt`; it is a no-op on a
fresh base. `--pull` is preferred because it fixes the class, not these three packages.) The regression check is
building with a deliberately old `nginx:alpine` tag retagged as `nginx:alpine` locally and confirming the deploy
build replaces it.

## Info

### IN-01: CLAUDE.md calls the v6.2 force-push the "single exception" to a "never force" policy the file does not state, and the push policy already allows forced tag moves

**File:** `CLAUDE.md:819-820`
**Issue:** The new section says the force-push "is the single exception to 'only push main + tags, never
force'". CLAUDE.md's only statement of the push policy (`CLAUDE.md:302`) reads "only push main + tags", with
no "never force"; the quoted policy is not in the repo. The operator's push-policy note also prescribes a
forced push of a moved version tag at milestone close when the tag has fallen behind, so "single exception"
is not accurate either. A known-wrong sentence in a live doc is a cheap prose fix under rule 2(b).
**Fix:** Reword to what is true, e.g. "It is the only time `main` was force-pushed; every push of `main` since
is an ordinary fast-forward." Do not quote a policy string CLAUDE.md does not carry.

### IN-02: CLAUDE.md's DB-migration test bullet still lists only "`psql`/`pg_dump` on PATH" as the client prerequisite

**File:** `CLAUDE.md:209`
**Issue:** This phase established that the IT needs the major-16 client (`docs/DB-MIGRATION.md:61-63`, the IT's
own comment at `scripts/__tests__/db-migration.integration.test.sh:57-58`, both workflows' new step). The
CLAUDE.md bullet, which is the one a developer reads before running the suite locally, still says only
"Requires Docker running plus `psql`/`pg_dump` on PATH". A developer whose PATH resolves a 17+ client gets
the same mass failure CI hit (23 failed in the red run), with no pointer to the cause. Cheap prose fix.
**Fix:** "Requires Docker running plus the major-16 `psql`/`pg_dump` on PATH (a newer `pg_dump` writes a dump
the `postgres:16` container rejects; see `docs/DB-MIGRATION.md`)".

### IN-03: The IT preflight states "the client major must be 16" but checks only presence (rule 2(a) candidate, record as a named residual)

**File:** `scripts/__tests__/db-migration.integration.test.sh:57-65`
**Issue:** The new comment states a requirement the preflight below it does not enforce: with a 17+ client the
suite proceeds and fails across the board instead of stopping with the version hint. The trigger is
accident-class (an unversioned `brew install postgresql`, a runner-image bump, which is exactly what produced
the red run), so rule 1 does not screen it out, but it is a new check, not a defect in an existing one: it
falls under rule 2(a). The 136-06 SUMMARY's residuals R1 (scripts) and R2 (CI step) do not name this location.
**Fix:** No code change required this phase. Record as a named residual alongside R1/R2 ("IT preflight does not
assert the client major; the suite reds loudly and the CI step prints the versions"). If later approved, the
check is two lines: compare `pg_dump --version | grep -oE '[0-9]+' | head -1` against 16 and exit 1 with the
existing hint.

---

_Reviewed: 2026-11-14_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
