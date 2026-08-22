# Phase 78: Import Guard Hardening - Pattern Map

**Mapped:** 2026-08-05
**Files analyzed:** 5 (all modified in place; no new files expected)
**Analogs found:** 5 / 5 (all analogs are sibling files within the same 5-file set — this is a
self-referential hardening phase, not a new-feature phase)

**Note on scope:** This phase creates no new files. All five files in scope already exist and are
being modified. Consequently every "analog" below is the file's own current state (the pattern to
extend, not replace) plus one genuinely external analog — `scripts/seed-demo.sh`'s `guard_url()` —
which is the only pre-existing code elsewhere in the repo that already does related query-string /
multi-host / userinfo boundary handling. RESEARCH.md's `## Code Examples` section already contains
tested, empirically-verified replacement code for the two hardest pieces (`_parse_db_url`, the
sentinel mechanism) — prefer copying those verbatim over re-deriving them.

## File Classification

| File | Role | Data Flow | Closest Analog | Match Quality |
|------|------|-----------|-----------------|---------------|
| `scripts/lib/confirm-target.sh` | utility (sourced lib) | transform (URL string → sanitized/derived values) | itself (current 64-line version) + `scripts/seed-demo.sh::guard_url()` for query-string/multi-host rejection idiom | exact (self) / role-match (seed-demo) |
| `scripts/db-import-railway.sh` | script / controller-equivalent (destructive ops entrypoint) | request-response (interactive prompt → destructive DB call) | `scripts/db-import-cloudsql.sh` (sibling importer, same guard-call shape) | exact |
| `scripts/db-import-cloudsql.sh` | script / controller-equivalent (destructive ops entrypoint) | request-response (interactive prompt → destructive DB call) | `scripts/db-import-railway.sh` (sibling importer, same guard-call shape) | exact |
| `scripts/__tests__/confirm-target.test.sh` | test | batch (golden-matrix assertions + structural CI assertions) | itself (existing `[D-09]` structural block, golden-matrix blocks) | exact |
| `docs/DB-MIGRATION.md` | config/doc | — | itself (existing Limitations section, lines 135-149, and Test Coverage section, lines 160-198) | exact |

## Pattern Assignments

### `scripts/lib/confirm-target.sh` (utility, transform)

**Analog:** its own current implementation (below) — extend, don't discard the file-header
CALLER CONTRACT / D-01 scope-boundary comment blocks, only update their content.

**Current implementation to replace** (`scripts/lib/confirm-target.sh:20-33`, the two independent
sed-based functions D-10 collapses into one shared decomposition):
```bash
# CR-01: show the ACTUAL target derived from the connection URL.
# Strip the user:pass@ userinfo so the password never hits the terminal.
sanitize_db_url() {
  local url="$1"
  printf '%s' "${url}" | sed -E 's#^([a-zA-Z][a-zA-Z0-9+.-]*://)[^@/]*@#\1#'
}

# D-03: derive the target DB name from the connection URL (path segment after the last '/',
# stripping any '?query' suffix) — never hardcode it, and never echo the raw URL with userinfo.
derive_target_db() {
  local url="$1"
  printf '%s' "${url}" | sed -E 's#.*/([^/?]+)(\?.*)?$#\1#'
}
```

**Replacement pattern (D-10) — copy verbatim from RESEARCH.md `## Architecture Patterns → Pattern
1`** (tested against all 17 existing golden-matrix cases + 4 sanctioned flips + 4 new edge cases,
zero `sed` invocations, bash-3.2.57-safe): the `_parse_db_url` function shown at
`78-RESEARCH.md:235-294`. `sanitize_db_url` and `derive_target_db` become thin wrappers that call
`_parse_db_url` and read `_P_USERINFO`/`_P_HOSTLIST`/`_P_DBNAME`/return code.

**Sentinel pattern (D-06) — copy verbatim from RESEARCH.md `## Code Examples → "Sentinel-setting
inside confirm_target_db"`** (`78-RESEARCH.md:594-619`). Key non-negotiable: the sentinel
assignment (`CONFIRM_TARGET_DB_OK=1`) must NOT be `local` — Pitfall 1 in RESEARCH.md documents this
exact failure mode killing the success path silently.

**Header/CALLER CONTRACT comment update (Pitfall 5):** the current header block
(`scripts/lib/confirm-target.sh:1-19`) states `sanitize_db_url`/`derive_target_db` perform "no I/O"
implicitly (no I/O is mentioned but the D-01 scope-boundary block needs a line added: both
functions may now write one line to stderr and return non-zero on a fail-closed condition; callers
must use a bare, unchained `VAR="$(fn)"` assignment). Update in place, don't append a new block.

**External analog for query-string rejection idiom** — `scripts/seed-demo.sh:26-42`
(`guard_url()`), the one place in the repo that already rejects a query string and a multi-host
list outright with an actionable two-line stderr message:
```bash
guard_url() {
  # $1 = label, $2 = url
  local label="$1" url="$2" no_scheme hostpart host name
  if [[ "${url}" == *"?"* ]]; then
    echo "Error: refusing to run — ${label} contains a query string." >&2
    echo "libpq treats '?host=' / '?dbname=' as real connection parameters, which can override the host and database this guard checks." >&2
    exit 1
  fi
  ...
  if [[ "${hostpart}" == *","* ]]; then
    echo "Error: refusing to run — ${label} specifies a multi-host failover list." >&2
    echo "Only a single localhost target is allowed; psql could otherwise fail over to a remote host." >&2
    exit 1
  fi
```
Mirror this two-line "what/why" stderr message shape for D-05's abort messages in
`_parse_db_url` — `78-RESEARCH.md:244-289` already does this (single-line variant); keep the
message specific and actionable, matching this file's established tone, and never echo the raw URL
(seed-demo.sh's `${label}` substitution names the *variable*, not the value — same discipline
applies here).

---

### `scripts/db-import-railway.sh` (script, request-response)

**Analog:** `scripts/db-import-cloudsql.sh` (near-identical guard-call shape; the two files must
stay structurally parallel since `confirm-target.test.sh`'s `[D-09]` loop iterates both with the
same assertions).

**Current guard-call site to extend** (`scripts/db-import-railway.sh:42-47`):
```bash
# Type-to-confirm guard (D-03): sourced from lib/confirm-target.sh.
TARGET_DB="$(derive_target_db "${RAILWAY_DATABASE_URL}")"
confirm_target_db "${RAILWAY_DATABASE_URL}"

# ── 3. Truncate + Import ───────────────────────────────────────────────────────
psql "${RAILWAY_DATABASE_URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"
```

**New sentinel-check line (D-09) to insert between `confirm_target_db` and the `TRUNCATE` line** —
copy verbatim from RESEARCH.md `## Code Examples → "Importer-side check at the danger site"`
(`78-RESEARCH.md:621-637`):
```bash
# [D-06/D-09] AR-01: confirm_target_db sets CONFIRM_TARGET_DB_OK in THIS shell on success.
# A subshell-wrapped or re-inlined call leaves it unset -- fail closed here, at the danger
# site, regardless of how the call above was made.
if [[ "${CONFIRM_TARGET_DB_OK:-}" != "1" ]]; then
  echo "Aborted: the confirmation guard did not complete successfully in this shell." >&2
  exit 1
fi
```
Placement per D-09: at the danger site, immediately before the `TRUNCATE` psql call, not centralized
in the lib.

**Do not chain `TARGET_DB="$(derive_target_db ...)"` with `&&`/`||`** (Pitfall 2) — keep it a bare
unchained assignment exactly as it is today at line 43; `errexit` alone is sufficient for D-01
fail-closed on that line once `_parse_db_url` fails closed internally.

---

### `scripts/db-import-cloudsql.sh` (script, request-response)

**Analog:** `scripts/db-import-railway.sh` (identical treatment; only the proxy-start block at
lines 22-36 differs and is out of scope — Phase 77 D-05 already refused to reorder the guard ahead
of the proxy, and this phase does not revisit that).

**Current guard-call site to extend** (`scripts/db-import-cloudsql.sh:65-70`):
```bash
# Type-to-confirm guard (D-03): sourced from lib/confirm-target.sh.
TARGET_DB="$(derive_target_db "${CLOUDSQL_DATABASE_URL}")"
confirm_target_db "${CLOUDSQL_DATABASE_URL}"

# ── 4. Truncate + Import ───────────────────────────────────────────────────────
psql "${CLOUDSQL_DATABASE_URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"
```
Apply the identical sentinel-check insertion as `db-import-railway.sh` above, substituting
`${CLOUDSQL_DATABASE_URL}` where relevant (the check itself references only `CONFIRM_TARGET_DB_OK`,
no URL variable, so the line is byte-identical between the two importers).

**Phase 79 collision note (integration point, not a pattern):** Phase 79 also edits this file to
parameterize `SQL_INSTANCE_CONN`/`SQL_DATABASE` (currently hardcoded at
`scripts/db-import-cloudsql.sh:10`). Keep this phase's edit to the guard-call site tight and
localized (the sentinel-check block only) so Phase 79 rebases cleanly — do not touch lines 1-36
(the `SQL_INSTANCE_CONN` variable block and proxy-start block) beyond what D-10's shared parser
change requires.

---

### `scripts/__tests__/confirm-target.test.sh` (test, batch)

**Analog:** its own existing structural blocks — extend the same idioms, don't introduce a new
style.

**1. Golden-matrix cases to flip in place (D-11)** — same case numbers/inputs, new expected
values, `KNOWN LIMITATION` → `HARDENED`, comment cites OPS-13. Four sites:
- `sanitize_db_url` case 9, lines 86-94 (raw slash in password: was pass-through, now fails closed)
- `derive_target_db` case 8, lines 127-135 (trailing slash: was whole-URL-with-userinfo, now `futbold`)
- `derive_target_db` case 9, lines 137-142 (no path: was authority-with-userinfo, now fails closed)
- `derive_target_db` case 10, lines 144-151 (`?query`-slash: was `x`, now `futbold`)

Exact replacement expected-value strings and PASS-transcript are already given in RESEARCH.md's
`## Architecture Patterns → Pattern 1 → "Empirical result"` block (`78-RESEARCH.md:302-336`) — use
those literal case labels (`"9: HARDENED (OPS-13/D-04) ..."` etc.) so the diff reads as a
deliberate before/after per D-11.

**2. D-12 in-file sanction block** — add a dedicated comment block (new, no existing analog to copy
verbatim, but placed adjacent to the flipped cases) naming the four sanctioned expected-value
changes with their requirement IDs (OPS-13, D-01–D-04), mirroring the tone of the existing
`KNOWN LIMITATION` comments being replaced (lines 86-90, 127-131, 137-139, 144-147) — same
"what goes wrong / why / citation" structure, now framed as "was, now is, because."

**3. New credential-non-leak case (OPS-13 test-map row)** — no direct existing case to copy, but
follow the `assert_not_contains` idiom already defined locally in this file at lines 236-246 (NOT a
`_helpers.sh` export — this suite defines its own inverse-of-`assert_contains` helper). Pattern:
assert `SYN_PW` never appears in the combined output of the D-04 raw-slash-password input.

**4. New `[D-09]`-style positive+ordering block (D-07)** — copy verbatim from RESEARCH.md
`## Code Examples → "New CI assertions to add alongside the existing [D-09] block"`
(`78-RESEARCH.md:640-657`), placed directly beside the existing `[D-09]` loop at
`confirm-target.test.sh:384-417` (per D-08, layer alongside, don't replace):
```bash
for SUBJECT_IMPORTER in "${SUBJECT_RAILWAY}" "${SUBJECT_CLOUDSQL}"; do
  IMPORTER_NAME="$(basename "${SUBJECT_IMPORTER}")"
  assert_grep "${IMPORTER_NAME}: sentinel token present" \
    "CONFIRM_TARGET_DB_OK" "${SUBJECT_IMPORTER}"
  FLAT="$(tr '\n' ' ' < "${SUBJECT_IMPORTER}")"
  if echo "${FLAT}" | grep -qE 'CONFIRM_TARGET_DB_OK.*TRUNCATE'; then
    echo "  PASS: ${IMPORTER_NAME}: sentinel check precedes the destructive TRUNCATE"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${IMPORTER_NAME}: sentinel check missing or appears after TRUNCATE"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
done
```

**5. New dynamic regression-proof case (the single most important new test, per RESEARCH.md
Validation Architecture)** — copy verbatim from RESEARCH.md `## Code Examples → "Dynamic proof the
sentinel fails closed on a real subshell-wrap regression"` (`78-RESEARCH.md:660-669`), placed after
the existing `run_confirm`/typed-name-comparison block (after line 224) since it reuses
`CONFIRM_URL` from that section:
```bash
CONFIRM_TARGET_DB_OK=""
( : ; confirm_target_db "${CONFIRM_URL}" ) > /dev/null 2>&1 < <(printf '%s\n' "futbold") || true
assert_eq "sentinel unset after subshell-wrapped call, even on a MATCHING typed name" \
  "" "${CONFIRM_TARGET_DB_OK}"
```

**6. Happy-path extension (Pitfall 1 catch)** — extend the existing `run_confirm "futbold"` case at
line 174 to also `assert_eq` that `CONFIRM_TARGET_DB_OK` is `"1"` after a correct bare-statement
call, catching the case where a stray `local` on the sentinel silently blocks legitimate imports.
Follow the existing `assert_eq` call shape used throughout this block (line 175 is the direct
template).

**7. Pitfall 3 — repoint the `[D-09]` "sed literal appears exactly once" assertions**
(`confirm-target.test.sh:378-379, 422-425`): `SANITIZE_SED_LITERAL`/`DERIVE_SED_LITERAL` and their
`grep -cF` assertions only make sense if the lib still contains those literal sed strings. Since
D-10's recommended shape uses zero `sed` (parameter expansion instead), these two assertions must
be repointed to a new distinctive marker — e.g. `assert_eq "lib: _parse_db_url appears exactly
once" "1" "$(grep -cF "_parse_db_url()" "${SUBJECT_LIB}")"`. This is a required edit, not optional
— flagged explicitly by RESEARCH.md Pitfall 3.

**Existing helper library already sourced, reuse don't reinvent** (`_helpers.sh:16-27`, referenced
at `confirm-target.test.sh:30`):
```bash
assert_eq() {
  local label="$1" expected="$2" actual="$3"
  if [[ "${expected}" == "${actual}" ]]; then
    echo "  PASS: ${label}"; PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label}"
    echo "        expected: $(printf '%q' "${expected}")"
    echo "        actual:   $(printf '%q' "${actual}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}
```

---

### `docs/DB-MIGRATION.md` (doc/config)

**Analog:** its own current Limitations section (lines 135-149) and Test Coverage section
(lines 160-198) — both need to reflect the same D-11/D-13 before/after these code changes carry.

**Pattern (D-13):** describe current behavior plus a dated "was" note — replace the
"KNOWN LIMITATION" framing at `docs/DB-MIGRATION.md:135-149` with the new HARDENED behavior for
all four shapes, plus a short note "previously known limitations, closed in v4.2" citing OPS-13.
No verbatim code excerpt applies here (prose doc), but the required content mirrors exactly the
four case labels flipped in `confirm-target.test.sh` (trailing-slash, no-path, `?query`-slash,
raw-slash-password) so the doc and the test file's D-12 sanction block tell the same story from two
audiences (auditor reads the test file first, operator reads the doc).

**Test-coverage split (must stay accurate, lines 160-198):** the new dynamic regression-proof case
and the new positive+ordering CI assertion move from "not covered" to "Directly exercised" in
whichever of the three coverage buckets this doc uses — update the table row(s) for
`confirm-target.test.sh`'s coverage of AR-01/OPS-14 to reflect the new sentinel mechanism rather
than describing the old negative-regex-only approach.

---

## Shared Patterns

### Fail-closed via `errexit` on bare `VAR="$(fn)"` (D-01 mechanism)
**Source:** verified in `78-RESEARCH.md:446-461` (empirical transcript on this box).
**Apply to:** `sanitize_db_url`, `derive_target_db` inside `confirm-target.sh` — no explicit `exit`
needed on failure; `return 1` plus each importer's own `set -euo pipefail` is sufficient, *provided*
the call site is a bare, unchained assignment (`TARGET_DB="$(derive_target_db "$URL")"`), never
followed by `&&`/`||` (Pitfall 2).

### Non-`local` sentinel global assignment (D-06 mechanism)
**Source:** `78-RESEARCH.md:594-619` (Code Examples), verified propagation matrix at
`78-RESEARCH.md:354-385`.
**Apply to:** `confirm_target_db` in `scripts/lib/confirm-target.sh` (sets `CONFIRM_TARGET_DB_OK`)
and both importers (check it at the danger site). Never declare the sentinel `local` — that is
Pitfall 1, the single most consequential implementation mistake this phase can make.

### Danger-site placement, not lib-centralized (D-09)
**Source:** current importer structure — both `scripts/db-import-railway.sh` and
`scripts/db-import-cloudsql.sh` already place the `TRUNCATE` call as the very next statement after
the guard block (lines 46-47 and 69-70 respectively). The new sentinel-check line goes directly
between the guard call and that `TRUNCATE`, in each importer individually — a lib-level check would
itself be re-inlinable/subshell-wrappable, reproducing the exact problem being solved.

### Structural CI assertion idiom: flatten-then-regex (D-07/D-08 shared mechanism)
**Source:** `assert_not_grep_re_flat`, `scripts/__tests__/confirm-target.test.sh:366-376`.
**Apply to:** both the existing negative check (kept unchanged per D-08) and the new positive
sentinel-ordering check (D-07) — same `tr '\n' ' ' | grep -qE` flattening technique, applied to a
different token pair (`CONFIRM_TARGET_DB_OK` / `TRUNCATE` instead of `$(`|backtick /
`confirm_target_db`).

### Synthetic-only credentials in tests
**Source:** `SYN_USER="SYNTHETIC_USER"` / `SYN_PW="SYNTHETIC_PW"`,
`scripts/__tests__/confirm-target.test.sh:48-49`, reused throughout the file.
**Apply to:** any new golden-matrix case, the credential-non-leak assertion, and the dynamic
regression-proof case — no real host or credential may appear in any new test string.

### Scratch-file discipline in tests
**Source:** `CT_TMPDIR="$(mktemp -d)"` + single consolidated `trap 'rm -rf ...' EXIT`,
`scripts/__tests__/confirm-target.test.sh:273-274, 440-444`.
**Apply to:** any new test scaffolding this phase adds — no scratch files inside the repo tree
(CLAUDE.md rule, already enforced by this suite's own comments at lines 271-272, 440-441).

## No Analog Found

None. All five in-scope files already exist with a current implementation to extend, and
RESEARCH.md supplies tested replacement code for the two novel mechanisms (`_parse_db_url`,
sentinel). No new files are anticipated by CONTEXT.md or RESEARCH.md.

## Metadata

**Analog search scope:** `scripts/`, `scripts/lib/`, `scripts/__tests__/`, `docs/DB-MIGRATION.md`,
plus `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/` for prior-decision context
(read via CONTEXT.md/RESEARCH.md citations, not re-read directly here).
**Files scanned:** `scripts/lib/confirm-target.sh`, `scripts/__tests__/confirm-target.test.sh`,
`scripts/db-import-railway.sh`, `scripts/db-import-cloudsql.sh`, `scripts/seed-demo.sh`,
`scripts/__tests__/_helpers.sh`.
**Pattern extraction date:** 2026-08-05
