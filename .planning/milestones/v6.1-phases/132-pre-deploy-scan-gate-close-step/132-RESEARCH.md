# Phase 132: Pre-Deploy Scan Gate & Close Step - Research

**Researched:** 2026-10-29
**Domain:** trivy 0.76.1 as a CI deploy gate (GitHub Actions + one shared bash script), `.trivyignore.yaml` scoping, failsafe-binding / ci-wiring guard compatibility, CLAUDE.md close procedure
**Confidence:** HIGH (nearly every claim below was run against the real tool or read from the real file this session)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Threshold & exceptions**
- **D-01:** The gate is red on any **HIGH or CRITICAL finding with a fix available**: `--severity HIGH,CRITICAL --ignore-unfixed`, vuln scanner only (`--scanners vuln`, as Phase 129 D-03). No-fix-upstream findings never block a deploy; they are seen at the milestone-close scan.
- **D-02:** Triaged not-affected findings are let through by a committed **`.trivyignore.yaml`** (trivy's YAML ignore format), one entry per finding, each **scoped to its CVE ID and the package** (purl/paths, so the same CVE in a different package, or a new CVE in the same package, still goes red), with a `statement` carrying the not-affected reason. Seed entries are the three findings above, reasons taken from `130-RESCAN.md` and `131-RESCAN.md` (summarised, not re-derived). Researcher confirms the exact scoping keys trivy 0.76.1 honours for Maven (pom and jar) and npm findings, and that one entry covers webmvc in both the pom and the image target.
- **D-03:** Ignore entries carry **no expiry** (`expired_at` not used). Deploys must never go red because a date passed with nothing changed; the milestone-close scan (D-11) re-reviews every entry instead.
- **D-04:** The lockfile target **includes dev dependencies** (`--include-dev-deps`), matching how Phases 129-131 scanned and triaged; dev tooling runs on the CI runner. The dev zod copy is one ignore entry.

**What the gate scans**
- **D-05:** Four targets, same as the Phase 129-131 records: `backend/pom.xml` (never `backend/`, so stale `target/`/`uploads/` jars are not walked), `frontend/package-lock.json` (never `frontend/`), and the backend and frontend images built from the repo Dockerfiles.
- **D-06:** The scan job **builds its own images** (`docker build --pull`, neutral local tags, never pushed) and scans them; the `deploy` job keeps building and pushing as today. The accepted gap is a floating base republished in the minutes between the two builds. The frontend image's build args only change the bundle, not packages, so the scan job need not carry the `VITE_*` vars.
- **D-07:** trivy is installed by **downloading the pinned 0.76.1 release tarball and verifying its sha256** before running it. No third-party trivy action (aquasecurity's actions had tags hijacked in a 2026 supply-chain incident). The pinned version and digest live in one place (the D-10 script). - **Reversibility:** reversible - a version bump is a two-value edit.
- **D-08:** The vulnerability DB and Java DB are **downloaded fresh on every run, no cache**. A failed DB fetch fails the job, never skips it, and the job output says which of "found something at the threshold" and "could not run (scanner/DB error)" happened (roadmap scope note). Researcher confirms how to separate the two (e.g. a distinct `--exit-code` for findings vs trivy's error exit).

**Railway parity**
- **D-09:** **The same scan job goes into `ci-railway.yml`**, and its `deploy` needs it, keeping the "identical job set, a restart needs no repo change" promise in CLAUDE.md. `failsafe-binding`'s rule that `deploy.needs` equals the set of all other jobs then stays green in both workflows by construction. CLAUDE.md wording that names the job set (`test-backend` / `test-frontend` / `test-scripts`) is updated to include the scan job.

**Close step & posture line**
- **D-10:** One shared script, **`scripts/security-scan.sh`**, holds the trivy pin and checksum, the four targets, the threshold and the ignore file. The CI job and the milestone-close step both run it, so a local pass means the same as a CI pass. It is not a `*.test.sh`, so `ci-wiring.test.sh`'s on-disk suite-set check is unaffected; no new test suite is written for it (calibration rule 5 - the CI job fails loudly).
- **D-11:** At milestone close the script is run locally; **a red scan blocks the close** until each finding is fixed or triaged into `.trivyignore.yaml` with a reason (rule 2(b)), and every existing ignore entry is re-reviewed against current code (removed if the fix is now reachable within the current majors). The step goes into CLAUDE.md's "Close procedure" with the command, this pass condition and where the result is recorded (MILESTONES.md, D-12).
- **D-12:** Each MILESTONES.md entry carries **one posture line**, counts plus versions, e.g. `**Security posture:** trivy 0.76.1, DB 2026-10-29 - 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 2 unfixed HIGH/CRITICAL`. No JSON is committed at close, and nothing new lands at the top level of `.planning/`, so no classification row is needed (close procedure step 6). MILESTONES.md states the line is required per entry; v6.1's entry is the first to carry it.

### Claude's Discretion
- The one-time red-check method for success criterion 2 (e.g. a scratch copy with the webmvc ignore entry removed, or a target carrying a known fixable HIGH), done locally and recorded in the plan SUMMARY. Not a committed guard.
- Step layout inside the scan job, job name, whether the four targets run as one script call or four steps, and runner disk/time handling for two image builds.
- Whether the script prints a short summary table per target on red.
- Exact wording of the CLAUDE.md step and the MILESTONES.md rule text.

### Deferred Ideas (OUT OF SCOPE)
- trivy secret and misconfig scanners (Dockerfile non-root `USER` etc.) - carried from Phase 129, later milestone.
- Deploying the exact scanned image bytes (artifact hand-off between jobs) - considered, rejected for D-06; revisit only if base drift between builds ever bites.
- Reviewed todos not folded: `2026-10-28-confirm-railway-billing-shows-no-plan.md`, `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| SEC-02 | A trivy job in `ci-cloudrun.yml` runs on every deploy run and `deploy` needs it; fails at a threshold settled in discuss; Railway parity decided | Verified command lines and exit-code split (Standard Stack, Code Examples), `.trivyignore.yaml` scoping (Pattern 2), guard-compatible job shape and the two failsafe-binding corpus edits (Pattern 3, Pitfalls 1-2), Maven cache warm-up (Pitfall 3), install pin and digests (Standard Stack) |
| SEC-03 | The milestone-close procedure includes a scan step, and each milestone's MILESTONES.md entry records its security posture | Close-procedure placement and numbering constraints, archive-policy / doc-links read set, MILESTONES.md insertion behaviour (Pattern 4, Pitfalls 5-6) |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- **Calibration rules 1, 2, 5 bound this phase.** One developer, one manager user. Guard against accidents, not owner sabotage (1). New guards: one gap-closure round, then named residuals; found defects are fixed by default (2). No checker for the checker: the CI job failing loudly is the test (5). **No new `*.test.sh` for `security-scan.sh`**, no static assertion on the threshold's shape.
- **Test-guard maintenance is in scope, new guards are not.** The two `failsafe-binding.test.sh` corpus records that hard-code the `needs:` literal must be updated in the same commit as the workflow edit (Pitfall 1). This is keeping an existing guard honest, not a new guard or a new corpus id.
- **`workflow_dispatch` runs the REMOTE workflow** (memory): push `main` first, then dispatch; a green dispatch also deploys to production. Push policy: the interactive session pushes `main` itself.
- **Doc-link gate:** `scripts/security-scan.sh` is a path cited in a live doc and must exist in a clean checkout (commit it before running the suite). `.trivyignore.yaml` at the repo root is not matched by the suite's `PATH_PREFIX_RE` and is never checked. Run `doc-links.test.sh` in a throwaway worktree, not the working tree.
- **Temp files:** scratch goes to the session scratchpad or `local/`, never the repo root; clean up what you create.
- **Frontend gate** (`npm run lint && npm run test && npm run build`) is only required if the phase touches `frontend/`. It does not.
- **Close procedure step numbers 1-7 are cited elsewhere** (CLAUDE.md lines 260 and 288, ROADMAP lines 337 and 496). Do not renumber them (Pattern 4).
- **Never `export` env that changes behaviour; one-shot prefixes only** (`VITE_*`/`SPRING_*` lesson). The red-check commands below use one-shot prefixes.

## Summary

Everything the plan depends on was run against the real tool in this session. trivy 0.76.1 is installed locally (Homebrew, arm64) and matches the pin. A single `.trivyignore.yaml` entry with a version-pinned maven purl suppresses the webmvc finding in **both** the `pom.xml` target and the backend image's jar target, because trivy matches `id` AND `paths` AND `purls`, where an empty `paths` matches everything and the purl is compared on type, namespace, name and (if given) version only. The file is **not** auto-discovered: `--ignorefile .trivyignore.yaml` must be passed. A missing `--ignorefile` path is a fatal exit 1, not a silent no-op.

The findings-versus-error split is clean. With `--exit-code 2`, trivy exits 0 for clean, 2 for findings, and 1 for every fatal error observed: empty-cache DB download failure, `--skip-db-update` on a first run, unreachable Java DB during a jar scan, a missing image, a missing target file, a missing or malformed ignore file. A stale cache with a failing refresh is also fatal (exit 1). The script therefore needs no output parsing to tell "found" from "could not run".

Three things the CONTEXT did not anticipate change the plan. (1) **A cold runner has no `~/.m2`, and trivy's pom analyzer fetches parent and BOM POMs from Maven Central, which rate-limited it with HTTP 429 in this session; with the network blocked it exits 0 after scanning 11 of 180 packages (fail-open).** The scan job needs a Maven cache warm-up (`mvn dependency:resolve`, 55 s cold, 194 MB) before the pom target. (2) **Two `failsafe-binding.test.sh` corpus records hard-code `needs: [test-backend, test-frontend, test-scripts]`; adding the job turns them inert and the suite red (29 passed, 2 failed) until their anchors are updated; with that two-record edit it is 31 passed, 0 failed.** (3) **On the 2026-10-29 vulnerability DB, CVE-2023-54404 is no longer reported for zod 3.25.76**; the older 2026-10-28 DB still reports it. Both webmvc CVEs are live on both DBs.

**Primary recommendation:** Write `scripts/security-scan.sh` as install-and-verify trivy, download both DBs, warm Maven, build two images, run four `trivy` calls with `--exit-code 2 --ignorefile .trivyignore.yaml`, and map exit 0/2/other to "clean" / "FOUND" / "COULD NOT RUN" with distinct banners and script exit codes. Add a five-line `security-scan` job (checkout, setup-java, run script) to both workflows, put it in `deploy.needs` on one line, and update the two corpus records.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Deploy gate decision (red scan blocks deploy) | CI (GitHub Actions job graph) | - | `deploy.needs` is the only mechanism; failsafe-binding already pins it |
| Scan logic (install, DB, targets, threshold, ignore file) | Repo script (`scripts/security-scan.sh`) | CI job (thin caller) | One place, so local close-step pass equals CI pass (D-10) |
| Triage record (accepted not-affected findings) | Repo file (`.trivyignore.yaml`) | MILESTONES.md (count only) | Committed, reviewable, scoped by CVE + purl |
| Image build for scanning | CI runner Docker daemon | Local Docker Desktop | D-06: scan job builds its own neutral-tag images, never pushed |
| Vulnerability data | trivy DB + Java DB from OCI registries, fetched per run | - | D-08: no cache |
| Posture record | MILESTONES.md entry line | CLAUDE.md close step (the procedure) | D-12 |

## Standard Stack

### Core
| Tool | Version | Purpose | Why Standard |
|------|---------|---------|--------------|
| trivy | 0.76.1 | `trivy fs` (pom, lockfile) and `trivy image` scans | Already the tool of Phases 129-131; local install is 0.76.1 `[VERIFIED: trivy --version]` |
| bash script `scripts/security-scan.sh` | n/a | Orchestrates the four scans | D-10 |
| `.trivyignore.yaml` (repo root) | trivy YAML ignore format (marked experimental in docs) | Scoped not-affected exceptions | D-02 |
| Maven (`mvn dependency:resolve`) | runner has Maven 3.10.0; local 3.9.9 | Warms `~/.m2` so trivy's pom analyzer never calls Maven Central | Pitfall 3 |
| `actions/setup-java@v5`, `actions/checkout@v5` | already pinned in both workflows | JDK 21 + `cache: maven`, same as `test-backend` | Reuse of existing pins `[VERIFIED: .github/workflows/ci-cloudrun.yml:15-21]` |

### Pinned release assets (D-07)

Release `v0.76.1`, published 2026-10-21 `[VERIFIED: gh api repos/aquasecurity/trivy/releases/tags/v0.76.1]`.

| Asset | URL | sha256 | How verified |
|-------|-----|--------|--------------|
| Linux x86_64 (CI runner) | `https://github.com/aquasecurity/trivy/releases/download/v0.76.1/trivy_0.76.1_Linux-64bit.tar.gz` | `c7cbe3137fb8a48a17574bede3dd6beb16742d1e9772929940fc90082c39d9c0` | In `trivy_0.76.1_checksums.txt`, in the GitHub asset `digest` field, AND I downloaded the tarball and `shasum -a 256` matched `[VERIFIED]` |
| macOS arm64 (local close step) | `https://github.com/aquasecurity/trivy/releases/download/v0.76.1/trivy_0.76.1_macOS-ARM64.tar.gz` | `11a9b6cd2752011b54f01ea4bd0dbfa9f0c41dc6538d5a3f9d23955f471bf4e5` | Same three sources, downloaded and hashed `[VERIFIED]` |
| macOS x86_64 (optional) | `.../trivy_0.76.1_macOS-64bit.tar.gz` | `7aa762eacd582052d053b62dcf972a1ab058abe39a57ccae234ed8894945b6b7` | From `trivy_0.76.1_checksums.txt` only, tarball not downloaded `[CITED: github.com/aquasecurity/trivy/releases/download/v0.76.1/trivy_0.76.1_checksums.txt]` |

The checksums file itself is `trivy_0.76.1_checksums.txt`; its own GitHub digest is `sha256:885debc41b570179e81af560e5f393a66be29b9ff8c52915674f3eb2304c535d` and a `trivy_0.76.1_checksums.txt.sigstore.json` exists. Verifying the sigstore bundle (cosign) is **not** recommended here: the pin lives in the repo, so the digest is the trust anchor; cosign adds a tool dependency for no extra protection against a repo-owner edit (calibration rule 1).

The tarball contains the single binary `trivy` at its root plus `LICENSE`, `README.md` and `contrib/*.tpl` `[VERIFIED: tar -tzf]`. Extract with `tar -xzf <tgz> -C <dir> trivy`.

**Local vs CI trivy:** the script should use `trivy` from `PATH` when `trivy --version` reports exactly `Version: 0.76.1`, and otherwise download the pinned tarball for `Linux-x86_64` or `Darwin-arm64` and fail "could not run" on any other platform. The Ubuntu 24.04 runner image `20261026.354.1` ships no trivy `[VERIFIED: raw.githubusercontent.com/actions/runner-images Ubuntu2404-Readme.md, no trivy line]`, so CI always downloads and checks the digest. `ubuntu-latest` moves to Ubuntu 26.04 "in November 2026" per the same README's announcement; the trivy Linux binary is a static Go build, so this is low risk `[ASSUMED: static]`.

### Supporting
| Tool | Version | Purpose | When to Use |
|------|---------|---------|-------------|
| `sha256sum` / `shasum -a 256` | coreutils / macOS | Digest check | Script picks whichever exists (macOS has both `/sbin/sha256sum` and `/usr/bin/shasum` here) |
| `jq` (runner 1.7, local present) | optional | Only if the script prints posture counts from JSON | Optional (Code Examples, "posture summary") |
| `curl -fsSL` | runner 8.5.0 | Download tarball | Always |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `mvn dependency:resolve` warm-up | `actions/cache` on `~/.m2` only | Cache miss still hits Central and the 429; warm-up is deterministic |
| Pinned tarball | `aquasecurity/trivy-action` | Rejected by D-07 (hijacked tags) |
| Script-decided gate via jq over JSON | trivy `--exit-code 2` | jq is more robust to a Go panic (which also exits 2) but loses trivy's table on red; use the exit code (Pitfall 7) |

**Installation:** no package-manager installs. trivy is a release binary (see above).

## Package Legitimacy Audit

No npm, PyPI or crates packages are installed by this phase, so `gsd-tools query package-legitimacy check` has nothing to check. The one external binary is trivy, pinned by version and sha256 against three agreeing sources (above). `actions/checkout@v5` and `actions/setup-java@v5` are already pinned in the repo's workflows and are not new.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| trivy 0.76.1 release tarball | GitHub Releases | release 2026-10-21 | n/a | github.com/aquasecurity/trivy | n/a (binary, digest-pinned) | Approved |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
workflow_dispatch (Cloud Run CI/CD or Railway CI/CD)
        |
        +--> test-backend ----+
        +--> test-frontend ---+--(all must be green)--> deploy (unchanged: build, push, gcloud run deploy)
        +--> test-scripts ----+
        +--> security-scan ---+        (NEW, parallel with the test jobs)
                 |
                 | checkout -> setup-java 21 (+maven cache) -> bash scripts/security-scan.sh
                 v
   scripts/security-scan.sh  (runs identically on a laptop at milestone close)
     1. trivy on PATH == 0.76.1 ?  --no--> download pinned tarball, sha256 check  --bad--> COULD NOT RUN (exit 2)
     2. trivy image --download-db-only ; --download-java-db-only   --fail--> COULD NOT RUN
     3. mvn -B -q -f backend/pom.xml dependency:resolve            --fail--> COULD NOT RUN
     4. docker build --pull backend -> futbold-scan-backend:scan ; same for frontend  --fail--> COULD NOT RUN
     5. four scans, each: --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed
                              --ignorefile .trivyignore.yaml --skip-db-update --skip-java-db-update --exit-code 2
           fs    backend/pom.xml
           fs    --include-dev-deps frontend/package-lock.json
           image --image-src docker futbold-scan-backend:scan
           image --image-src docker futbold-scan-frontend:scan
         exit 0 -> clean | exit 2 -> FOUND | any other -> COULD NOT RUN
     6. banner: FOUND (exit 1) / COULD NOT RUN (exit 2) / clean (exit 0); print `trivy --version` (DB dates)
```

### Recommended Project Structure
```
scripts/security-scan.sh      # NEW: pin + digests, four targets, threshold, banners (executable, run with bash)
.trivyignore.yaml             # NEW (repo root): three scoped entries
.github/workflows/ci-cloudrun.yml   # + security-scan job; deploy.needs gains security-scan
.github/workflows/ci-railway.yml    # same job, same needs; header comment updated
scripts/__tests__/failsafe-binding.test.sh  # two corpus records re-anchored (2 lines)
CLAUDE.md                     # job-set wording (line 101) + close-procedure scan step
README.md                     # line 157 "all three suites" wording
.planning/MILESTONES.md       # posture-line rule
```

### Pattern 1: Exit-code split (D-08)

**What:** `--exit-code 2` on every scan; the script maps `0` clean, `2` found, anything else could-not-run, and sets an ERR trap so any other failing command also reads as could-not-run.
**When to use:** always; this is the whole answer to D-08.
**Evidence (all run with trivy 0.76.1):**

| Situation | Exit | Source |
|-----------|------|--------|
| Findings at threshold, `--exit-code 2` | 2 | `[VERIFIED: pom scan, no ignore file]` |
| Clean (ignore entries applied) | 0 | `[VERIFIED]` |
| Empty cache, DB repo unreachable | 1, `FATAL ... failed to download vulnerability DB` | `[VERIFIED]` |
| Empty cache + `--skip-db-update` | 1, `--skip-db-update cannot be specified on the first run` | `[VERIFIED]` |
| Stale cache (past `NextUpdate`, `DownloadedAt` > 1h old) + unreachable repo | 1 (fatal, no silent fallback to the stale DB) | `[VERIFIED]` |
| Java DB unreachable during a jar scan (backend image) | 1, `FATAL ... post analysis error` | `[VERIFIED]` |
| Java DB unreachable during a pom scan | 2 (findings still reported; pom scan does not use the Java DB) | `[VERIFIED]` |
| Missing image / missing target file | 1 | `[VERIFIED]` |
| `--ignorefile` path missing | 1, `ignore file not found` | `[VERIFIED]` |
| Malformed ignore YAML | 1, `filtering error` | `[VERIFIED]` |

Caveat: trivy's own DB freshness check treats a DB downloaded within the last hour as current even if the repo is unreachable (observed: exit 0). Irrelevant in CI (no cache) and acceptable locally (the DB is at most an hour old by trivy's rule).

### Pattern 2: `.trivyignore.yaml` scoping (D-02)

**Facts, from `pkg/result/ignore.go` and `pkg/purl/purl.go` at tag v0.76.1 (read in full this session):**

```go
func (f *IgnoreFindings) Match(id, path string, pkg *packageurl.PackageURL) *IgnoreFinding {
	for _, finding := range *f {
		if id != finding.ID { continue }
		if !matchPath(path, finding.Paths) || !matchPURL(pkg, finding.PURLs) { continue }
```
```go
func (p *PackageURL) Match(target *packageurl.PackageURL) bool {
	...
	case p.Type != target.Type: return false
	case p.Namespace != target.Namespace: return false
	case p.Name != target.Name: return false
	case p.Version != "" && p.Version != target.Version: return false
```
`[VERIFIED: raw.githubusercontent.com/aquasecurity/trivy/v0.76.1/pkg/result/ignore.go and pkg/purl/purl.go]`

- Keys per entry: `id` (required), `purls` (string array), `paths` (glob array, `doublestar`), `expired_at` (not used, D-03), `statement` (not used for filtering). Top-level key is `vulnerabilities:` `[CITED: trivy.dev/docs/latest/configuration/filtering/]`.
- Match = `id` equal AND (`paths` empty OR a glob matches `result.Target` or the package's own path) AND (`purls` empty OR any purl matches). Empty `paths` matches everything. An empty-version purl matches any version; a versioned purl matches that exact version only. Qualifiers and subpath are only compared when the ignore purl names them.
- **Not auto-discovered.** The default `--ignorefile` is `.trivyignore` (plain text). Pass `--ignorefile .trivyignore.yaml` explicitly; trivy picks YAML by the `.yml`/`.yaml` extension `[VERIFIED: trivy image --help, docs]`. Env `TRIVY_IGNOREFILE` also works when the flag is absent `[VERIFIED]`.
- **One entry covers pom and jar.** The `PkgIdentifier.PURL` for webmvc is byte-identical in both targets, and the match ignores the finding's UID and path:

```
pom.xml target (Type pom):  "PURL":"pkg:maven/org.springframework/spring-webmvc@6.2.19"
image Java target (Type jar): "PURL":"pkg:maven/org.springframework/spring-webmvc@6.2.19"  path app/app.jar/BOOT-INF/lib/spring-webmvc-6.2.19.jar
```
`[VERIFIED: 130-trivy-backend-deps.json, 130-trivy-backend-image.json]`. Run live: with the ignore file the pom target and the image `app/app.jar` target both dropped to 0 findings (exit 0); without the webmvc entries both exited 2 with `Total: 2 (HIGH: 0, CRITICAL: 2)`.
- **Do not use `paths` for webmvc.** The two targets have different `Target` strings (`pom.xml` vs `Java`), so a path scope would need two globs for no gain; the purl already identifies the package.
- **zod needs the version pinned.** The lockfile result has `Target: package-lock.json` and no per-package path (`"PkgPath"` null), so the nested `node_modules/shadcn/node_modules/zod` copy cannot be told apart by path. Its purl is `pkg:npm/zod@3.25.76` `[VERIFIED: 131-trivy-frontend-lockfile.json]`. A version-less `pkg:npm/zod` would also mask the runtime copy (top-level 4.6.7, or a regression to a vulnerable 4.x), so **pin `@3.25.76`**.
- **Recommendation: pin the version on all three purls.** A pinned entry only matches the version that was triaged, so a dependency bump forces a deliberate edit (and the D-11 re-review) instead of silently inheriting the exception. Wrong-version check: with `@6.2.18` on 47884 the pom scan still reported CVE-2026-47884 (exit 2) `[VERIFIED]`. Trade-off to name: a Boot patch bump that moves webmvc will red the gate until the entry's version is edited; given webmvc 6.2.19 is the last OSS 6.2.x (6.2.20 is Enterprise-only per `130-RESCAN.md`), that cannot happen before the Boot 4 move.

Verified draft (parses with `yq`, and gave exit 0 on the pom target and, against the 2026-10-28 DB, on the lockfile target):

```yaml
# Triaged not-affected findings that trivy still reports as fixable. Read by scripts/security-scan.sh.
# Each entry is scoped to its CVE id AND the exact package purl including version, so another
# package, another version, or a new CVE in the same package still turns the scan red.
# No expired_at: the milestone-close scan re-reviews every entry (CLAUDE.md, Close procedure).
vulnerabilities:
  - id: CVE-2026-47884
    purls:
      - "pkg:maven/org.springframework/spring-webmvc@6.2.19"
    statement: >-
      Vulnerable path is XsltView; backend/src uses no XsltView, SseEmitter, FragmentsRendering or
      ServerSentEvent. Only OSS fix is 7.0.9 (Spring 7, needs Boot 4); 6.2.20 is Enterprise-only.
  - id: CVE-2026-47890
    purls:
      - "pkg:maven/org.springframework/spring-webmvc@6.2.19"
    statement: >-
      Vulnerable path is SSE plus view fragments; none is used in backend/src. Same fix constraint
      as CVE-2026-47884.
  - id: CVE-2023-54404
    purls:
      - "pkg:npm/zod@3.25.76"
    statement: >-
      Nested dev-only copy under node_modules/shadcn/node_modules/zod; never bundled or shipped.
      The app's runtime zod is the top-level 4.6.7. Only fix is on 4.x, above shadcn's ^3.24.1.
```
The reasons are summarised from `130-RESCAN.md` and `131-RESCAN.md` as D-02 asks. The planner should re-read both RESCAN rows when writing the final statements.

### Pattern 3: Job shape that keeps the existing guards green (D-09)

Draft job, identical in both workflows, placed immediately before `deploy:`:

```yaml
  security-scan:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v5
      - name: Set up JDK 21
        uses: actions/setup-java@v5
        with:
          java-version: '21'
          distribution: 'temurin'
          cache: maven
      - name: Scan dependencies and images with trivy
        run: bash scripts/security-scan.sh
```
and `needs: [test-backend, test-frontend, test-scripts, security-scan]` on **one line, flow style**.

Verified by applying exactly this (minus the setup-java step, which no rule inspects) to both workflows in a throwaway `git worktree` of HEAD:

| Suite | Baseline on current tree | With job added, corpus NOT updated | With job added + 2 corpus records re-anchored |
|-------|--------------------------|-------------------------------------|-----------------------------------------------|
| `failsafe-binding.test.sh` | `Results: 31 passed, 0 failed` | `Results: 29 passed, 2 failed` | `Results: 31 passed, 0 failed` / `=== FAILSAFE-BINDING PASSED ===` |
| `ci-wiring.test.sh` | `Results: 41 passed, 0 failed` | `Results: 41 passed, 0 failed` | not re-run (file untouched by the corpus edit) |
| `archive-policy.test.sh` | `Results: 11 passed, 0 failed` | not affected | - |
| `doc-links.test.sh` | `Results: 6 passed, 0 failed` | not affected | - |

(all `[VERIFIED: ran this session]`; the worktree was removed afterwards.)

What the rules require, read from the suites:

- `WF-DEPLOY-NEEDS-CLOSED`: deploy's `needs`, as a set, equals every other job key; order is irrelevant. `WF-DEPLOY-ANCHOR`: at least four jobs in total including `deploy` (a floor; the file has four today and five after this phase). `WF-DEPLOY-UNCONDITIONAL`: no `if:` on deploy. `WF-GATING-CONTINUE-ON-ERROR`: no job-level `continue-on-error` on any job in `needs`. `[VERIFIED: scripts/__tests__/failsafe-binding.test.sh:609-694]`
- `WF-ENV-CASCADE-CLOSED` reads only the **workflow-level** `env` and the **`test-backend`** job's `env`/`container`; both must stay empty (`failsafe-binding.test.sh:734-754`). A new job may carry its own `env`/`container`, but this one needs neither.
- No rule names a job other than `test-backend`/`deploy`; a new job name is not checked anywhere, and the suite's own comment says a job added under a name it has never heard of is exactly the case `WF-DEPLOY-NEEDS-CLOSED` exists for.
- `ci-wiring.test.sh` regex `needs:[^]]*test-scripts` (lines 73-74, 81-82) needs `test-scripts` before the closing `]` on the `needs:` line. Neither workflow may contain a non-comment `continue-on-error` (lines 309-313). `--port=80` must appear exactly once in `ci-cloudrun.yml` (line 306-307).
- **`ci-wiring.test.sh` line 328 `BUILD_LINE="$(line_of 'docker build' "${CI_CLOUDRUN}")"` takes the FIRST line of the whole file containing `docker build`, comments included, and the step-order assertion requires `SDK_LINE < GATE_LINE < BUILD_LINE` (lines 340-345).** The new job sits above `deploy` in the file, so the literal text `docker build` must **not** appear anywhere in the scan job or its comments in `ci-cloudrun.yml`; it lives only in `scripts/security-scan.sh` (which D-10 already implies). Use "build" / "image build" in workflow comments.
- Step-name parity (ci-wiring D-07(4)) is only checked for `*.test.sh` steps. Keep the scan job's step names identical across both workflows anyway.
- The README for the suites is only checked for `*.test.sh` filenames; `security-scan.sh` is not a suite.

### Pattern 4: Close procedure and MILESTONES.md (D-11, D-12)

- **CLAUDE.md placement.** The close procedure is a numbered list, steps 1-7 (`CLAUDE.md:244-260`), with outside citations of "step 6" (`CLAUDE.md:260`, `.planning/ROADMAP.md:337` and `:496`) and "step 4" (`CLAUDE.md:288`). The scan should logically run **first** (a red scan blocks the close before anything is archived). Add it as an item **numbered 0** (renders as a list starting at 0 on GitHub) or as a bold lead-in paragraph above step 1, leaving 1-7 unchanged; do not insert a new step 2. The step must name: the command (`bash scripts/security-scan.sh`), the pass condition (exit 0: no HIGH/CRITICAL with a fix outside `.trivyignore.yaml`; red blocks the close until each finding is fixed or triaged into `.trivyignore.yaml` with a reason, and every existing entry is re-reviewed against current code and removed if the fix is now reachable within the current majors), and where the result goes (one posture line in the milestone's MILESTONES.md entry).
- **What `archive-policy.test.sh` reads from CLAUDE.md:** the `## Planning Directory Archive Policy` heading, the table header `| Entry | Verdict | Why |`, the literal `1. **Extend \`ALLOW_ABSENT\`` inside that section, and that every tracked top-level `.planning/` entry has a backticked row. A new close-procedure item that leaves item 1's text intact and adds no `.planning/` entry keeps it green `[VERIFIED: scripts/__tests__/archive-policy.test.sh:66-120]`. The new repo-root files (`.trivyignore.yaml`, `scripts/security-scan.sh`) are not under `.planning/`, so no classification row (D-12, step 6).
- **What `doc-links.test.sh` reads:** it extracts backticked and `](link)` spans from `CLAUDE.md`, `README.md`, `.planning/ROADMAP.md`, `.planning/STATE.md`, `docs/*.md`, pending todos, seeds and quick tasks, keeps those starting `.planning|scripts|backend|frontend|docs|.github/`, and requires each to exist in a clean checkout. `scripts/security-scan.sh` qualifies and must be committed; `.trivyignore.yaml` does not match the prefix and is never checked. `MILESTONES.md`, `PROJECT.md`, `RETROSPECTIVE.md` are excluded by design `[VERIFIED: scripts/__tests__/doc-links.test.sh:70-90, 118-130]`. **Do not cite a `.planning/phases/132-*` path in CLAUDE.md**: the phase directory is archived at milestone close and the citation would go dead.
- **MILESTONES.md.** There is no v6.1 entry yet; the file's newest entry is `## v6.0 Roster Rework, Residuals & Railway Off (Shipped: 2026-10-23)` and the title is `# Milestones` (`MILESTONES.md:1-3`). `milestone.complete` creates the v6.1 entry later (after Phase 133), so Phase 132 can only state the rule; the v6.1 posture line is written at close. **The gsd-core inserter puts each new entry directly after the first heading line**: `existing.match(/^(#{1,3}\s+[^\r\n]*\r?\n(?:\r?\n)?)/)` then `header + milestoneEntry + rest` `[VERIFIED: ~/.claude/gsd-core/bin/lib/milestone.cjs:~925-940]`, and its generated template has no posture line, so the line is hand-added to the entry. A rule paragraph placed right under `# Milestones` therefore ends up *below* the newest entry after the next close. Word the rule position-independently ("Every entry in this file from v6.1 on carries one `**Security posture:**` line ...") rather than "every entry below".

### Anti-Patterns to Avoid
- **`docker build` in the workflow YAML** (Pattern 3, ci-wiring ordering).
- **A `.trivyignore` (no extension) entry or a bare CVE id** - unscoped, would mask the same CVE in any package (violates D-02).
- **Relying on `set -e` alone** in the script: a failed `docker build` would exit 1, which the exit-code table above reads as "findings". Use the ERR trap (Code Examples).
- **A retry loop around DB download or scans** - CONTEXT's "fail, never skip" plus the repo's no-retry stance (CLAUDE.md D-06).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Findings vs error split | stdout parsing | `--exit-code 2` (trivy's error exit is 1) | Verified across ten failure shapes |
| CVE + package scoping | grep over trivy output | `.trivyignore.yaml` `id` + `purls` | trivy filters before exit code and JSON |
| "Fixable only" filter | jq over `FixedVersion` | `--ignore-unfixed` | shorthand for `--ignore-status affected,will_not_fix,fix_deferred,end_of_life` `[CITED: trivy.dev filtering docs]` |
| Parent/BOM POM resolution | custom pom flattening | `mvn dependency:resolve` then trivy reads `~/.m2` | trivy's pom analyzer needs the full parent chain |
| Checksum verification | custom hashing | `sha256sum` / `shasum -a 256` compared to the pinned value | - |
| A guard over the job's shape | new `*.test.sh` | nothing (rule 5); the dispatch itself is the test | CLAUDE.md |

**Key insight:** every behaviour the CONTEXT worried about (scoping, found-vs-error, fail-not-skip) is already native trivy behaviour; the only real engineering is the Maven cache warm-up and keeping the two existing guards honest.

## Runtime State Inventory

Not a rename/refactor/migration phase. Omitted per instructions.

## Common Pitfalls

### Pitfall 1: failsafe-binding corpus goes inert when `needs:` changes
**What goes wrong:** the suite reports `Results: 29 passed, 2 failed` with `no bypass mutation ... silently did nothing ... wf-deploy-drops-test-backend` and `... healthy-wf-needs-reordered`.
**Why:** both corpus records replace text in the first line containing the literal `needs: [test-backend, test-frontend, test-scripts]`, and the new line `needs: [test-backend, test-frontend, test-scripts, security-scan]` does not contain it (closing bracket differs). The suite correctly refuses an inert mutation. `[VERIFIED: failsafe-binding.test.sh:1808 and :1848]`:
```
'wf-deploy-drops-test-backend│wf│replace-in-line│needs: [test-backend, test-frontend, test-scripts]││needs: [test-frontend, test-scripts]│WF-DEPLOY-NEEDS-BACKEND,WF-DEPLOY-NEEDS-CLOSED'
'healthy-wf-needs-reordered│wf│replace-in-line│needs: [test-backend, test-frontend, test-scripts]││needs: [test-scripts, test-backend, test-frontend]'
```
**How to avoid:** in the same commit as the workflow edit, change those two records to (anchor, then payload; expected-code field unchanged):
```
anchor  needs: [test-backend, test-frontend, test-scripts, security-scan]
bypass payload   needs: [test-frontend, test-scripts, security-scan]
healthy payload  needs: [security-scan, test-scripts, test-backend, test-frontend]
```
Verified: with exactly this edit `failsafe-binding.test.sh` returns `Results: 31 passed, 0 failed`. The fields are separated by U+2502 (`│`), so edit with the Edit tool on the exact line text, not with a byte-wise `perl` (a first attempt with `perl -pi` silently changed nothing). This is guard maintenance, not a new corpus id (rule 5 / D-89-06: no new id).
**Warning signs:** `inert id would be named here`.

### Pitfall 2: `docker build` text in the workflow breaks the Cloud Run step-order assertion
See Pattern 3. Warning sign: `[D-13] step ordering: Set up Cloud SDK < gate step < first docker build` fails with `SDK_LINE=... BUILD_LINE=...`.

### Pitfall 3: Cold runner pom scan - Maven Central 429 and a fail-open partial scan
**What goes wrong:** the scan job is a fresh VM with no `~/.m2`. trivy's pom analyzer then fetches `spring-boot-starter-parent`, `spring-boot-dependencies` and every imported BOM from `repo.maven.apache.org`.
**Observed this session (trivy 0.76.1, `HOME` pointed at an empty directory):**
- Network available: `FATAL Error remote Maven repository returned 429 Too Many Requests for https://repo.maven.apache.org/maven2/org/springframework/boot/spring-boot-starter-parent/3.5.16/...  Retry-After: 1800 ... To avoid this, populate the local Maven cache before scanning (e.g. run mvn dependency:resolve ... and cache ~/.m2 in CI)`, exit 1, on two consecutive runs. Central answers `429` to the User-Agents `trivy/0.76.1` and `Go-http-client/*` (with `Retry-After` counting down from ~1740 s) while `curl`, `Apache-Maven/3.9.9` and `Trivy/0.76.1` get `200`. That block was provoked by my own burst of requests from an uncached run, but the first uncached run also hit 429 mid-way, so a cold CI run is exposed to the same burst limit, on a shared runner IP range.
- Network blocked (`HTTPS_PROXY` to a dead port), empty `~/.m2`: **exit 0, 11 packages instead of 180**, one `WARN [pom] Dependency version cannot be determined. Child dependencies will not be found.` That is a silent green over a partial scan.
**Fix verified:** `mvn -B -q -f backend/pom.xml -Dmaven.repo.local=<fresh>/.m2/repository dependency:resolve` took 55 s cold and 194 MB; trivy with `HOME=<that dir>` then resolved the same 180 packages and the same two CVEs (exit 2 before ignore) with no Central request needed (its UA was still blocked at the time, so it could not have fetched anything). Put the warm-up in the **script** so local and CI behave the same, fail "could not run" if `mvn` is missing or the resolve fails, and give the job `actions/setup-java@v5` with `cache: maven` exactly like `test-backend` (Maven 3.10.0 is preinstalled on the runner; setup-java 21 matches the pom's `java.version`). The resolve uses Maven's normal UA and is the same traffic `test-backend` already generates every run. This also removes the fail-open: a failed resolve stops the script before trivy runs.
**Note on D-08:** "no cache" is about the vulnerability DBs; `setup-java`'s Maven cache is a dependency cache and is fine.

### Pitfall 4: vulnerability DB drift changes what is live (zod)
Run against the 2026-10-29 13:09Z DB, the lockfile target reports only `CVE-2026-93753` on deepmerge (LOW, no fix), and **no CVE-2023-54404 for zod 3.25.76**; the 2026-10-28 07:10Z DB (the Phase 131 snapshot, still in the default local cache) reports it HIGH/fixed 4.6.6. The webmvc pair is live on both. See Open Question 1.

### Pitfall 5: MILESTONES.md rule drifts down the file (Pattern 4)
### Pitfall 6: Renumbering the close procedure breaks four citations (Pattern 4)

### Pitfall 7: A Go panic also exits 2
Go's runtime exits 2 on panic, so a trivy panic would print "FOUND". It would still be red (fail-loud), the table/log would show a panic trace instead of `Total: N`, and it is not worth a parser (rule 5). If wanted, the cheapest guard is to require `Total:` in the captured output before claiming "found"; not recommended.

### Pitfall 8: `--include-dev-deps` only applies to `fs` on the lockfile
Pass it on the lockfile scan only. It is documented for npm/yarn/gradle `[VERIFIED: trivy fs --help]`.

## Code Examples

### Sketch of `scripts/security-scan.sh` (shape to implement, not a drop-in)

Every flag below was exercised this session; the file as a whole was **not** run. Exit codes: 0 clean, 1 findings, 2 could not run.

```bash
#!/usr/bin/env bash
# Source: composed from the verified trivy 0.76.1 invocations in 130-RESCAN.md / 131-RESCAN.md
set -Eeuo pipefail
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

readonly TRIVY_VERSION="0.76.1"
readonly SHA256_LINUX_X86_64="c7cbe3137fb8a48a17574bede3dd6beb16742d1e9772929940fc90082c39d9c0"
readonly SHA256_DARWIN_ARM64="11a9b6cd2752011b54f01ea4bd0dbfa9f0c41dc6538d5a3f9d23955f471bf4e5"
readonly IGNOREFILE=".trivyignore.yaml"

could_not_run() {
  echo; echo "SECURITY SCAN: COULD NOT RUN - $1"
  echo "This is a scanner, database or setup error, NOT a vulnerability finding. Nothing was verified."
  exit 2
}
trap 'could_not_run "unexpected failure near line ${LINENO}"' ERR   # any unguarded failure is "could not run"

# 1. trivy: use PATH trivy only if it is exactly the pinned version, else download + verify.
have="$(trivy --version 2>/dev/null | sed -n 's/^Version: //p' | head -1 || true)"
if [ "${have}" = "${TRIVY_VERSION}" ]; then TRIVY="trivy"; else
  case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) asset="Linux-64bit"; want="${SHA256_LINUX_X86_64}" ;;
    Darwin-arm64) asset="macOS-ARM64"; want="${SHA256_DARWIN_ARM64}" ;;
    *) could_not_run "no pinned trivy build for $(uname -s)-$(uname -m)" ;;
  esac
  dir="$(mktemp -d)"
  curl -fsSL -o "${dir}/trivy.tgz" "https://github.com/aquasecurity/trivy/releases/download/v${TRIVY_VERSION}/trivy_${TRIVY_VERSION}_${asset}.tar.gz"
  got="$( (sha256sum "${dir}/trivy.tgz" 2>/dev/null || shasum -a 256 "${dir}/trivy.tgz") | cut -d' ' -f1)"
  [ "${got}" = "${want}" ] || could_not_run "trivy tarball sha256 mismatch (got ${got})"
  tar -xzf "${dir}/trivy.tgz" -C "${dir}" trivy; TRIVY="${dir}/trivy"
fi

# 2. Databases, fresh (trivy only refetches when its own freshness rule says so; CI has no cache).
"${TRIVY}" image --quiet --download-db-only
"${TRIVY}" image --quiet --download-java-db-only

# 3. Warm ~/.m2 so the pom analyzer never calls Maven Central (Pitfall 3).
command -v mvn >/dev/null || could_not_run "mvn not on PATH (needed to warm the Maven cache)"
mvn -B -q -f backend/pom.xml dependency:resolve

# 4. Images (neutral tags, never pushed; no VITE_ build args needed).
docker build --pull -t futbold-scan-backend:scan backend
docker build --pull -t futbold-scan-frontend:scan frontend

# 5. Scans. `|| rc=$?` keeps the ERR trap out of the findings path.
FOUND=0; ERRORED=0
COMMON=(--scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --ignorefile "${IGNOREFILE}"
        --skip-db-update --skip-java-db-update --exit-code 2)
scan() { local label="$1"; shift; local rc=0; echo; echo "== ${label}"
  "${TRIVY}" "$@" || rc=$?
  case "${rc}" in 0) echo "-- ${label}: clean" ;; 2) FOUND=1 ;; *) ERRORED=1; echo "-- ${label}: scanner error (exit ${rc})" ;; esac; }
scan "backend deps (pom.xml)"           fs    "${COMMON[@]}" backend/pom.xml
scan "frontend deps (package-lock.json)" fs    "${COMMON[@]}" --include-dev-deps frontend/package-lock.json
scan "backend image"                    image "${COMMON[@]}" --image-src docker futbold-scan-backend:scan
scan "frontend image"                   image "${COMMON[@]}" --image-src docker futbold-scan-frontend:scan

"${TRIVY}" --version
if [ "${ERRORED}" = 1 ]; then could_not_run "at least one scan hit a scanner error (see above)"; fi
if [ "${FOUND}" = 1 ]; then
  echo; echo "SECURITY SCAN: FOUND HIGH/CRITICAL vulnerabilities with a fix available (table above)."
  echo "Fix them, or triage as not-affected into ${IGNOREFILE} with a reason."; exit 1
fi
echo; echo "SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside ${IGNOREFILE}."
```
Notes for the planner: `trivy --version` prints the DB `UpdatedAt` for both DBs (checked), which is the "DB 2026-10-29" in the posture line. A `trap ... EXIT` cleanup of the mktemp dir is a nicety. Flags before the target path matched every tested command; keep that order. `docker build --pull` is the Phase 130/131 command, and the deploy job builds with `--platform linux/amd64`, which is the runner's native arch, so it can be omitted.

### Optional posture-summary pass (Claude's discretion)
trivy `--show-suppressed --format json` puts ignored findings under `ExperimentalModifiedFindings` with `Status: "ignored"` and the matching file path `[VERIFIED]` (flag/key are labelled experimental). Counting unfixed HIGH/CRITICAL needs a pass without `--ignore-unfixed` and `Status != "fixed"`. Current counts on the 2026-10-29 DB, from `--severity HIGH,CRITICAL --format json` with no filters: pom 2 (both webmvc, fixed), lockfile 0, backend image 2 (both webmvc, fixed), frontend image 0, **unfixed HIGH/CRITICAL: 0** `[VERIFIED]`. The simplest posture line is hand-assembled at close from the script output plus `grep -c '^  - id:' .trivyignore.yaml`; a jq summary block is optional and adds a `jq` dependency (present on the runner and locally).

### Red-check commands (success criterion 2)
```bash
# Recommended: scratch worktree of the committed tree, delete the two webmvc entries, run the real script.
git worktree add --detach "$(mktemp -d)/redcheck" HEAD
#   edit <worktree>/.trivyignore.yaml: remove CVE-2026-47884 and CVE-2026-47890
bash <worktree>/scripts/security-scan.sh; echo "exit=$?"     # want: FOUND banner, exit 1, tables naming both CVEs on pom.xml AND the backend image
bash scripts/security-scan.sh; echo "exit=$?"                # want: PASSED, exit 0 on the real tree
git worktree remove --force <worktree>
# Could-not-run proof, no script edit needed (trivy honours its own env vars):
TRIVY_CACHE_DIR="$(mktemp -d)" TRIVY_DB_REPOSITORY=localhost:1/none/trivy-db:2 bash scripts/security-scan.sh; echo "exit=$?"   # want: COULD NOT RUN banner, exit 2
```
Evidence to paste into the SUMMARY: the `exit=` lines, the `Total: 2 (HIGH: 0, CRITICAL: 2)` tables for the two targets, and the two banners. I verified the underlying trivy behaviour with a scratch ignore file lacking the webmvc entries: pom target exit 2, image `app/app.jar` exit 2, both `Total: 2 (HIGH: 0, CRITICAL: 2)`; `TRIVY_CACHE_DIR` + `TRIVY_DB_REPOSITORY` produced exit 1 on `--download-db-only` `[VERIFIED]`. The worktree approach needs no test-only knob in the script. Add `Docker`/`mvn` to the worktree run (images rebuild from cache).

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `aquasecurity/trivy-action` | download pinned release + sha256 | 2026 tag-hijack incident (CONTEXT D-07) | We own the install step |
| Plain `.trivyignore` ids | `.trivyignore.yaml` with `purls`/`paths` | trivy 0.4x onward, still marked experimental `[CITED: docs]` | Scoped ignores; pin trivy so the format cannot change under us |
| Silent partial pom scan on missing parents | trivy now FATALs on a Maven Central 429 (message tells you to warm `~/.m2`) | 0.76.x `[VERIFIED: observed]` | Still fail-open when the network is simply unreachable (WARN only) |

**Deprecated/outdated:** `docs/RAILWAY-SETUP.md:103` still says "all three jobs ... test-backend, test-frontend, deploy" (already stale before this phase: it names two test jobs). Pre-existing and cosmetic; fix only if the planner touches that file (rule 2(b) cheap-prose case).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The trivy Linux x86_64 binary is statically linked, so the `ubuntu-latest` move to Ubuntu 26.04 in November 2026 does not affect it | Standard Stack | Low; first dispatch would fail "could not run" with a loader error and the pin would be revisited |
| A2 | GitHub runner egress IPs are exposed to the same Maven Central burst limit that hit my uncached local run (shared-IP rate limiting) | Pitfall 3 | If wrong, the warm-up is harmless extra insurance (55 s cold) |
| A3 | `mvn dependency:resolve` on the runner (Maven 3.10.0 + setup-java 21) populates `~/.m2` the same as local Maven 3.9.9 did; I did not run it on a runner | Pitfall 3 | The first dispatch would show a partial or failed scan; then fall back to `dependency:go-offline` |
| A4 | trivy's freshness rule treats a DB downloaded within the last hour as current (observed once, source not read) | Pattern 1 | None in CI (no cache) |
| A5 | Docker Hub pulls for four base images in the scan job, on top of the deploy job's, stay within anonymous limits | Environment Availability | A rate-limited pull makes the job "could not run"; fix by retrying the dispatch |

## Open Questions

1. **Is the zod seed entry still wanted?**
   - What we know: CVE-2023-54404 on zod 3.25.76 is reported by the 2026-10-28 DB and **not** by the 2026-10-29 13:09Z DB; both webmvc CVEs are reported by both. CONTEXT D-02 says seed the three.
   - What's unclear: whether the advisory was corrected upstream (then the entry is dead weight) or flaps. Not investigated in the DB source.
   - Recommendation: seed all three per D-02 (a scoped, version-pinned entry that matches nothing is harmless and protects the first runner DB that re-reports it), re-run on the DB at execution time, and record in the SUMMARY which entries matched a live finding. The posture line's "N accepted not-affected" should count entries in the file; optionally note how many matched live. Surface this to the user at the plan checkpoint; do not silently drop it.
2. **Does the first real runner run hit Maven Central 429 despite the warm-up?**
   - Recommendation: the dispatch (success criterion 3) is the test; if the job goes "could not run" it says so in words, and the fix is in the script, not a retry.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| trivy | local close step, red-check | yes | 0.76.1 (Homebrew arm64), matches pin | script downloads the pinned tarball |
| Docker (Desktop) | image builds, `--image-src docker` | yes | 29.8.2 | none needed |
| Maven | Maven cache warm-up | yes | 3.9.9 local; 3.10.0 on runner image | - |
| jq | optional posture summary | yes | local present; runner 1.7 | skip the summary |
| yq (mikefarah) | guard suites | yes | v4.53.6 local; runner 4.54.1 | - |
| perl | failsafe-binding corpus | yes | 5.34.1 | - |
| `gh` CLI | push/dispatch/watch the run | yes | authenticated; repo `jaimegag/futbold` is PRIVATE | - |
| Ubuntu runner | CI | `ubuntu-latest` = 24.04 image `20261026.354.1`: Docker 28.0.4, Maven 3.10.0, Java 17 default + 21, jq 1.7, yq 4.54.1, curl 8.5.0, **no trivy** | - | script downloads trivy |

`[VERIFIED: local commands; raw.githubusercontent.com/actions/runner-images Ubuntu2404-Readme.md]`

**Runner time and disk (D-06).** On the last real Cloud Run run (id 40876143719) the deploy job's cold builds took **Build backend image 61 s, Build frontend image 43 s** (steps 12:50:33-12:51:34 and 12:51:39-12:52:22Z), and the whole workflow 6 m 32 s, with `test-backend` 96 s, `test-frontend` 146 s and `test-scripts` 51 s `[VERIFIED: gh run view]`. Measured locally, fresh cache: vulnerability DB download 15 s, Java DB 90 s, Maven warm-up 55 s cold. Expected scan job: roughly 5-7 minutes, running in parallel with the test jobs, so it extends the run by about 3-5 minutes before `deploy` starts. Disk: two images plus ~3 GB of extracted DBs on the runner's ample disk; not a concern. Existing pattern to copy: the deploy job's `docker build ... backend/` and `frontend/` steps (`ci-cloudrun.yml:192-209`), minus `--platform`, tags and `--build-arg`s.

## Validation Architecture

(`workflow.nyquist_validation: true` in `.planning/config.json`.) No new test framework or suite, per rule 5. Verification is one-time commands plus the existing guard suites.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | bash guard suites already in `scripts/__tests__/` + the real CI job |
| Config file | none |
| Quick run command | `bash scripts/__tests__/failsafe-binding.test.sh && bash scripts/__tests__/ci-wiring.test.sh` |
| Full suite command | `(rc=0; for t in scripts/__tests__/*.test.sh; do bash "$t" \|\| rc=1; done; exit $rc)` (the README form) |

### Phase Requirements -> Test Map
| Req / criterion | Behavior | Test type | Command | Exists |
|-----------------|----------|-----------|---------|--------|
| SEC-02 / SC1 | Job in both workflows; `deploy.needs` closed over all jobs | static | `yq '.jobs["security-scan"].steps[].run // ""' .github/workflows/ci-cloudrun.yml`; `yq '.jobs.deploy.needs' .github/workflows/ci-cloudrun.yml .github/workflows/ci-railway.yml` (want `security-scan` listed in both); then the quick run command | yes |
| SEC-02 / SC2 | Threshold bites | one-time manual | Red-check commands above: FOUND banner + exit 1 in the stripped worktree, PASSED + exit 0 on the real tree, COULD NOT RUN + exit 2 with the bogus DB repo; paste into SUMMARY | script is Wave work |
| SEC-02 / SC3 | Real runner green, deploy proceeds | manual-with-evidence | `git push origin main`, then `gh workflow run "Cloud Run CI/CD" --ref main`, `gh run watch <id>`; `gh run view <id> --json headSha,jobs --jq '{sha:.headSha,jobs:[.jobs[]\|{name,conclusion}]}'` - want `security-scan` and `deploy` success and `headSha` equal to the pushed commit | n/a |
| SEC-02 / SC3 | Guards still pass | automated | `bash scripts/__tests__/failsafe-binding.test.sh` (want 31 passed, 0 failed) and `bash scripts/__tests__/ci-wiring.test.sh` (want 41 passed, 0 failed) | yes |
| SEC-03 / SC4 | Close step and posture rule exist; archival policy suite unaffected | automated + grep | `grep -n 'security-scan.sh' CLAUDE.md`; `grep -n 'Security posture' .planning/MILESTONES.md`; `bash scripts/__tests__/archive-policy.test.sh`; doc-links in a clean worktree (below) | yes |

### Sampling Rate
- **Per task commit:** the quick run command (two suites) after any workflow or corpus edit.
- **Per wave merge:** full suite loop.
- **Phase gate:** full loop green, `doc-links` green in a throwaway worktree, red-check evidence and the green dispatch recorded.

Clean-checkout doc-link run (CLAUDE.md step 4), after committing:
```bash
W="$(mktemp -d)/check"; git worktree add --detach "$W" HEAD && (cd "$W" && bash scripts/__tests__/doc-links.test.sh | tail -3); git worktree remove --force "$W"
```

### Wave 0 Gaps
None - the existing guard suites cover the wiring; the script is verified by the red-check and the dispatch. Do not add a `scripts/__tests__/security-scan.test.sh`: it would be picked up by `ci-wiring.test.sh`'s on-disk enumeration and then require wiring into both workflows, the README and step-name parity, for a script the CI job already exercises on every run.

## Security Domain

`security_enforcement` is not set to `false`; this phase *is* a security control. Proportionate register (rule 4): the phase takes no untrusted runtime input; the realistic failures are supply-chain and silent-green.

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V1 Architecture / V14 Config (build and dependency) | yes | Pinned trivy + sha256, no third-party action, scoped ignore file |
| V2, V3, V4, V5, V6 (auth, session, access control, input validation, crypto) | no | No application code touched |

### Known Threat Patterns
| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Tampered trivy download | Tampering | sha256 pin from three agreeing sources; no action tag trust |
| Gate silently green over a partial or failed scan | Spoofing of assurance | Fail-closed script: ERR trap, explicit exit-code map, Maven warm-up that fails before trivy runs |
| Over-broad ignore entry masks a real finding | Tampering | `id` + version-pinned purl per entry; no `paths`-only or id-only entries; D-11 re-review each close |
| Stale DB pass | Repudiation of freshness | Fresh download per CI run; `trivy --version` prints DB dates into the log and posture line |
| Floating base republished between scan build and deploy build | Tampering | Accepted gap (D-06), named |

## Sources

### Primary (HIGH confidence)
- trivy v0.76.1 source `pkg/result/ignore.go`, `pkg/purl/purl.go`, `pkg/result/filter.go` (raw.githubusercontent.com/aquasecurity/trivy/v0.76.1) - matching semantics, read in full
- trivy 0.76.1 binary, run locally - every exit-code and scoping claim
- GitHub release `v0.76.1` assets, `trivy_0.76.1_checksums.txt`, `gh api` asset digests, downloaded tarballs hashed locally
- `scripts/__tests__/failsafe-binding.test.sh`, `ci-wiring.test.sh`, `archive-policy.test.sh`, `doc-links.test.sh` - read and run
- `.github/workflows/ci-cloudrun.yml`, `ci-railway.yml`; `~/.claude/gsd-core/bin/lib/milestone.cjs` MILESTONES inserter
- `gh run view 40876143719` - real runner timings
- actions/runner-images Ubuntu 24.04 README (image 20261026.354.1)

### Secondary (MEDIUM confidence)
- trivy.dev filtering docs (`.trivyignore.yaml` keys, `--ignorefile` requirement, experimental status, `--ignore-unfixed` definition)

### Tertiary (LOW confidence)
- Assumptions A1-A5 above

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - pins and digests verified three ways; flags run live
- Architecture: HIGH - guard behaviour read and run, including the failing and fixed states
- Pitfalls: HIGH for 1-4 (reproduced), MEDIUM for the runner-side Maven behaviour (A2, A3)

**Research date:** 2026-10-29
**Valid until:** 2026-11-05 for the DB-dependent facts (zod); 30 days for the rest, or until the trivy pin changes
