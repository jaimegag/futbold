---
phase: quick-261216-vov
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - frontend/package.json
  - frontend/package-lock.json
  - .trivyignore.yaml
  - backend/Dockerfile
autonomous: true
requirements: [V6.6-CLOSE-SCAN-01, V6.6-CLOSE-SCAN-02, V6.6-CLOSE-SCAN-03]

estimate:
  tokens: 30000
  raw_tokens: 60000
  tasks: 3
  confidence: med

must_haves:
  truths:
    - "frontend/package.json declares vite ^7.3.8 and frontend/package-lock.json resolves exactly one vite, 7.3.8, whose integrity equals the registry's dist.integrity for 7.3.8 (CVE-2026-140097 no longer reachable)"
    - "cd frontend && npm run lint && npm run test && npm run build is green on vite 7.3.8"
    - ".trivyignore.yaml carries a fourth entry for CVE-2026-119586 whose only purl is pkg:apk/alpine/sqlite-libs@3.54.1-r0 with no arch or distro qualifier, so it matches the local arm64 build and the CI amd64 build alike, and lapses once r1 ships"
    - "backend/Dockerfile's runtime-stage comment block names CVE-2026-119586 (needs sqlite-libs 3.54.1-r1, not yet on Alpine v3.24, triaged in .trivyignore.yaml); the apk upgrade RUN line is byte-unchanged and still lists sqlite-libs"
    - "bash scripts/security-scan.sh --posture prints SECURITY SCAN: PASSED, exits 0, and reports 'ignore entry CVE-2026-119586: matched a live finding'"
    - "The SUMMARY holds the verbatim **Security posture:** line and every 'ignore entry ...' line for the v6.6 MILESTONES.md record"
  artifacts:
    - path: frontend/package.json
      provides: "vite floor raised to the fixed patch release"
      contains: "\"vite\": \"^7.3.8\""
    - path: frontend/package-lock.json
      provides: "vite 7.3.8 resolved from registry.npmjs.org"
      contains: "vite-7.3.8.tgz"
    - path: .trivyignore.yaml
      provides: "Not-affected triage for CVE-2026-119586, pinned to the exact sqlite-libs version"
      contains: "id: CVE-2026-119586"
    - path: backend/Dockerfile
      provides: "Runtime-stage comment recording why sqlite-libs r1 is not yet reachable"
      contains: "CVE-2026-119586"
  key_links:
    - from: scripts/security-scan.sh
      to: .trivyignore.yaml
      via: "--ignorefile on every trivy scan; the posture block counts the `  - id:` lines and reports each entry as matched or not"
    - from: backend/Dockerfile
      to: .trivyignore.yaml
      via: "the CVE-2026-119586 comment line points at the triage entry; the apk upgrade line is what makes the entry lapse when r1 ships"
    - from: frontend/Dockerfile
      to: frontend/package-lock.json
      via: "npm ci in the image build, which the posture run performs, so a package.json/lockfile mismatch fails the scan as COULD NOT RUN"
---

<objective>
Clear the two findings that made the v6.6 close scan (CLAUDE.md, Close procedure step 0) return
`SECURITY SCAN: FOUND` on 2026-12-16, then prove the scan passes and record its posture line.

1. vite 7.3.7 in `frontend/package-lock.json`, CVE-2026-140097 (CRITICAL). The fix, 7.3.8, is in the
   same major, so it is a bump (V6.6-CLOSE-SCAN-01).
2. sqlite-libs 3.54.1-r0 in the backend runtime image, CVE-2026-119586 (HIGH). The fix, 3.54.1-r1, is
   not published on Alpine v3.24, and the image is not affected, so it gets a version-pinned
   not-affected entry in `.trivyignore.yaml` plus a Dockerfile comment (V6.6-CLOSE-SCAN-02).
3. `bash scripts/security-scan.sh --posture` passes, and its posture line goes into the SUMMARY for the
   milestone's MILESTONES.md entry (V6.6-CLOSE-SCAN-03).

Purpose: the v6.6 close cannot proceed on a red scan (rule 2(b): found defects are fixed in the work
under way).
Output: two dependency/config commits and a SUMMARY carrying the posture record.

Calibration (CLAUDE.md rules 1, 4 and 5): no new test, guard or check. The security-scan job is
itself the check, and it runs on every deploy. The threat register below is short because this task
takes no untrusted input.

Tracer-first is not applied. There is no architecture to prove: two independent one-file fixes and one
end-to-end check. The posture scan in Task 3 is that end-to-end check, and it can only go green once
both fixes are in, since it is all-or-nothing across its four targets.
</objective>

## Package Legitimacy Audit

Task 1 runs a package-manager install. It adds no new package name. It moves an existing direct
dependency to its next patch release.

| Package | Version | Registry | Status | Evidence (planner, 2026-12-16) |
|---------|---------|----------|--------|--------------------------------|
| vite | 7.3.8 | npmjs.com/package/vite | [VERIFIED] | Already the frontend build tool: `frontend/package.json` line 51, `frontend/package-lock.json` `node_modules/vite` resolved from registry.npmjs.org. `npm view vite@7 version` lists 7.3.8. `npm view vite@7.3.8 dist.integrity` = `sha512-3tTi78MAKhVk9h+YZVXMQ8POmneJuE97QUPAWtJghHzhH7BAyiqQOC2KZh1DWOsu/USB2cRXhznPByaabvYXfw==`. Its `dependencies` ranges are identical to 7.3.7's lockfile entry, so no transitive package should change. |

No package is [ASSUMED] or [SUS], so no blocking legitimacy checkpoint is inserted.

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md
@.trivyignore.yaml
@backend/Dockerfile
@scripts/security-scan.sh

Facts established at planning time (re-derive the ones Task 2 says to re-derive; do not re-research
the rest):

- There is a single vite copy in the lockfile (`node_modules/vite`). Every peer range on it
  (`@tailwindcss/vite`, `@vitejs/plugin-react`, vitest, `@vitest/mocker`) accepts `^7`.
- Backend scan image `futbold-scan-backend:scan` (built by the failing run) is arm64, Alpine 3.24.4,
  sqlite-libs-3.54.1-r0. `which sqlite3` finds nothing. `apk info -r sqlite-libs` lists only
  gpg-2.4.9-r1 and gnupg-keyboxd-2.4.9-r1. The base `eclipse-temurin:21-jre-alpine` still ships
  sqlite-libs-3.53.4-r0, so the existing CVE-2026-119373 comment line stays correct.
- `grep -rli sqlite backend/src backend/pom.xml` finds 0 files.
- trivy's ignore-file purl match (`pkg/purl/purl.go`, `PackageURL.Match`) compares type, namespace
  and name, then version and subpath only when the constraint sets them, then only those qualifiers
  the constraint sets. Extra target qualifiers are allowed. trivy builds an apk purl as
  `pkg:apk/<os family lowercased>/<name>@<version>` plus `arch` and `distro` qualifiers. So the
  qualifier-less constraint `pkg:apk/alpine/sqlite-libs@3.54.1-r0` matches both the local build
  (`arch=aarch64`) and CI's ubuntu-latest build (`arch=x86_64`). A purl carrying `arch=aarch64` would
  suppress the finding locally and leave CI red, which would block both deploys.
- `scripts/security-scan.sh` deletes its work dir, including the JSON, on exit. The proof that the
  entry suppresses the finding is the posture block's line
  `ignore entry CVE-2026-119586: matched a live finding`. It is printed only when trivy reported that
  CVE as ignored (`ExperimentalModifiedFindings` with `Status == "ignored"`).
</context>

<tasks>

<task type="auto">
  <name>Task 1: Bump vite to 7.3.8 (CVE-2026-140097) and run the frontend gate</name>
  <files>frontend/package.json, frontend/package-lock.json</files>
  <read_first>frontend/package.json (the devDependencies block holding vite)</read_first>
  <action>
In `frontend/`, run `npm install --save-dev vite@^7.3.8 --no-audit --no-fund`. vite is already a
devDependency, and `--save-dev` keeps it there. The result must be `"vite": "^7.3.8"` in
`frontend/package.json` and a single `node_modules/vite` lockfile entry at 7.3.8.

Then inspect `git diff --stat -- frontend/` and `git diff -- frontend/package-lock.json`. Expected:
- package.json: exactly the one vite line.
- package-lock.json: the root `packages[""]` devDependencies range, plus the `node_modules/vite`
  version, resolved and integrity lines.

The integrity value must equal the registry value in the Package Legitimacy Audit above. If npm
rewrote anything else in the lockfile (other packages re-resolved, a lockfileVersion change),
restore both files with `git checkout -- frontend/package.json frontend/package-lock.json` and
re-run the same install. Report it if it repeats. A vite-only lockfile change is expected because
7.3.8's dependency ranges equal 7.3.7's.

Run the frontend gate required by CLAUDE.md "Frontend test gate": lint, the vitest unit suite, and
the build. The build is the type-check, and it is also what proves vite 7.3.8 bundles the app. A
known local flake: full `vitest run` can fail under default file parallelism on this box. If a
failure looks unrelated to vite, re-run with `npm run test -- --no-file-parallelism` for the true
result and record both runs in the SUMMARY. Do not mark the task done while the suite is red.

Commit only these two files.
  </action>
  <verify>
    <automated>[ "$(grep -cF '"vite": "^7.3.8"' frontend/package.json)" = 1 ] && [ "$(grep -cF 'vite-7.3.8.tgz' frontend/package-lock.json)" = 1 ] && [ "$(grep -cF 'vite-7.3.7.tgz' frontend/package-lock.json)" = 0 ] && grep -qF 'sha512-3tTi78MAKhVk9h+YZVXMQ8POmneJuE97QUPAWtJghHzhH7BAyiqQOC2KZh1DWOsu/USB2cRXhznPByaabvYXfw==' frontend/package-lock.json && cd frontend && npm run lint && npm run test && npm run build</automated>
    <!-- baselines: grep '"vite": "^7.3.8"' package.json [HEAD=0 EXPECT==1]; 'vite-7.3.8.tgz' lockfile [HEAD=0 EXPECT==1]; 'vite-7.3.7.tgz' lockfile [HEAD=1 EXPECT==0]; 7.3.8 integrity in lockfile [HEAD=0 EXPECT==1] -->
  </verify>
  <done>package.json declares `^7.3.8`. The lockfile holds one vite, 7.3.8, with the registry integrity, and no other package changed. Lint, the unit suite and the build are green. One commit touches only the two frontend files.</done>
</task>

<task type="auto">
  <name>Task 2: Triage sqlite-libs CVE-2026-119586 not-affected (version-pinned) and note it in the Dockerfile</name>
  <files>.trivyignore.yaml, backend/Dockerfile</files>
  <read_first>.trivyignore.yaml (header conventions and the three existing entries), backend/Dockerfile (runtime-stage comment block)</read_first>
  <action>
First, re-confirm the not-affected facts on the image the scan builds. Use `futbold-scan-backend:scan`
if it is still present, otherwise build it with `docker build --pull -t futbold-scan-backend:scan backend`.
Run `apk info -v`, `which sqlite3` and `apk info -r sqlite-libs` in it through
`docker run --rm --entrypoint sh futbold-scan-backend:scan -c '...'`. Also run
`grep -rli sqlite backend/src backend/pom.xml`. The expected results are in the context facts above.

There are two exits from this check:
- **The image now has sqlite-libs 3.54.1-r1 or later.** Alpine published the fix and the existing apk
  upgrade line picked it up. Write no entry and no comment line. Say so in the SUMMARY, and drop the
  Task 2 gates that assume the entry.
- **A sqlite3 binary exists, or sqlite-libs has a reverse dependency other than gpg/gnupg-keyboxd, or
  backend code references SQLite.** The not-affected claim does not hold. Stop and report instead of
  writing the entry.

Then append one entry to `.trivyignore.yaml` under `vulnerabilities:`, after the zod entry, following
the file's own conventions:
- The first line is exactly `  - id: CVE-2026-119586` (the posture count reads that form).
- `purls:` holds exactly one item, the quoted string `pkg:apk/alpine/sqlite-libs@3.54.1-r0`. Write it
  with no `?arch=` and no `distro=` qualifier, per the trivy Match fact in context. The local build is
  arm64 and the CI build is amd64, so an arch-qualified purl would leave CI red.
- `statement: >-` folded at the same width as the existing entries. It must say:
  - the vulnerable path is `.recover`, a dot-command of the sqlite3 shell, not a library API;
  - the backend runtime image has no sqlite3 binary;
  - sqlite-libs is present only as a dependency of gpg and gnupg-keyboxd;
  - the backend uses Postgres and never opens a SQLite database;
  - the fix, 3.54.1-r1, is not yet published on Alpine v3.24, and the apk upgrade line in
    backend/Dockerfile picks it up once it is, at which point this version-pinned purl matches
    nothing and the entry lapses;
  - the purl carries no arch or distro qualifier, so it matches both the arm64 local and amd64 CI
    builds.

Do not add an expiry field. The header explains why.

In `backend/Dockerfile`, add one comment line directly after the existing CVE-2026-119373 line, in the
same style. It must say that CVE-2026-119586 (HIGH) needs sqlite-libs 3.54.1-r1, that Alpine v3.24
publishes only 3.54.1-r0 so far, and that the finding is triaged not-affected in .trivyignore.yaml
until then. This is a comment-only change. Leave the `RUN apk upgrade` line byte-identical: sqlite-libs
must stay on it, because that line is what pulls r1 once Alpine publishes it. Leave the
CVE-2026-119373 line as is too, since the base still ships 3.53.4-r0.

Before committing, inspect `git diff -U0 -- backend/Dockerfile`. It must show exactly one added line
starting with `#` and no removed or changed line, so the RUN line is untouched. Then commit the two
files together.
  </action>
  <verify>
    <automated>[ "$(grep -c '^  - id: CVE-2026-119586' .trivyignore.yaml)" = 1 ] && [ "$(yq '.vulnerabilities | length' .trivyignore.yaml)" = 4 ] && [ "$(yq '.vulnerabilities[] | select(.id == "CVE-2026-119586") | .purls | length' .trivyignore.yaml)" = 1 ] && [ "$(yq '.vulnerabilities[] | select(.id == "CVE-2026-119586") | .purls[0]' .trivyignore.yaml)" = "pkg:apk/alpine/sqlite-libs@3.54.1-r0" ] && yq '.vulnerabilities[] | select(.id == "CVE-2026-119586") | .statement' .trivyignore.yaml | grep -q 'sqlite3' && [ "$(grep '^#' backend/Dockerfile | grep -c 'CVE-2026-119586')" = 1 ]</automated>
    <!-- baselines: '  - id: CVE-2026-119586' [HEAD=0 EXPECT==1]; yq entries [HEAD=3 EXPECT==4]; yq purl exact string pkg:apk/alpine/sqlite-libs@3.54.1-r0 [HEAD=absent EXPECT==present]; Dockerfile comment lines naming the CVE [HEAD=0 EXPECT==1]. The RUN line staying unchanged is checked by the pre-commit diff inspection in the action, not by a gate that already holds at HEAD. -->
  </verify>
  <done>The not-affected facts were re-confirmed on the built image. `.trivyignore.yaml` parses, holds four entries, and the new one has the exact qualifier-less versioned purl and a statement covering all six points. The Dockerfile gained one comment line, and its RUN line is unchanged. One commit touches only those two files. (Or, in the r1-published exit: no entry, and the SUMMARY says why.)</done>
</task>

<task type="auto">
  <name>Task 3: Run the posture scan to PASSED and capture the posture record</name>
  <files>No repo files: the scan log goes to the session scratchpad or $TMPDIR, and the posture output goes into 261216-vov-SUMMARY.md</files>
  <read_first>scripts/security-scan.sh, sections 8-9 (verdict precedence and the posture block's output lines)</read_first>
  <action>
Start Docker if it is not running, and confirm it with `docker info`. A wedged daemon is a known local
failure mode. Then run `bash scripts/security-scan.sh --posture` from the repo root. It takes several
minutes: pinned trivy download, fresh multi-GB databases, Maven warm-up, and both image builds with
`--pull`. Run it in the background or with the Bash tool's maximum timeout. Write its output to a log
outside the repo: the session scratchpad named in your system prompt, or the mktemp path the automated
check uses. Never write the log in the repo root.

Act on the banner:
- **PASSED (exit 0).** Required. Also require the line `ignore entry CVE-2026-119586: matched a live finding`.
  That line proves the qualifier-less purl suppresses the finding. If the scan passed but the entry
  reports "matched nothing on this database", the finding is gone, most likely because r1 has been
  published. Check `apk info -v` in `futbold-scan-backend:scan`. If it shows r1, take Task 2's
  r1-published exit: remove the entry and the comment line in a new commit, then re-run this task.
  In that case the gate expects 3 accepted not-affected and no CVE-2026-119586 line. Say so in the
  SUMMARY.
- **FOUND (exit 1) on sqlite-libs.** The purl did not match. Diagnose with the pinned trivy. Download
  and sha256-check it exactly as section 3 of the script does, into the scratchpad. Run it as
  `image --pkg-types os --scanners vuln --format json --image-src docker futbold-scan-backend:scan`
  (OS packages only, so no Java DB is needed). Read
  `.Results[].Vulnerabilities[] | select(.VulnerabilityID=="CVE-2026-119586") | .PkgIdentifier.PURL`.
  Correct the entry's type, namespace, name or version from it, still adding no arch qualifier, and
  re-run.
- **FOUND (exit 1) on vite.** Task 1 did not land in the lockfile the scan read. Fix it and re-run.
- **FOUND (exit 1) on anything not named in this plan.** A newer database can add findings. If the
  finding has a fixed version reachable within the current major, apply it the way Task 1 does. If it
  would need a not-affected triage, stop and report it with the scan table, because a new
  not-affected claim is the operator's call. Do not invent one.
- **COULD NOT RUN (exit 2).** A setup error, not a result. Fix the cause (Docker, network, Maven) and
  re-run. Never record it as a pass.

From the passing log, copy these lines verbatim into the SUMMARY, under a heading the milestone close
can find ("Security posture record"):
- the `**Security posture:**` line, which should read 0 fixable and 4 accepted not-affected;
- every `ignore entry ...` line (four of them);
- the trivy version and VulnerabilityDB UpdatedAt the script prints;
- the final banner.

Under that record, add two notes:
- The local run proves the arm64 build only. The amd64 match rests on the qualifier-less purl under
  trivy's Match semantics, and CI's `security-scan` job on the next push re-proves it on x86_64.
- An existing entry that reported "matched nothing on this database" is flagged for the close
  procedure's re-review (CLAUDE.md, Close procedure step 0). This task does not remove it.

Delete the scan log once its lines are in the SUMMARY.
  </action>
  <verify>
    <automated>LOG="$(mktemp "${TMPDIR:-/tmp}/vov-scan.XXXXXX")"; bash scripts/security-scan.sh --posture > "$LOG" 2>&1; rc=$?; tail -n 12 "$LOG"; echo "log: $LOG"; [ "$rc" -eq 0 ] && grep -qxF 'SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside .trivyignore.yaml' "$LOG" && grep -qxF 'ignore entry CVE-2026-119586: matched a live finding' "$LOG" && grep -q '^\*\*Security posture:\*\* trivy 0\.76\.1, DB .* 0 fixable HIGH/CRITICAL; 4 accepted not-affected' "$LOG"</automated>
    <!-- baseline: scan exit code [HEAD=error:1 EXPECT==0] (HEAD = FOUND on vite CVE-2026-140097 and sqlite-libs CVE-2026-119586); 'ignore entry CVE-2026-119586: matched a live finding' line [HEAD=absent EXPECT==present] -->
  </verify>
  <done>The posture scan exited 0 with `SECURITY SCAN: PASSED` and `ignore entry CVE-2026-119586: matched a live finding`. The SUMMARY holds the verbatim posture line, all four ignore-entry lines, the trivy/DB versions, the banner, and the amd64 and re-review notes. No scan log is left in the repo.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| npm registry → frontend/package-lock.json | One package fetched from the public registry (vite 7.3.8). It replaces an existing dependency, and no new package name comes in. |
| none (runtime) | No application code changes, and no untrusted input crosses a boundary this task touches. Per CLAUDE.md rule 4, the register lists realistic failure modes only. |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-vov-01 | Elevation of privilege | `.trivyignore.yaml` CVE-2026-119586 entry suppresses a real RCE path (the not-affected claim is wrong) | high | mitigate | Task 2 re-confirms on the freshly built image that there is no sqlite3 binary, that the only reverse deps are gpg/gnupg-keyboxd, and that backend/src and pom.xml have zero SQLite references, and it stops if any fails. The purl pins version 3.54.1-r0, so r1, another package or another CVE still turns the scan red. The milestone close re-reviews every entry. |
| T-vov-02 | Denial of service | An arch-qualified purl matches only the local arm64 image, leaving CI's amd64 `security-scan` red and blocking both deploys | medium | mitigate | Task 2's yq gate requires the exact qualifier-less string `pkg:apk/alpine/sqlite-libs@3.54.1-r0`, and trivy's Match ignores target qualifiers the constraint omits. Task 3 notes that the next CI push re-proves it on x86_64. |
| T-vov-03 | Denial of service | vite 7.3.8 breaks the build or a test, which turns CI's `test-frontend` red and blocks deploys | low | mitigate | Task 1 runs lint, the unit suite and the build, and the posture run builds the frontend image with `npm ci`. |
| T-vov-SC | Tampering | npm install of vite 7.3.8 | high | mitigate | Package Legitimacy Audit: vite is [VERIFIED], an existing direct dependency. Task 1's gate requires the lockfile integrity to equal the registry `dist.integrity` the planner recorded, and the lockfile diff to touch only vite. `npm ci` in the image build re-checks the integrity. No [ASSUMED]/[SUS] package, so no blocking checkpoint. |
</threat_model>

<verification>
- Task 1 gate: vite ^7.3.8 in package.json, lockfile resolves vite 7.3.8 with the registry integrity,
  and `cd frontend && npm run lint && npm run test && npm run build` is green.
- Task 2 gate: `.trivyignore.yaml` parses with four entries. The new entry's sole purl is the exact
  qualifier-less string. The Dockerfile has one new comment line and an unchanged RUN line.
- Task 3 gate: `bash scripts/security-scan.sh --posture` exits 0 with `SECURITY SCAN: PASSED` and the
  CVE-2026-119586 entry reported as matched.
- `git status --porcelain` is clean apart from orchestrator-owned planning docs, and no scan log or
  scratch file is in the repo.
</verification>

<success_criteria>
- The v6.6 close scan's two findings are resolved: vite is bumped, and sqlite-libs is triaged
  not-affected with a version-pinned, arch-neutral purl.
- The posture scan reads PASSED, so CLAUDE.md Close procedure step 0 is satisfied.
- The SUMMARY carries the verbatim `**Security posture:**` line and the four ignore-entry lines, ready
  for the v6.6 MILESTONES.md entry.
- No new test, guard or check was added (calibration rules 1 and 5).
</success_criteria>

<output>
Create `.planning/quick/261216-vov-fix-v6-6-close-scan-findings-vite-7-3-8-/261216-vov-SUMMARY.md` when done
</output>
