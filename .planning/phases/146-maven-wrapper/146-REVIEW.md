---
phase: 146-maven-wrapper
reviewed: 2026-12-12T22:11:53Z
depth: standard
files_reviewed: 18
files_reviewed_list:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - CLAUDE.md
  - README.md
  - backend/.mvn/wrapper/maven-wrapper.properties
  - backend/Dockerfile
  - backend/README.md
  - backend/mvnw
  - backend/mvnw.cmd
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  - backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java
  - docs/CLOUDFLARE-R2-SETUP.md
  - docs/DB-MIGRATION.md
  - frontend/Dockerfile
  - frontend/package-lock.json
  - scripts/__tests__/failsafe-binding.test.sh
  - scripts/security-scan.sh
  - scripts/seed-demo.sh
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
  necessity: 0
status: issues_found
---

# Phase 146: Code Review Report

**Reviewed:** 2026-12-12T22:11:53Z
**Depth:** standard
**Files Reviewed:** 18
**Status:** issues_found

## Summary

I reviewed the diff `d1b047cb..HEAD` for the 18 files in scope. For the large files I looked only at the parts the scope notes named: the wrapper scripts for whether they match upstream, the `cross-spawn` lockfile entry, and the changed lines of CLAUDE.md.

What I checked and found correct:

- **Wrapper scripts are unmodified upstream.** `backend/mvnw` and `backend/mvnw.cmd` are byte-identical (`cmp`) to `maven-wrapper-distribution-3.3.4-only-script.zip` in the local `~/.m2`. `mvnw` is `100755` in git. No `maven-wrapper.jar` and no `mvnwDebug*` files are committed. `maven-wrapper.properties` is the four-key only-script form, and `mvnw` reads it through `$scriptDir`. That means the `backend/mvnw -f backend/pom.xml` call in `security-scan.sh:150` does pick up the pin from the repo root, as its comment says.
- **Workflows and guard agree.** Both `test-backend` steps run under `defaults.run.working-directory: backend`, so `./mvnw` resolves. `VERIFY_LINE` and the `wf-maven-test-skip` row were changed in the same commit. The corpus `replace-in-line` op uses literal matching (`grep -F` plus `literal_replace_string`), so the `.` and `/` in `./mvnw` are not treated as regex.
- **`cross-spawn` 7.1.2.** The lockfile `integrity` matches `npm view cross-spawn@7.1.2 dist.integrity`. Its dependencies and engines are unchanged. Every dependent range (`^7.0.3`, `^7.0.5`, `^7.0.6`) accepts 7.1.2, and no nested older copy remains.
- **D-11 doc fixes are correct.** `application.yml` sets `spring.profiles.active: local`, and `flyway-core` is on the classpath, so "start the backend once and Flyway applies the schema" is true. The pom has no Flyway Maven plugin.
- **Javadoc claim is correct.** Surefire's default working directory is the pom's basedir, so the `NoDeprecatedMockAnnotationsTest` Javadoc is right that `-f backend/pom.xml` still resolves `src`.
- **Sweep is complete.** A PCRE sweep `(?<![.\w/-])mvn(?!\w)` over the live tree finds only historical narrative: pom comment, guard header, classifier comments, completed todos and PROJECT.md history lines. These are all excluded by D-08.

No blockers. CI run 49031251387 proves the wrapper works on a cold runner and inside the Docker build. One doc defect matters: the README says the wrapper needs only Java, but without `unzip` the wrapper fails with a misleading "compromised download" error. The other three are minor.

Outside the repo, not a finding: the user memory `MEMORY.md` still says "**No Maven wrapper** — use `mvn` directly, NOT `./mvnw`". That now contradicts CLAUDE.md and is loaded every session. 146-CONTEXT "Specific Ideas" schedules it for a hand correction at phase close, so make sure that happens.

## Warnings

### WR-01: README says the wrapper "needs only Java 21". Without `unzip` it fails with a misleading "might be compromised" error

**File:** `README.md:49` (related: `backend/Dockerfile:1-5`, `backend/.mvn/wrapper/maven-wrapper.properties:4`)
**Issue:** The upstream only-script `mvnw` checks `command -v unzip` (mvnw:178-181). If `unzip` is missing, it quietly rewrites `distributionUrl` to `apache-maven-3.9.16-bin.tar.gz`. The pinned `distributionSha256Sum` belongs to the `.zip` only. So on any host or image without `unzip`, the checksum step (mvnw:226-248) fails with `Failed to validate Maven distribution SHA-256, your Maven distribution might be compromised.` That message points at tampering, but the real cause is a missing tool.

The wrapper also needs `sha256sum` or `shasum` while the checksum is pinned (mvnw:232-242), and `curl` or `wget` unless it falls back to Java.

Today every real host has these: macOS, `ubuntu-latest`, and busybox in `eclipse-temurin:21-jdk-alpine`. The risk is a later change of build-stage base, for example to a slimmer or non-busybox JDK image after an arm or base-image problem. That is an accident-class change, and it would show up as a security-looking failure. 146-CONTEXT D-04 shows the trap is easy to miss: it lists busybox `wget`/`tar`/`sha256sum` as the tools to satisfy, but the `tar` path cannot pass the zip pin. Only 146-01-SUMMARY names `unzip` correctly.

**Fix:** This is a docs-only fix and needs no test.
```markdown
- **Maven** — not needed: the backend ships the Maven wrapper (`backend/mvnw`), which downloads the
  Maven version pinned in `backend/.mvn/wrapper/maven-wrapper.properties` on first run. It needs
  Java 21, `curl` or `wget`, `unzip`, and `sha256sum` or `shasum` (all present on macOS and most
  Linux hosts). Without `unzip` the wrapper switches to the `.tar.gz` and fails the zip's pinned
  sha256 with a "might be compromised" message: install `unzip`, the download is not tampered.
```
Add a one-line comment above `RUN ./mvnw --version` in `backend/Dockerfile`, such as `# mvnw needs unzip (busybox provides it here); without it the zip-only sha256 pin fails.`, so a later change of base image sees the dependency.

## Info

### IN-01: `VERIFY_CMD` is a dead constant, and its comment says the suite asserts on it

**File:** `scripts/__tests__/failsafe-binding.test.sh:139-141`
**Issue:** Nothing in `scripts/` or `.github/` references `readonly VERIFY_CMD='./mvnw --batch-mode verify'` (`grep -rn VERIFY_CMD` hits only line 141). It has been dead since 84-09 (`3234c349`) moved the verdicts to `yq` and `VERIFY_LINE`/`ALLOWED_RUN_BODY`. Its comment still reads "this suite asserts ON that string" and "Kept in ONE place so the literal appears once". Both are false: the literal now appears in `VERIFY_CMD`, `VERIFY_LINE` and the `wf-maven-test-skip` row. This phase edited the line because 146-CONTEXT listed `VERIFY_CMD` as "text they pin". That is the misreading the stale comment invites. The defect predates this phase, but this phase touched it, and rule 2(b) treats a known-wrong comment as a cheap fix.
**Fix:** Delete lines 139-141, the constant and its comment. Nothing reads it, and no verdict function is touched. If you would rather keep the line, reword the comment so it says the constant is unused.

### IN-02: The executor allowlist `Bash(./mvnw:*)` does not match the `backend/mvnw …` form the phase documents

**File:** `CLAUDE.md:301` (related: `NoDeprecatedMockAnnotationsTest.java:99`, `scripts/security-scan.sh:150`)
**Issue:** The old `Bash(mvn:*)` matched a Maven call from any working directory. The replacement matches only the `./mvnw` prefix. The phase itself documents `backend/mvnw -f backend/pom.xml …` from the repo root, in the Javadoc and in `security-scan.sh`. Agent shells reset their cwd to the repo root between Bash calls, so a headless executor that uses that form is denied mid-plan. That is the Phase 56 stall this allowlist section exists to prevent. `cd backend && ./mvnw …` still works.
**Fix:** In the documented list, add `Bash(backend/mvnw:*)` next to `Bash(./mvnw:*)`. D-10's "don't keep both" was about the system `mvn` entry, not about this second wrapper path. Alternatively, add one clause telling executors to always use `cd backend && ./mvnw`.

### IN-03: The new `backend/.mvn/` directory is also where `maven.config` is read from. Record it as a named residual, not a guard

**File:** `CLAUDE.md:149-160` (the "What this guard structurally cannot cover" list); `backend/.mvn/`
**Issue:** Maven 3.9 reads `${basedir}/.mvn/maven.config` as default CLI arguments, and `bin/mvn` finds `.mvn` through `-f` or the cwd. A `-DskipTests`/`-DskipITs` line added there for faster local builds would apply to CI's pinned `./mvnw --batch-mode verify` too. Failsafe would then skip before it scans, so `failIfNoTests` never fires. The guard closes the env twin of this route (MAVEN_ARGS/MAVEN_OPTS via WF-ENV-CLOSED) but reads no file under `.mvn/`.

This phase did not create the route, because Maven read that path before too. But it created the directory, which makes the file an obvious next step. Under rule 1 it is borderline accident-class (a local speed tweak that leaks into CI). Under rule 2(a) it is a hardening proposal, not a defect, so **no guard should be built**.
**Fix:** Record it as a NAMED RESIDUAL in the phase's REVIEW-DISPOSITION. Optionally add a fourth item to CLAUDE.md's "cannot cover" list: "`backend/.mvn/maven.config` / `jvm.config` are read by every `./mvnw` call including CI's; a skip flag there un-gates the ITs exactly like one on the command line." That is a one-sentence docs change with no check attached.

---

_Reviewed: 2026-12-12T22:11:53Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
