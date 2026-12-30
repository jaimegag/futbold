# Phase 155: Carried Debt Closure - Context

**Gathered:** 2026-12-27
**Status:** Ready for planning

<domain>
## Phase Boundary

The items carried from v7.0 are settled. `scripts/ci-check-maven-config.sh` turns CI red on the flag
spellings named in R-151-01 and R-151-02 (TEST-32), the comments in `backend/Dockerfile` say what is true
today (DOC-39), and the Maven Central download in every backend image build is recorded as a permanently
accepted decision with its reason (DOC-40).

This is the one approved extra round on this check (CLAUDE.md rule 2(a)): the existing script and its
existing suite are extended, and no other guard or suite is added. No workflow edit is expected and
nothing here is dispatched. Phase 156's run is the CI evidence.

</domain>

<decisions>
## Implementation Decisions

### The flag check
- **D-01:** `-D` and `--define` are treated as the same option. A file is red when either is followed by
  `test=` or `it.test=`, joined by nothing, `=`, whitespace or a line break. This covers `--define`, a line
  break, then `test=…`, which the roadmap does not name but Maven 3.9.16 honours (operator call).
- **D-02:** `--fail-never`, `-fn` and `maven.test.failure.ignore` are red too. `-fn` counts only as a whole
  token, so a token that merely contains those characters is not reported.
- **D-03:** Phase 151's D-04 stance holds, that a false reject beats a false accept.
  `-Dmaven.test.failure.ignore=false` may red, and `skip` stays matched in any capitalisation. The named
  harmless case, `-Dfoo.latest=1`, must pass, so a bare `test=` substring match is not an option.
- **D-04:** The check stays one pattern set over both `maven.config` and `jvm.config`. A split flag must
  still be reported with the file and the flag on one line, in the existing `<path>: <tokens>` shape.
- **D-05:** The existing behavior is kept: exit codes 0, 1 and 2, the NUL-byte handling, the `/` argument, and
  the exact PASSED line. The committed `backend/.mvn/` passes.
- **D-06:** Any later spelling is stated as accepted in the script header, not as a residual.

### The regression test
- **D-07:** New cases go into `scripts/__tests__/ci-check-maven-config.test.sh`: each new spelling (with the
  `it.test` forms and the split `--define`) red with the file and flag named, and `-Dfoo.latest=1` green. The
  new failing cases are run against the unchanged script first, and that red output goes in the SUMMARY.
- **D-08:** The assertion count and the coverage text for this suite in `scripts/__tests__/README.md` are
  updated in the same commit, because the suite checks its own count against that file.

### The Dockerfile
- **D-09:** Every stale comment in `backend/Dockerfile` is corrected, not only the sqlite ones (operator call).
  The sqlite comments say 3.54.1-r1 is published and that no `.trivyignore.yaml` entry covers CVE-2026-119586.
  The busybox comment says 1.37.0-r35 is published, and r32 stays named as the fixing version if it is mentioned.
- **D-10:** `brotli-libs` is removed from both the comments and the `apk upgrade` line, because the base now
  ships the fixed 1.2.1-r0 and the file's own rule says to drop it then. Confirm first that the linux/amd64
  base also ships it, since that is what CI builds and only arm64 was read here. If amd64 does not, keep the
  package and say so in the SUMMARY.
- **D-11:** After the edit, `bash scripts/security-scan.sh` runs once locally and must print
  `SECURITY SCAN: PASSED`. It builds the backend image itself, so no separate build is needed. A finding
  published in the meantime is handled under CLAUDE.md rule 2(b).

### The Maven Central record
- **D-12:** The decision is a row in `.planning/PROJECT.md` § "Key Decisions" with its reason: the same image
  build fetches every dependency from Central, so removing the Maven download would not let a deploy survive
  an outage.
- **D-13:** One comment line above `RUN ./mvnw --version` in `backend/Dockerfile` says the download is
  accepted and why. CLAUDE.md gets no entry for it.

### Closing the residuals in the live docs
- **D-14:** CLAUDE.md's bullet on the check (Testing & Verification) lists what is now caught and says a later
  spelling is accepted.
- **D-15:** Live `.planning/PROJECT.md` text that calls R-151-01 or R-151-02 open or a residual is updated to
  say Phase 155 closed them, including the IN-03 row in Key Decisions, the v7.0 summary and the v7.0 state
  block. The two Active items move to Validated at the phase close.
- **D-16:** Historical records are not edited: `.planning/MILESTONES.md`, `.planning/RETROSPECTIVE.md` and
  everything under `.planning/milestones/`. The archived 151-VERIFICATION.md will read `stale` once the script
  changes. That is accurate history, so it is neither re-verified nor re-fingerprinted.

### Claude's Discretion
- How the split forms are matched across lines, and the regex itself.
- The FOUND summary wording. "test-skipping flag(s)" no longer fits `--fail-never`, so it should be adjusted
  to cover flags that hide failures. Case 4 pins only its first 25 characters.
- How the new cases are grouped into fixtures.
- Whether the work is one plan or two.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirement and scope
- `.planning/ROADMAP.md` § "Phase 155: Carried Debt Closure": goal, SC1–SC5 and the probe note.
- `.planning/REQUIREMENTS.md`: TEST-32, DOC-39, DOC-40 and the Out of Scope table.
- `CLAUDE.md` § "Calibration — read before adding any test, guard, or hardening round": rules 1, 2 and 5.

### Where the items came from
- `.planning/milestones/v7.0-phases/151-skip-flag-ci-check/151-CONTEXT.md`: the check's original decisions (its D-04, D-05 and D-06 still hold).
- `.planning/milestones/v7.0-phases/151-skip-flag-ci-check/151-REVIEW-DISPOSITION.md`: R-151-01 and R-151-02 as recorded.
- `.planning/milestones/v7.0-phases/151-skip-flag-ci-check/151-02-SUMMARY.md`: the deploy that failed once on a Maven Central 404, which is where DOC-40 comes from.
- `.planning/milestones/quick/261224-jo5-SUMMARY.md`: the removal of the sqlite-libs `.trivyignore.yaml` entry.

### Files to change
- `scripts/ci-check-maven-config.sh`
- `scripts/__tests__/ci-check-maven-config.test.sh`
- `scripts/__tests__/README.md` § "ci-check-maven-config.test.sh"
- `backend/Dockerfile`
- `CLAUDE.md` § "Testing & Verification"
- `.planning/PROJECT.md`

### Read, not changed
- `.trivyignore.yaml`: holds no sqlite entry today.
- `scripts/security-scan.sh`: the D-11 check.

</canonical_refs>

<code_context>
## Existing Code Insights

### Probed on 2026-12-27 against Maven 3.9.16 (scratch project, value read back with `help:evaluate`)

| Spelling | File | Effect |
|---|---|---|
| `-fn`, `--fail-never`, `-fail-never` | maven.config | failure behavior becomes FAIL_NEVER |
| `-D test=Foo` and `-D it.test=Foo` on one line | maven.config | property set |
| `-D`, line break, `test=Foo` | maven.config | property set |
| `--define=test=Foo` | maven.config | property set |
| `--define`, line break, `test=Foo` (and `it.test`) | maven.config | property set |
| `--define test=Foo` on one line | maven.config | Maven refuses to start (unrecognized option) |
| `-Dmaven.test.failure.ignore`, also split by a line break | maven.config | `true` |
| `-Dtest=Foo`, `-Dmaven.test.failure.ignore=true` | jvm.config | property set |
| `-fn`, `-D test=Foo` | jvm.config | the JVM refuses to start |

Maven reads each line of `maven.config` as one argument. The two spellings that stop Maven from starting are
already loud, so whether the check reds them does not matter.

### Package versions read on 2026-12-27
- `eclipse-temurin:21-jre-alpine` (the local copy matches the registry digest, read on arm64) ships brotli-libs
  1.2.1-r0, busybox 1.37.0-r31, openssl 3.5.9-r1 and sqlite-libs 3.53.4-r0.
- Alpine v3.24 publishes, for x86_64: brotli-libs 1.2.1-r0, busybox and ssl_client 1.37.0-r35, openssl and
  libcrypto3 3.5.10-r0, sqlite-libs 3.54.1-r1.

### Established Patterns
- The script matches with a line-based `grep -aoiE`, so it cannot see across a line break today.
- `grep` is GNU on the CI runner and BSD on the operator's Mac, so the matching must behave the same on both.
- `verify_own_assertion_count` in `scripts/__tests__/_helpers.sh` compares the suite's count (24 today) with
  `scripts/__tests__/README.md`.

### Integration Points
- Both workflows already run the script in `test-backend` and the suite in `test-scripts`. Neither changes.

</code_context>

<specifics>
## Specific Ideas

- `bash scripts/__tests__/doc-links.test.sh` runs after the CLAUDE.md edit, in a clean checkout.
- Phase 154's VERIFICATION.md covers none of the files changed here, so it stays current.

</specifics>

<deferred>
## Deferred Ideas

None. The five todo matches were keyword noise (Spring Boot 4, Postgres 18, the gsd-core monitor) or belong to
Phase 156 (app hardening, the first public deploy log), so none was folded.

</deferred>

---

*Phase: 155-Carried Debt Closure*
*Context gathered: 2026-12-27*
