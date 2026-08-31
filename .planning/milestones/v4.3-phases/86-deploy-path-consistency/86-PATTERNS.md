# Phase 86: Deploy Path Consistency - Pattern Map

**Mapped:** 2026-08-29
**Files analyzed:** 5 (3 modified scripts, 2 modified test suites; no new files)
**Analogs found:** 5 / 5

**Line budget note (Phase 85 D-09):** `scripts/__tests__/` is at **5,997 lines** against the
**6,019** ceiling — only 22 lines of headroom. Both work items in this phase (OPS-18 test cases,
RUN-06 assertion) MUST extend an existing suite (`confirm-target.test.sh`, `ci-wiring.test.sh`).
Do NOT create a new `*.test.sh` file. Budget every added line; keep additions terse (reuse
existing helpers — `assert_eq`, `assert_grep_regex`, `run_derivation` — rather than writing new
ones).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `scripts/lib/confirm-target.sh` (extend `_parse_db_url` or add a sibling function) | utility (shared shell lib, sourced not executed) | transform (URL string → validated decomposition) | itself — `_parse_db_url`'s existing query-stripping line 63 is the pattern to extend | exact (self-extension) |
| `scripts/deploy-cloudrun.sh` (add gate call) | config/deploy script | request-response (shells out to `gcloud`/`docker`) | `.github/workflows/ci-cloudrun.yml`'s "Verify VITE_API_URL matches the backend service origin" step (~line 182) | exact — same gate, different caller |
| `scripts/__tests__/confirm-target.test.sh` (add cases for the 5-param rejection) | test | transform / golden-matrix | its own existing cases 2, 3, 9, 10 (query-string and fail-closed matrix) | exact (self-extension) |
| `scripts/__tests__/ci-wiring.test.sh` (add RUN-06 min-instances consistency assertion) | test | static/structural (parses YAML + bash literals) | its own existing `[D-13]` block (lines 270-320: `assert_grep_regex` env-key pins, `PORT80_COUNT`/`MININSTANCES1_COUNT` grep-based literal counts, step-ordering `line_of` helper) | exact (self-extension) |
| `scripts/__tests__/README.md` (assertion-count bump) | config/doc | — | its own existing per-suite count lines (20-101) | exact |

No new files are created. Every change is either a small addition inside an existing shared
library function or an extension of an existing test suite — consistent with the D-09 line
budget and the "prefer extending over creating" instruction in CONTEXT.md.

## Pattern Assignments

### `scripts/lib/confirm-target.sh` — OPS-18 five-parameter rejection

**Analog A (the shape to learn from, NOT copy — D-02):** `scripts/seed-demo.sh` lines 26-36,
`guard_url()`:
```bash
guard_url() {
  # $1 = label, $2 = url
  local label="$1" url="$2" no_scheme hostpart host name
  # Reject a query string outright: libpq honours `?host=`/`?dbname=` parameters, which
  # would silently override whatever the rest of the URL appears to say.
  if [[ "${url}" == *"?"* ]]; then
    echo "Error: refusing to run — ${label} contains a query string." >&2
    echo "libpq treats '?host=' / '?dbname=' as real connection parameters, which can override the host and database this guard checks." >&2
    exit 1
  fi
```
Do not copy the blanket `*"?"*` rejection — D-02 requires `sslmode=require` and similar to keep
passing. This is included only so the divergence is visible and deliberate, per CONTEXT.md D-02.

**Analog B (the pattern to actually extend):** `_parse_db_url`'s own query-string handling,
`scripts/lib/confirm-target.sh` lines 61-63:
```bash
  rest="${url#*://}"
  before_frag="${rest%%#*}"
  before_query="${before_frag%%\?*}"
```
This is pure bash parameter expansion (no sed/grep — deliberate per Phase 78, cited in the file's
own header comment at lines 44-46). The new rejection must be implemented the same way: bash
`case`/`[[ ]]` glob or parameter-expansion matching over the query-string portion
(`"${before_frag#*\?}"`, i.e. everything AFTER the first `?`), never an external tool.

**Where it plugs in:** `_parse_db_url` computes `before_query` at line 63 by stripping everything
from `?` onward — the query string itself (`"${before_frag#*\?}"`) is available but currently
discarded. The five-parameter check needs to inspect that discarded segment BEFORE it's thrown
away, and abort using the exact same fail-closed idiom as the other four `_parse_db_url` abort
sites (lines 56, 86, 90, 116):
```bash
    *)
      echo "Aborted: <specific reason>." >&2
      return 1
      ;;
```
Case-insensitive matching (D-01) — the codebase's existing case-insensitivity idiom is
`shopt -s nocasematch` or `${var,,}` lowercasing before a `case`/`[[ ]]` comparison; nothing in
this file does either yet, so pick one and note it inline (a bash-native comparison, not `grep -i`,
to preserve the "no external tool" invariant from Analog B).

**Do NOT touch `sanitize_db_url`** (lines 134-146) — its comment block (125-134, referenced in
CONTEXT.md canonical_refs) explains the query string is deliberately preserved in DISPLAY output.
The five-param check is a separate validation gate, not a display change; it should reject before
`sanitize_db_url`/`derive_target_db` are ever called with a rejected URL, or (more likely, since
both importers call `confirm_target_db` which calls `derive_target_db` which calls
`_parse_db_url`) it should live inside `_parse_db_url` itself so both wrappers inherit it for
free — matching the file's own D-10 "single shared decomposition" design principle (lines 31-36).

**Error-handling pattern to match exactly** (existing `_parse_db_url` abort style, e.g. lines
114-118):
```bash
  if [[ -z "${trimmed}" ]]; then
    # D-02: no path segment at all (or nothing left after stripping a trailing slash)
    echo "Aborted: connection URL has no database name; add /<dbname> before the '?' (if any)." >&2
    return 1
  fi
```
One line to stderr, `return 1` (never `exit`, since this is a sourced library function per the
file's own "sourced-not-executed" convention at lines 5-8), and the message must NOT echo the raw
input URL (D-05, restated at line 165 in the CALLER CONTRACT block) — name the parameter that
triggered rejection instead of echoing the query string verbatim if it could contain credentials.

---

### `scripts/deploy-cloudrun.sh` — OPS-17 local-path origin gate

**Analog:** `.github/workflows/ci-cloudrun.yml`, the existing CI invocation (~line 182):
```yaml
      - name: Verify VITE_API_URL matches the backend service origin
        run: bash scripts/ci-verify-backend-origin.sh
```
`scripts/ci-verify-backend-origin.sh` requires exactly four env vars, already resolved by
`deploy-cloudrun.sh` before its own gcloud calls: `PROJECT_ID`, `REGION`, `BACKEND_SERVICE`,
`VITE_API_URL` (see its own `: "${VAR:?...}"` preflight block, lines 24-27 of that script). All
four already exist as shell variables at the point in `deploy-cloudrun.sh` right after section
"── 2. Defaulted shape values" and before "── 3. Derived values" — `REGION` is defaulted at line
61, `BACKEND_SERVICE` at line 62, `VITE_API_URL` at line 65 (all corrected from an earlier
off-by-one; verified 2026-08-30 in 86-02), `PROJECT_ID` is required at line 50.

**Placement (fail-closed by placement, not a flag — hard constraint 4; corrected to D-12's locked
decision as implemented in 86-02):** the gate runs in a new section 5b, immediately before section
6's frontend `docker build` — NOT before section 4's resolved-target echo / `gcloud config set
project` / the backend build in section 5, as an earlier draft of this note suggested. `VITE_API_URL`
is baked at build time by the frontend build alone, so that placement is the last point before the
only build that can bake a wrong origin, while still letting a first deploy build/push the backend
image before the gate can block it (the residual fresh-project case — the backend Cloud Run
*service* itself isn't created until section 7 — is answered by a documented bootstrap procedure
in `docs/CLOUD-RUN-SETUP.md` §A-7, not by a conditional). `ci-wiring.test.sh`'s own `[D-13]`
step-ordering assertion (lines 306-320, using `line_of()`) is the exact style of proof to reuse if
planner adds a local-path equivalent ordering check.

**Call shape to add** (single line, matching the script's existing bare-invocation style — no
`||`, no chaining, consistent with the CALLER CONTRACT convention documented elsewhere in this
codebase for fail-closed scripts):
```bash
bash "${SCRIPT_DIR}/ci-verify-backend-origin.sh"
```
(Use `${SCRIPT_DIR}` — already defined at line 8 of `deploy-cloudrun.sh` — rather than a bare
relative path, since `deploy-cloudrun.sh` is documented to work "from any working directory".)

**Do not modify `ci-verify-backend-origin.sh` itself** — D-06 says the gate is unchanged; only a
caller is added. It already fails closed (three explicit exit paths, no `|| true` anywhere per its
own header comment at lines 30-33) and already reads its four inputs from plain shell env vars,
which is exactly what `deploy-cloudrun.sh` exports.

---

### `scripts/__tests__/confirm-target.test.sh` — new OPS-18 test cases

**Analog:** the suite's own existing case 10 (lines ~203-210) and its `run_derivation` helper
(lines ~52-56):
```bash
QUERY_SLASH_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold?host=evil.example.com/x"
assert_eq "10: HARDENED (OPS-13/D-03) - query-slash no longer hijacks, derives 'futbold'" \
  "futbold" \
  "$(derive_target_db "${QUERY_SLASH_URL}")"
```
**D-03 requires this exact case's EXPECTATION to flip** — same `QUERY_SLASH_URL` value, but after
OPS-18 lands, `derive_target_db "${QUERY_SLASH_URL}"` must instead fail closed:
```bash
run_derivation derive_target_db "${QUERY_SLASH_URL}"
assert_eq "10: OPS-18 (D-01/D-03) - '?host=' rejected, no longer derives 'futbold'" \
  "1" "${RUN_RC}"
assert_contains "10: OPS-18 - abort message names the rejected parameter" \
  "host" "${RUN_OUT}"
```
Use `run_derivation` (the suite's existing non-aborting capture helper, lines 52-56) rather than a
bare `$(...)` substitution, since the call is now expected to fail — the same convention already
used for cases 9 and the raw-slash-password cases.

**New cases to add (one per rejected parameter, case-insensitive variant, and a passthrough
control):** follow the exact `assert_eq`/`assert_contains`/`assert_not_contains` triad style used
throughout this file (e.g. lines 214-221 for the raw-slash-password case) — synthetic host/user
constants only (`SYN_USER`, `SYN_PW`, `db.example.com` — never a real credential, per the file's
own "Synthetic constants" section, lines 40-44).

**Cases D-03 pins as MUST-STAY-GREEN, unchanged:**
- Case 2 (`derive_target_db` strips `?sslmode=require`, still derives correctly)
- Case 3 (`sanitize_db_url` preserves `?sslmode=require` in DISPLAY output)
- Case 9 (no-path-segment fails closed — already unrelated to query strings, should be
  untouched but re-verify it's not accidentally caught by the new parameter scan)

**README bump (hard constraint 3):** `scripts/__tests__/README.md` line ~100 currently reads
`**124 assertions.**` for `confirm-target.test.sh` — this MUST be updated to the new total in
the same change, or `verify_own_assertion_count` (called at the tail of this suite, matching every
other suite's tail shape) goes RED on its own self-check.

---

### `scripts/__tests__/ci-wiring.test.sh` — RUN-06 min-instances consistency

**Analog:** the suite's own existing `[D-13]` block, specifically the literal-count style at
lines ~301-303:
```bash
PORT80_COUNT="$(grep -c -- '--port=80' "${CI_CLOUDRUN}" || true)"
assert_eq "[D-13] --port=80 survives on the frontend deploy" "1" "${PORT80_COUNT}"

MININSTANCES1_COUNT="$(grep -c -- '--min-instances=1' "${CI_CLOUDRUN}" || true)"
assert_eq "[D-13] --min-instances=1 survives on the backend deploy" "1" "${MININSTANCES1_COUNT}"
```
**Important caveat for planner:** this existing pattern is a plain `grep -c` against the workflow
file — it text-matches, not `yq`-parses. Hard constraint 1 (Phase 84 D-08) requires any assertion
reading "a value out of `ci-cloudrun.yml`" to go through `yq`, not text-match. The existing
`[D-13]` `grep -c` lines predate that rule's explicit citation in this phase's CONTEXT.md and are
literal-count assertions over the whole file (not a structural read of a specific job/step field),
so whether they need retrofitting is a planner judgment call — but the NEW RUN-06 assertion should
prefer `yq` if it needs to extract the actual `--min-instances=N` VALUE from a specific step's
`run:` block (as opposed to just counting how many times a literal string occurs file-wide, which
the existing simpler `grep -c` idiom already does adequately for a single expected literal).

**yq usage pattern to copy** (from `scripts/__tests__/failsafe-binding.test.sh`, the D-08
reference implementation cited in CONTEXT.md):
```bash
# failsafe-binding.test.sh line 165 (workflow_json helper)
yq -o=json '.' "$1"
```
and its preflight guard (lines 57-77) verifying `yq` is on PATH and is mikefarah v4 specifically
— if the RUN-06 assertion is added to `ci-wiring.test.sh`, that suite does not currently `source`
or require `yq` at all (confirmed: no `yq` references found in `ci-wiring.test.sh`), so introducing
a `yq`-based assertion there means porting (or sourcing) `failsafe-binding.test.sh`'s
`require_parser()`-style preflight check too, so a missing/wrong `yq` fails loudly rather than the
new assertion silently no-op'ing.

**Simplest compliant approach (planner's call, per D-08 discretion note in CONTEXT.md):** compare
four raw literals — `deploy-cloudrun.sh:111` (backend `--min-instances=1`), `deploy-cloudrun.sh:127`
(frontend `--min-instances=0`), `ci-cloudrun.yml` backend deploy step's `--min-instances=1`
(~line 220 area), `ci-cloudrun.yml` frontend deploy step's `--min-instances=0` (~line 235 area).
Reading the bash-script side is plain grep (it's not YAML, D-08 doesn't apply); reading the YAML
side, to stay literally compliant with D-08 when a specific job's specific step's specific flag
value is being extracted (not just a whole-file occurrence count), should go through `yq`
selecting `.jobs.deploy.steps[] | select(.name == "Deploy backend to Cloud Run") | .run` and then
extracting the flag value from that string with a bash parameter expansion — consistent with the
existing `pom_json`/`workflow_json` two-step "parse whole doc to JSON once, then query" idiom in
`failsafe-binding.test.sh` (lines 155-165, cited above), which explicitly avoids per-assertion
re-invocation of `yq` for performance.

**README bump:** `scripts/__tests__/README.md` line 29 currently reads
`**40 assertions.**` for `ci-wiring.test.sh` — update in the same change.

## Shared Patterns

### Fail-closed abort idiom (applies to `confirm-target.sh` extension)
**Source:** `scripts/lib/confirm-target.sh`, repeated at lines 56-58, 86-93, 90-92, 116-118 — one
line to `stderr`, then `return 1` (never `exit`, since this file is sourced). Apply this verbatim
to the new five-parameter rejection branch.

### `yq`-only YAML parsing (Phase 84 D-08, applies to the RUN-06 assertion)
**Source:** `scripts/__tests__/failsafe-binding.test.sh` lines 47-77 (preflight), 155-165
(`pom_json`/`workflow_json` parse-once helpers). Apply if the RUN-06 assertion extracts a
job/step-specific value rather than doing a whole-file literal count.

### Fail-closed-by-placement, not a flag (Phase 85 D-03, applies to OPS-17)
**Source:** this phase's own CONTEXT.md D-06/D-04 language and the existing CI gate's placement in
`ci-cloudrun.yml` (after auth setup, before any build). Apply the same ordering to
`deploy-cloudrun.sh`: call the gate unconditionally at a point no early-exit path bypasses, rather
than behind a `--verify-origin` flag or env-var toggle.

### Every suite self-counts its assertions (Phase 85, applies to both test-suite changes)
**Source:** `scripts/__tests__/_helpers.sh`'s `verify_own_assertion_count`, called at the tail of
both `confirm-target.test.sh` and `ci-wiring.test.sh` (see each file's final ~8 lines, both
following the identical `print_results` → `verify_own_assertion_count "<name>"` → exit-branch
shape). Any added assertion MUST be paired with a `scripts/__tests__/README.md` count-line bump in
the same change or the suite goes RED on its own self-check.

## No Analog Found

None — all five in-scope files have a strong, same-file or same-directory analog (mostly
self-extension of existing patterns already in the target files themselves).

## Metadata

**Analog search scope:** `scripts/`, `scripts/lib/`, `scripts/__tests__/`, `.github/workflows/`
**Files scanned:** `scripts/lib/confirm-target.sh`, `scripts/seed-demo.sh`,
`scripts/deploy-cloudrun.sh`, `scripts/ci-verify-backend-origin.sh`,
`.github/workflows/ci-cloudrun.yml`, `scripts/__tests__/confirm-target.test.sh`,
`scripts/__tests__/ci-wiring.test.sh`, `scripts/__tests__/failsafe-binding.test.sh`,
`scripts/__tests__/README.md`
**Pattern extraction date:** 2026-08-29
</content>
