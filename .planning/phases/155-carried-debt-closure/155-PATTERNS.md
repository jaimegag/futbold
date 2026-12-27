# Phase 155: Carried Debt Closure - Pattern Map

**Mapped:** 2026-12-27
**Files analyzed:** 6 (all edited in place; no new files)
**Analogs found:** 6 / 6 (each file is its own analog)

## File Classification

| Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `scripts/ci-check-maven-config.sh` | utility (CI gate) | file-I/O, transform | itself | exact |
| `scripts/__tests__/ci-check-maven-config.test.sh` | test | file-I/O | itself, cases 3, 4, 8 | exact |
| `scripts/__tests__/README.md` | doc | - | its own lines 56-73 | exact |
| `backend/Dockerfile` | config | batch (image build) | its own comment block, lines 2 and 13-19 | exact |
| `CLAUDE.md` | doc | - | its own line 163 | exact |
| `.planning/PROJECT.md` | doc | - | its own Key Decisions rows | exact |

## Pattern Assignments

### `scripts/ci-check-maven-config.sh`

**Pattern** (lines 34-36)
```bash
# D-04: a whitespace-delimited token is offending when it contains `skip` in any
# capitalisation, `failIfNoSpecifiedTests`, `-Dtest=` or `-Dit.test=`.
PATTERN='[^[:space:]]*(skip|failifnospecifiedtests|-dtest=|-dit\.test=)[^[:space:]]*'
```

**Match and report** (lines 83-97)
```bash
  # grep exit 0 = match, 1 = no match, anything else = error (fail closed). `-a` reads a
  # file holding a NUL byte as text, so the line still names the flag, not "Binary file".
  hits="$(grep -aoiE -e "${PATTERN}" -- "${path}")" && rc=0 || rc=$?
  if [[ "${rc}" -eq 0 ]]; then
    joined="$(printf '%s\n' "${hits}" | tr '\n' ' ')"
    joined="${joined% }"
    echo "${shown}: ${joined}"
    FOUND=1
    LAST_STATUS="found"
  elif [[ "${rc}" -eq 1 ]]; then
    LAST_STATUS="clean"
  else
    echo "MAVEN CONFIG CHECK: COULD NOT RUN (grep exit ${rc} on ${shown})"
    exit 2
  fi
```

**FOUND summary** (line 106; case 4 pins only the first 25 characters, `MAVEN CONFIG CHECK: FOUND`)
```bash
  echo "MAVEN CONFIG CHECK: FOUND test-skipping flag(s) above; Maven applies these files to every build, including CI's verify. Remove them."
```

**Header text to rewrite** (lines 20-29): lines 24-27 say the selector part is two literal spellings and that `--define=test=...` and split `-D test=...` "are not caught (a recorded residual ...)". D-06 replaces this with "any later spelling is accepted". Line 29 is the `Implements:` line to extend. Lines 4-5 and 34-35 also describe only skip and selector flags.

**Constraints on the change**
- `grep` is line-based, so split forms (D-01) need the lines joined first, or an equivalent. If a pipeline does the joining, keep the fail-closed rule: any status other than 0 or 1 exits 2, and the `-r` check (lines 78-81) stays ahead of it.
- A matched split form must print on one line (D-04). CR is in `[[:space:]]`, so consider CRLF files.
- `-fn` must be a whole token (D-02). Anchoring with `(^|[[:space:]])` puts the whitespace into the `-o` hit, so trim it; case 4 asserts exact output lines. Avoid `\b`, `\s` and `-P` (BSD and GNU must agree).
- `-fail-never` (single dash) is also honoured by Maven (CONTEXT probe table).
- Keep `-a` and `-i` (D-05, D-03). `-i` also makes `-fn` and `-D` match any capitalisation; `-d` matching like `-D` is a false reject that D-03 allows, but `-Dfoo.latest=1` must pass.

### `scripts/__tests__/ci-check-maven-config.test.sh`

**Red case** (lines 77-84)
```bash
# ── Case 3: a skip flag in jvm.config alone is red (D-05) ────────────────────
FX3="${TMPDIR_ROOT}/case3"
mkdir -p "${FX3}"
printf '%s\n' '-DskipTests=true' > "${FX3}/jvm.config"
run_gate "${FX3}"
assert_eq "[D-07] case 3: jvm.config with -DskipTests=true exits 1" "1" "${GATE_CODE}"
assert_contains "[D-07] case 3: output names jvm.config and the flag" "${FX3}/jvm.config: -DskipTests=true" "${GATE_OUT}"
assert_not_contains "[D-07] case 3: only the offending file is reported (no maven.config line)" "${FX3}/maven.config:" "${GATE_OUT}"
```

**Green case** (lines 118-127, the shape for `-Dfoo.latest=1`)
```bash
printf '%s\n' '-T 1C' > "${FX6}/maven.config"
: > "${FX6}/jvm.config"
run_gate "${FX6}"
assert_eq "[D-07] case 6: flag-free and 0-byte files exit 0" "0" "${GATE_CODE}"
assert_eq "[D-07] case 6: output is the exact PASSED line with both files clean" \
  "MAVEN CONFIG CHECK: PASSED (${FX6}/maven.config clean, ${FX6}/jvm.config clean)" \
  "${GATE_OUT}"
```

- Line break fixtures: `printf '%s\n' '--define' 'test=Foo'` writes two lines.
- New cases go after case 9 (lines 144-146), before the footer (lines 148-158: `print_results`, `verify_own_assertion_count`, exit). Label style is `[tag] case N: ...`.
- Header lines 15-18 mention "any spelling outside the D-04 shape"; update to the new shape.
- D-07: run the new failing cases against the unchanged script first and put the red output in the SUMMARY.

### `scripts/__tests__/README.md` (lines 56-73, same commit, D-08)

Line 62 lists "D-04's three shapes (any `skip` ..., `failIfNoSpecifiedTests`, `-Dtest=` and `-Dit.test=`)". Lines 69-72:
```
directory is built in a `mktemp -d` and removed on exit; nothing is committed. It was
red-checked at Phase 151 against a stub subject that always exits 0. Deliberately does
**not** verify the workflow wiring (no static pin, by design) or any spelling outside
the D-04 shape. **24 assertions.**
```
`verify_own_assertion_count` (`scripts/__tests__/_helpers.sh` lines 166-203) requires exactly one figure in the subsection; a second number written in the same "N assertions" form fails the suite.

### `backend/Dockerfile`

**Lines 2-6** (the D-13 line goes above line 6, in the style of line 2)
```dockerfile
# mvnw needs unzip (busybox provides it here): without it the wrapper fetches the .tar.gz, which fails the pinned .zip sha256.
WORKDIR /app
COPY mvnw ./
COPY .mvn .mvn
RUN ./mvnw --version
```

**Lines 13-19** (D-09, D-10)
```dockerfile
# CVE-2026-111497 (HIGH): the base ships brotli-libs 1.2.0-r1; Alpine v3.24 publishes 1.2.1-r0.
# CVE-2026-140044 (HIGH): the base ships busybox, busybox-binsh and ssl_client 1.37.0-r31; Alpine v3.24 publishes 1.37.0-r32.
# CVE-2026-107494 (HIGH): the base ships libcrypto3, libssl3 and openssl 3.5.9-r1; Alpine v3.24 publishes 3.5.10-r0.
# CVE-2026-119373 (HIGH): the base ships sqlite-libs 3.53.4-r0; Alpine v3.24 publishes 3.54.1-r0.
# CVE-2026-119586 (HIGH): needs sqlite-libs 3.54.1-r1; Alpine v3.24 publishes only 3.54.1-r0 so far, so it is triaged not-affected in .trivyignore.yaml until then.
# Drop each package from this line once eclipse-temurin:21-jre-alpine ships it at or above the fixed version.
RUN apk upgrade --no-cache brotli-libs busybox busybox-binsh ssl_client libcrypto3 libssl3 openssl sqlite-libs
```
Comment form: `CVE (HIGH): the base ships <pkg> <ver>; Alpine v3.24 publishes <ver>.` Remove line 13 and `brotli-libs` on line 19 only after confirming the linux/amd64 base ships 1.2.1-r0. Then run `bash scripts/security-scan.sh` (D-11).

### `CLAUDE.md` (line 163, D-14)
```
- **`test-backend` in both workflows fails on a skip-shaped flag in a `maven.config` or `jvm.config` file in `backend/.mvn/`** (any `skip` in any case, `failIfNoSpecifiedTests`, `-Dtest=` or `-Dit.test=`), naming the file and the flag, through `scripts/ci-check-maven-config.sh`, proved by `scripts/__tests__/ci-check-maven-config.test.sh` (TEST-31, Phase 151).
```
"skip-shaped" no longer covers failure-hiding flags. Run `bash scripts/__tests__/doc-links.test.sh` in a clean checkout afterwards.

### `.planning/PROJECT.md`

Live lines that name the items:

| Line | Content | Action |
|---|---|---|
| 97-98 | v7.1 target features (stated as goals) | none needed |
| 116 | v7.0 summary: "R-151-01 and R-151-02 are named residuals. Phase 151" (starts on 114, wraps onto 117) | D-15: say Phase 155 closed them |
| 145 | v6.6 summary: IN-03 already "closed it" | none |
| 1185 | Validated TEST-31: "skip-shaped flag", IN-03 closed; names no R-151 id | none required |
| 1198-1199 | Active items | move to Validated at phase close |
| 1570 | Key Decisions IN-03 row | D-15 |
| 1587 | v7.0 state block: "residuals carried: R-151-01, R-151-02, the Maven-from-Central fetch, and the `bab25d2a` CI open point." (starts on 1586) | D-15; D-12 also settles the Maven fetch. `bab25d2a` stays open |
| 1600 | v6.6 state block: "Named residual carried: IN-03." | historical state at that close; leave |
| 2108 | dated v7.1 start footer | history; leave |

**Line 1570, current row**
```
| IN-03 closed by a **fail-closed script step** in `test-backend`, not a wider guard | Outside contributors made it an accident class again, so rule 1 no longer screens it out; `--define`/split `-D` spellings stay residuals under rule 2(a) | ✓ Good — v7.0 (TEST-31, R-151-01/02) |
```

**New row (D-12):** header at line 1359 is `| Decision | Rationale | Outcome |`; the table's last row is line 1574. Row shape (line 1569):
```
| Branding values are **repository secrets, not variables**, and CI **masks the Cloud Run hosts** before any step prints them | Variables print in clear in run logs, which became public with the repository | ✓ Good — v7.0 (PUB-02, Phase 150) |
```

## Shared Patterns

- **Exit and banner contract** (`ci-check-maven-config.sh` lines 18, 105-111): 0 PASSED, 1 FOUND, 2 COULD NOT RUN; the PASSED line is unchanged (D-05).
- **Not edited** (D-16): `.planning/MILESTONES.md`, `.planning/RETROSPECTIVE.md`, `.planning/milestones/**`. No workflow edit.

## No Analog Found

No file lacks one. The one new technique is matching across a line break: the script has no existing example of it (only the line-based `grep` above).
