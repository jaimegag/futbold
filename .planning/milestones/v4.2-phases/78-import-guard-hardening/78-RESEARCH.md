# Phase 78: Import Guard Hardening - Research

**Researched:** 2026-08-05
**Domain:** bash 3.2 destructive-action guard hardening (URL parsing correctness + CI regression-proofing)
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Malformed-URL posture**
- **D-01:** Fail closed. When the guard cannot confidently resolve a database name from the connection URL, it aborts rather than proceeding on a guess.
- **D-02:** A URL with no path segment aborts and demands an explicit database name. libpq silently defaults `dbname` to the *username*, so the status quo would ask an operator to type a username to authorize a `TRUNCATE`. Deriving the libpq default was considered and rejected.
- **D-03:** Trailing-slash and `?query`-slash URLs derive correctly rather than aborting. Both have an unambiguous answer once the query string is stripped before the path is read (`…/futbold/` → `futbold`; `…/futbold?host=evil.example.com/x` → `futbold`). Rejecting a trailing slash was considered and rejected.
- **D-04:** A raw, unencoded `/` in the password is rejected as malformed. If the userinfo boundary cannot be located reliably, the guard cannot promise the credential has been stripped — so it refuses. Parsing to the last `@` in the authority was considered and rejected as hardening the handling of input that should not exist.
- **D-05:** Abort messages are specific and actionable — name the problem and the fix (e.g. "connection URL has no database name; add `/<dbname>`"). The message must not echo the raw URL.

**AR-01 enforcement**
- **D-06:** Runtime sentinel + positive CI assertion is the route. `confirm_target_db` sets a sentinel variable in the caller's shell on success; each importer asserts it immediately before the destructive step. Wrapping the call in `$( )` leaves the sentinel unset and the assertion aborts — fail-closed at runtime instead of a static pattern-match. Both bash-4 `BASHPID` detection and `shfmt`/AST parsing were re-checked at scoping and are still not free (no Homebrew bash; `shfmt` not installed).
- **D-07:** The CI assertion flips from negative to positive. The new check asserts the sentinel line is **present** in each importer. A missing line cannot be hidden by whitespace, comments, or backticks.
- **D-08:** Keep the existing negative regex assertions alongside the new positive one. Layering is preferable to trading one single point of failure for another.
- **D-09:** The pre-destructive check line lives in each importer, at the danger site — not in a lib helper. A lib call would itself be subshell-wrappable or droppable, reproducing the problem being solved.

**Fix shape**
- **D-10:** One shared URL decomposition, consumed by both `sanitize_db_url` and `derive_target_db`. All four defects are symptoms of two independent regexes each guessing at URL structure. Targeted per-`sed` patches were considered and rejected.

**Expected-value change protocol**
- **D-11:** Flip the four pinned cases in place, relabel, and cite OPS-13. Same case numbers, same inputs, new expected values; `KNOWN LIMITATION` → `HARDENED`. Affected: `sanitize_db_url` case 9, `derive_target_db` cases 8, 9, and 10.
- **D-12:** Record the sanction in both the test file and the docs. A dedicated in-file block names the four sanctioned expected-value changes with their requirement ids, and `docs/DB-MIGRATION.md` is updated too.
- **D-13:** `docs/DB-MIGRATION.md` describes current behavior plus a dated "was" note — what the guard does now, with a short note that these four were previously known limitations, closed in v4.2.

**Verification gates**
- **D-14:** `scripts/__tests__/db-migration.integration.test.sh` must still pass unmodified. Its current state is 70 assertions.

### Claude's Discretion
- The exact sentinel variable name, and whether it is unset defensively at the top of `confirm_target_db` before being set on success.
- The internal shape of the shared decomposition (single `sed` with capture groups, bash parameter expansion, or a small parse function returning parts) — provided it runs on bash 3.2.57 and adds no new dependency.
- Exact wording of the specific abort messages required by D-05.

### Deferred Ideas (OUT OF SCOPE)
- Baselining bash 4+ across the ops scripts (would let `BASHPID` close the subshell class at the source) — revisit if the project takes a bash-4 dependency for another reason.
- `shfmt`/AST parsing in `test-scripts` — revisit if `shfmt` enters the toolchain for another reason.
- Adopting a proper URL-parsing utility rather than shell-native decomposition — out of scope; these are dependency-free ops scripts by design.
- Parameterizing the hardcoded Cloud SQL instance/database (Phase 79) and wiring the three orphaned bash suites into CI (Phase 80) — not this phase.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| OPS-13 | All four degenerate-URL shapes fixed (trailing-slash / no-path userinfo leaks, `?query`-slash hijack, unencoded-`/` password) so the operator never sees a leaked credential or a dbname that differs from what libpq will connect to; pinned test cases updated deliberately. | `_parse_db_url` design in Architecture Patterns, empirically re-run against all 10+4 golden-matrix cases (see Code Examples); libpq/RFC 3986 boundary rules in Sources. |
| OPS-14 | AR-01 closed — a command substitution with a token interposed between `$(` and the call can no longer reach the post-guard `TRUNCATE` undetected. | Sentinel propagation matrix (Architecture Patterns), empirical reproduction of the F-2 bypass under the sentinel mitigation (Code Examples, Validation Architecture). |

</phase_requirements>

## Summary

This phase has two independent halves, and both are amenable to the same technique: replace
guessing with a single, deliberately bounded parser, and replace static text-matching with a
runtime property that is true only when the danger has actually been avoided.

**OPS-13 (URL correctness).** The four degenerate shapes in `confirm-target.sh` are all symptoms
of one root cause: `sanitize_db_url` and `derive_target_db` are two independent regexes that each
guess at where the userinfo, host, and path boundaries fall, using character classes (`[^@/]*`,
`.*/`) that silently do the wrong thing on inputs slightly outside the shape they were written
for. I designed, and empirically tested on this box (bash 3.2.57, BSD sed), a single shared
decomposition function (`_parse_db_url`) built entirely from bash 3.2 parameter expansion — no
`sed` at all — that correctly reproduces every one of the 17 currently-passing golden-matrix
assertions, correctly implements the four sanctioned D-01–D-04 behavior changes, and correctly
declines two additional cases the current matrix doesn't cover (empty URL, scheme with no
authority). Because it uses zero `sed` invocations, it sidesteps the BSD-vs-GNU `sed -E` parity
question this phase's environment constraints raised — there is nothing to keep in parity.

**OPS-14 (AR-01 closure).** D-06's sentinel mechanism is not a heuristic — it is the same
subshell-variable-isolation property that made Finding F-2's fail-open possible, pointed the other
direction. I verified this empirically on this exact box: a global (non-`local`) variable
assignment inside a bash function does **not** survive `$( )`, backticks, `( )`, a pipeline
segment (either side), process substitution, or `&`-backgrounding — but **does** survive a bare
statement, a `{ }` group, an `if` condition, and an `&&`/`||` chain. I then reproduced Finding
F-2's exact bypass shape (comment token between `$(` and the call, plus a trailing `&& true` that
suppresses `errexit`) against a sentinel-guarded harness and confirmed the sentinel remains unset
and the importer-side check aborts before the simulated `TRUNCATE` — i.e., the mechanism closes
the precise hole AR-01 accepted, not just the shapes the old regex covered.

**Primary recommendation:** Implement `_parse_db_url` as a single shared bash-parameter-expansion
function (not `sed`), have it fail closed with a stderr message and non-zero return on every D-01
through D-04 condition, and rely on `set -euo pipefail`'s documented (and empirically re-verified)
behavior that a bare `VAR="$(fn)"` assignment triggers `errexit` when `fn` returns non-zero — this
means neither `sanitize_db_url` nor `derive_target_db` needs an explicit `exit`; only
`confirm_target_db`'s sentinel-setting and the importers' sentinel-checking need new code. Use a
non-`local` sentinel variable, unset defensively at the top of `confirm_target_db`, and add both a
positive presence assertion **and** a positive ordering assertion (sentinel token must appear
before `TRUNCATE` when the importer file is flattened) to the CI suite.

## Architectural Responsibility Map

This phase has no web-application tiers (browser/SSR/API/CDN/DB) — it is a single-process bash
ops-script domain. The table below substitutes the tiers that actually exist in this codebase for
this feature.

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| URL decomposition (userinfo/host/path/query boundaries) | `scripts/lib/confirm-target.sh` (shared lib) | — | D-10: single parser, consumed by both display and derivation; a lib call is the only place both importers can share it without re-inlining |
| Credential-safe display line | `scripts/lib/confirm-target.sh::sanitize_db_url` | Each importer (echoes the value) | Sanitization must happen before any `echo` of the target — the importer never touches the raw URL for display |
| Target-database derivation | `scripts/lib/confirm-target.sh::derive_target_db` | Each importer (compares typed input) | Same shared parser as above; the importer only consumes the derived name |
| Type-to-confirm prompt/compare/abort | `scripts/lib/confirm-target.sh::confirm_target_db` | — | D-01 (Phase 77) scope boundary — unchanged this phase |
| Sentinel set-on-success | `scripts/lib/confirm-target.sh::confirm_target_db` | — | Must be set in the *same* function that knows the comparison succeeded, using a non-`local` (global) assignment so it survives when the function is called as a bare statement |
| Sentinel check-before-destructive-step | Each importer, at the danger site (`db-import-railway.sh`, `db-import-cloudsql.sh`) | — | D-09: deliberately NOT centralized — a lib call would itself be subshell-wrappable, reproducing the problem |
| CI regression assertions (positive + negative) | `scripts/__tests__/confirm-target.test.sh` | `.github/workflows/ci-*.yml` (invokes the suite) | D-07/D-08: both assertion classes stay in the same suite; the workflows already invoke it unconditionally |
| Operator-facing behavior contract | `docs/DB-MIGRATION.md` | — | D-13: describes current behavior + dated "was" note |

## Standard Stack

No new external packages are introduced by this phase. The environment constraint is explicit:
`sed`, `grep`, and bash builtins only — no `shellcheck`, no `shfmt`, no Homebrew bash upgrade (all
three considered and rejected in Phase 77 and re-checked in this phase's CONTEXT.md D-06).

### Core (existing, unchanged)
| Tool | Version (this box) | Purpose | Why standard here |
|------|---------------------|---------|--------------------|
| bash | 3.2.57(1)-release [VERIFIED: `bash --version` run this session] | interpreter for all `scripts/*.sh` | Only bash available on the dev box; no Homebrew bash installed (environment constraint, re-verified) |
| sed (BSD) | no `--version` flag; `sed: illegal option --` on `--version` [VERIFIED: ran `sed --version` this session, got the BSD usage-error signature] | current `sanitize_db_url`/`derive_target_db` implementation | macOS ships BSD sed; CI runners ship GNU sed — the two must agree on any `sed -E` construct used |
| grep | POSIX-compatible, ships with macOS/CI | CI regression assertions (`assert_grep`, `assert_not_grep`, `assert_not_grep_re_flat`) | Already the CI suite's sole pattern-matching tool; no `-P`/PCRE assumed anywhere in the existing suite |

### Recommended internal shape (Claude's Discretion — evidence-backed, not locked)
**Bash parameter expansion, not `sed`, for the shared decomposition.** Verified empirically (see
Code Examples) to correctly reproduce all 17 currently-passing matrix values plus all 4 sanctioned
flips, using only `${var%pattern}` / `${var%%pattern}` / `${var#pattern}` / `${var##pattern}` /
`case` glob matching — all of which are bash-native and behave identically regardless of which
`sed` (BSD or GNU) is on `PATH`, because no `sed` is invoked. This directly avoids the "flag any
`sed -E` construct that differs between BSD and GNU" research question by removing the dependency
entirely for the decomposition itself.

### Alternatives Considered
| Instead of | Could use | Tradeoff |
|------------|-----------|----------|
| Bash parameter expansion parser | Single `sed -E` with capture groups | Fewer lines, but re-introduces the exact class of bug this phase exists to close (a regex guessing at boundaries) and raises the BSD/GNU parity question the environment constraints explicitly flag; not recommended |
| Bash parameter expansion parser | `awk`-based parser | `awk` behaves consistently BSD/GNU for this kind of string op, but adds a second tool to reason about for no benefit over parameter expansion, which is already dependency-free |

**Installation:** none — no new packages.

## Package Legitimacy Audit

**Not applicable.** This phase installs no external packages (npm, pip, cargo, or otherwise). The
environment constraints explicitly forbid adding new tool dependencies (`shellcheck`, `shfmt`
already rejected in Phase 77 D-09 and re-affirmed in this phase's D-06). No `package-legitimacy
check` was run because there is nothing to check.

## Architecture Patterns

### System Flow Diagram

```
operator                         db-import-{railway,cloudsql}.sh                confirm-target.sh (sourced)
   |                                        |                                            |
   |  export RAILWAY_DATABASE_URL=...       |                                            |
   |---------------------------------------->                                            |
   |                                        | source lib/confirm-target.sh -------------->
   |                                        | (functions now defined in THIS shell)      |
   |                                        |                                            |
   |                                        | DISPLAY_TARGET=$(sanitize_db_url "$URL")   |
   |                                        |------------------------------------------->  _parse_db_url("$URL")
   |                                        |                                            |    |-- malformed (D-01..D-04)? --> stderr msg, return 1
   |                                        |                                            |         (errexit fires on the bare assignment -- script aborts,
   |                                        |                                            |          NOTHING printed yet: no banner, no table list, no raw URL)
   |                                        |                                            |    |-- ok --> prints sanitized display string
   |                                        |<-------------------------------------------|
   |   sees "!!! DESTRUCTIVE WARNING !!!"   |
   |   sees "Target DB: <sanitized>"        |
   |<----------------------------------------
   |  types "y"                             |
   |---------------------------------------->
   |                                        | TARGET_DB=$(derive_target_db "$URL")  -- same fail-closed path as above
   |                                        | confirm_target_db "$URL"   <-- BARE STATEMENT, not $( )
   |                                        |------------------------------------------->  prints prompt, reads typed name
   |   types the database name              |                                            |    match?  --> SENTINEL=1 (global assign, same shell)   return 0
   |---------------------------------------->                                            |    mismatch? --> exit 1 (kills the WHOLE script, since bare stmt)
   |                                        |<-------------------------------------------|
   |                                        | if [[ "$SENTINEL" != "1" ]]; then exit 1; fi   <-- NEW, at the danger site (D-09)
   |                                        | psql ... TRUNCATE ... RESTART IDENTITY CASCADE
   |                                        |
```

The sentinel check is deliberately positioned as the *last* gate before the destructive step, at
the danger site in each importer — not inside the lib — so a future re-inline or subshell-wrap of
`confirm_target_db` still gets caught by a check that lives outside whatever the attacker/refactor
touched.

### Pattern 1: Shared fail-closed decomposition (D-10)

**What:** One function, `_parse_db_url`, computes userinfo/hostlist/dbname once; `sanitize_db_url`
and `derive_target_db` are both thin wrappers over it.

**When to use:** Any time two call sites need to agree on where a boundary in an ambiguous string
falls — divergence between them is exactly how three of the four OPS-13 defects arose (Phase 77's
two independent seds each guessed differently).

**Boundary rules implemented (cited, see Sources):**
1. **userinfo/host boundary = the LAST `@` before the first `?` or `#`** — not the first. RFC 3986
   §3.2's authority grammar (`authority = [ userinfo "@" ] host [ ":" port ]`) and userinfo's own
   charset (`*( unreserved / pct-encoded / sub-delims / ":" )`) technically exclude a literal `@`
   from userinfo altogether, meaning a well-formed URI has exactly one `@` in the authority — but
   real-world tolerance for an unencoded `@` inside a password (common in the wild) requires a
   convention for the ambiguous case, and "last `@` before the next authority terminator" is that
   convention [CITED: datatracker.ietf.org/doc/html/rfc3986 §3.2, §3.2.1]. **Verified empirically**
   that bash's `${var%@*}` (single `%`, shortest suffix removal) yields exactly this "up to the
   last `@`" result, and `${var##*@}` (double `#`, longest prefix removal) yields "everything after
   the last `@`" — see Code Examples for the runnable proof.
2. **libpq `dbname` defaults to the username when no path is given** — quoted directly from
   PostgreSQL's own docs: *"The database name. Defaults to be the same as the user name."*
   [CITED: postgresql.org/docs/current/libpq-connect.html, `dbname` keyword description]. This is
   the exact fact D-02 cites as the reason a no-path URL must fail closed rather than silently
   deriving a username as a "database name."
3. **libpq multi-host URIs** use a comma-separated `host:port` list in the single authority
   component: `postgresql://host1:123,host2:456/somedb` [CITED: postgresql.org/docs/current/libpq-connect.html,
   §32.1.2 "Multiple Hosts"]. The shared decomposition treats the entire comma-joined list as one
   opaque `hostlist` token — it never needs to split on the comma, so this shape requires no
   special-casing beyond correctly finding the boundaries around it (verified: golden-matrix case 6/7
   both pass unmodified against the new parser).
4. **Query parameters can set values that would otherwise come from the hierarchical (path/host)
   part of the URI** — quoted: *"Values that would normally appear in the hierarchical part of the
   URI can alternatively be given as named parameters. For example: `postgresql:///mydb?host=localhost&port=5433`"*
   [CITED: postgresql.org/docs/current/libpq-connect.html]. Combined with the documented
   last-value-wins rule for repeated keywords in libpq connection strings, this means a `?host=`
   query parameter **can** override the connection's actual host — a fact this phase's D-03 fix
   does not need to act on (D-03 only concerns *dbname derivation*, and the guard's D-01 scope
   boundary in `confirm-target.sh` is explicitly bounded to display/derivation, not full
   connection-parameter resolution), but is worth recording as a residual, see Open Questions.

**Example (tested):**
```bash
# Source: this session, run against bash 3.2.57 / BSD sed on the target box.
_parse_db_url() {
  local url="$1"
  local rest before_frag before_query userinfo hostlist_and_path hostlist path trimmed dbname

  _P_OK=0; _P_USERINFO=""; _P_HOSTLIST=""; _P_DBNAME=""; _P_HAS_USERINFO=0

  case "${url}" in
    [a-zA-Z]*://*) ;;
    *)
      echo "Aborted: connection URL is missing a scheme (expected e.g. postgresql://...)." >&2
      return 1
      ;;
  esac

  rest="${url#*://}"
  before_frag="${rest%%#*}"
  before_query="${before_frag%%\?*}"

  case "${before_frag}" in
    *@*)
      _P_HAS_USERINFO=1
      userinfo="${before_frag%@*}"          # last '@' before ?/# -- see Pattern 1, point 1
      case "${userinfo}" in
        */*)
          # D-04: a raw, unencoded '/' inside what we believe is the userinfo means the
          # boundary cannot be trusted -- refuse rather than guess.
          echo "Aborted: connection URL's password contains a raw, unencoded '/' — percent-encode it (%2F) and retry." >&2
          return 1
          ;;
      esac
      hostlist_and_path="${before_query##*@}"
      ;;
    *)
      userinfo=""
      hostlist_and_path="${before_query}"
      ;;
  esac

  case "${hostlist_and_path}" in
    */*)
      hostlist="${hostlist_and_path%%/*}"
      path="${hostlist_and_path#*/}"
      ;;
    *)
      hostlist="${hostlist_and_path}"
      path=""
      ;;
  esac

  trimmed="${path%/}"                        # D-03: tolerate ONE trailing slash
  if [[ -z "${trimmed}" ]]; then
    # D-02: no path segment at all (or nothing left after stripping a trailing slash)
    echo "Aborted: connection URL has no database name; add /<dbname> before the '?' (if any)." >&2
    return 1
  fi
  dbname="${trimmed##*/}"                     # last path segment, after query already stripped (D-03)

  _P_USERINFO="${userinfo}"; _P_HOSTLIST="${hostlist}"; _P_DBNAME="${dbname}"
  return 0
}
```

**Empirical result** — ran this exact function against every input in the current 9-case
`sanitize_db_url` matrix and 10-case `derive_target_db` matrix (`scripts/__tests__/confirm-target.test.sh`
lines 54-151), plus 4 additional edge cases not currently covered, reusing the file's own
`SYN_USER`/`SYN_PW` synthetic constants:

```
=== sanitize_db_url golden matrix ===
PASS: 1: userinfo present, explicit port
PASS: 2: no userinfo (idempotent)
PASS: 3: ?query suffix preserved
PASS: 4: user without password
PASS: 5: no explicit port
PASS: 6: multi-host list
PASS: 7: percent-encoded slash in password
PASS: 8: D-13 throwaway-target shape
PASS: 9: HARDENED (OPS-13/D-04) - raw slash in password now fails closed
         (correctly failed closed: Aborted: connection URL's password contains
          a raw, unencoded '/' — percent-encode it (%2F) and retry.)

=== derive_target_db golden matrix ===
PASS: 1: standard shape
PASS: 2: ?query suffix stripped
PASS: 3: multi-param query
PASS: 4: D-13 throwaway target
PASS: 5: no userinfo
PASS: 6: no explicit port
PASS: 7: multi-host
PASS: 8: HARDENED (OPS-13/D-03) - trailing slash derives 'futbold'
PASS: 9: HARDENED (OPS-13/D-02) - no path segment now fails closed
         (correctly failed closed: Aborted: connection URL has no database
          name; add /<dbname> before the '?' (if any).)
PASS: 10: HARDENED (OPS-13/D-03) - query-slash no longer hijacks, derives 'futbold'

=== additional edge cases (not in current matrix) ===
PASS: 11: empty string url -> fails closed
PASS: 12: scheme only, empty rest -> fails closed
PASS: 13: unencoded '@' in password (last-@ rule) still derives correctly
PASS: 14: sanitize strips userinfo even with '@' inside password

PASS=23 FAIL=0
```
[VERIFIED: ran on this box, bash 3.2.57(1)-release arm64-apple-darwin25, this session]

This is direct, runnable evidence that a single shared parser can satisfy every existing pinned
case, all four sanctioned flips, and additional boundary conditions the current matrix doesn't
exercise — without any `sed` invocation.

### Pattern 2: Runtime sentinel that fails closed on subshell isolation (D-06)

**What:** `confirm_target_db` sets a plain (non-`local`) variable on success; each importer checks
it, as a bare statement, immediately before the destructive step.

**When to use:** Exactly the AR-01 situation — a caller-contract rule ("call this as a bare
statement") that is unenforceable by static text matching over free-form shell syntax needs a
runtime property that is automatically true in every conforming call shape and automatically false
in every non-conforming one.

**Why it works — the subshell propagation matrix, verified empirically on this box:**

| Invocation context | Global var assignment inside reaches caller? |
|---|---|
| Bare statement (`fn`) | **YES** |
| `$( fn )` command substitution | no |
| `` `fn` `` backticks | no |
| `( fn )` explicit subshell | no |
| `fn \| other` (function on LEFT of pipe) | no |
| `other \| fn` (function on RIGHT of pipe) | no — this box's bash 3.2 has no `lastpipe` (added in bash 4.2); every pipeline segment runs in a subshell here |
| `cat <(fn)` process substitution | no |
| `fn &` background, even after `wait` | no |
| `{ fn; }` brace group | **YES** — not a subshell |
| `if fn; then ...; fi` | **YES** — not a subshell |
| `fn && true` / `fn \|\| true` | **YES** — not a subshell (only affects `errexit` propagation, not variable scope) |
| `fn` called with `local VAR=...` **inside** the function, even as a bare statement | no — `local` always shadows regardless of subshell |

[VERIFIED: ran on this box, bash 3.2.57(1)-release, this session — full transcript below]
```
1. bare statement:            SENTINEL=[SET]
2. $( ) command sub:          SENTINEL=[]
3. backticks:                  SENTINEL=[]
4. explicit ( ) subshell:      SENTINEL=[]
5. pipeline (func | cat):      SENTINEL=[]
6. pipeline (echo | func):     SENTINEL=[]
7. process substitution <():   SENTINEL=[]
8. background &:               SENTINEL=[]
9. { } group (not subshell):   SENTINEL=[SET]
10. if condition:              SENTINEL=[SET]
11. && chain:                  SENTINEL=[SET]
12. local var func (bare):     SENTINEL=[OUTER] (expect OUTER - local doesn't leak)
```

**This is the load-bearing pitfall for D-06's implementation:** if the sentinel assignment inside
`confirm_target_db` uses `local`, the mechanism is dead even in the fully-correct bare-statement
call — verified separately:
```
bare statement, local assignment inside func: SENTINEL=[] (expect empty - local shadows)
bare statement, global assignment inside func: SENTINEL=[SET] (expect SET)
```
[VERIFIED: ran on this box, this session]

**Confirming the sentinel closes the actual F-2 hole, not just the shapes the old regex covered.**
I reproduced Finding F-2's exact bypass (77-SECURITY.md) — a comment token between `$(` and the
call, plus a trailing `&& true` that suppresses `errexit` — against a sentinel-guarded harness
mirroring the real importer shape:

```bash
CONFIRM_TARGET_DB_OK=""
confirm_target_db() {
  local url="$1" target_db="futbold" typed_db="WRONG_NAME_TYPED_BY_OPERATOR"
  echo "prompt shown" >&2
  if [[ "${typed_db}" != "${target_db}" ]]; then
    echo "Aborted: typed database name did not match target (${target_db})." >&2
    exit 1                      # exit 1 here only kills the subshell below
  fi
  CONFIRM_TARGET_DB_OK=1        # global assignment -- the sentinel
}

TARGET_DB=$(
  # fetch confirmed target (evades $( <ws> confirm_target_db regex -- the F-2 shape)
  confirm_target_db "url" 2>&1
) && true                        # suppresses errexit on the substitution's own failure

echo "reached post-guard line, TARGET_DB=[${TARGET_DB}]"

# The D-06/D-09 assertion each importer adds just before the destructive step:
if [[ "${CONFIRM_TARGET_DB_OK}" != "1" ]]; then
  echo "ABORT: confirm_target_db did not complete successfully in this shell (sentinel unset)"
  exit 1
fi
echo "WOULD RUN: TRUNCATE ... RESTART IDENTITY CASCADE;"
```
Output:
```
reached post-guard line, TARGET_DB=[prompt shown
Aborted: typed database name did not match target (futbold).]
ABORT: confirm_target_db did not complete successfully in this shell (sentinel unset)
script exit code: 1
```
[VERIFIED: ran on this box, this session — the F-2 shape still reaches "reached post-guard line"
exactly as 77-SECURITY.md documented, but the sentinel check catches it one line later and aborts
with exit code 1 before the simulated `TRUNCATE`, whereas the pre-D-06 code proceeds to it with
exit 0.]

**Residual, stated honestly (per CONTEXT.md's own instruction not to repeat Phase 77's pattern of
believing a mitigation total):** the sentinel does not stop someone who deliberately pre-sets the
sentinel variable themselves before calling the guard in a subshell. That is a distinct deliberate
act, on top of the three F-2 requires (subshell wrap, token interposition, `errexit` suppression),
and is at least as visible in code review as any of those. Recording it, not treating it as closed
by omission.

**Interaction with `set -euo pipefail`, verified:** a bare `VAR="$(fn)"` assignment (not chained
with `&&`/`||`) **does** trigger `errexit` in the parent shell when `fn` returns non-zero, even
though `fn` ran in a subshell:
```bash
set -euo pipefail
fails() { echo "about to fail" >&2; return 1; }
echo "before assignment"
TARGET_DB="$(fails)"
echo "AFTER assignment -- should NOT print if errexit fired"
```
Output: `before assignment` / `about to fail` / (script exits 1; the "AFTER" line never prints).
[VERIFIED: ran on this box, this session]. This means `sanitize_db_url`/`derive_target_db` do not
need an explicit `exit` on failure — `return 1` plus the existing `set -euo pipefail` in both
importers is sufficient for D-01's fail-closed requirement on those two functions, **provided the
call site is a bare `VAR="$(fn)"` assignment, never chained with `&&`/`||`** (chaining is exactly
the mechanism F-2 exploited).

### Pattern 3: Positive + ordering CI assertion (D-07)

**What:** In addition to the existing negative regex (D-08, kept unchanged), add a positive check
that (a) the sentinel token is present in the importer file, and (b) it appears *before* the
`TRUNCATE` call when the file is flattened — closing the "check exists but was moved after the
danger" regression class, not just "check was deleted."

**Verified against four synthetic importer bodies** — correct shape, sentinel dropped entirely,
sentinel present but reordered after `TRUNCATE`, and a reformatted-but-equivalent correct shape
(extra whitespace/newlines, different `if`/`then` layout):
```bash
check_order() {
  local label="$1" body="$2" flat
  flat="$(printf '%s' "${body}" | tr '\n' ' ')"
  if echo "${flat}" | grep -qE 'CONFIRM_TARGET_DB_OK.*TRUNCATE'; then
    echo "PASS (sentinel precedes TRUNCATE): ${label}"
  else
    echo "FAIL (sentinel missing or after TRUNCATE): ${label}"
  fi
}
```
Results:
```
PASS (sentinel precedes TRUNCATE): GOOD_IMPORTER (expect PASS)
FAIL (sentinel missing or after TRUNCATE): BAD_IMPORTER_DROPPED (expect FAIL)
FAIL (sentinel missing or after TRUNCATE): BAD_IMPORTER_REORDERED (expect FAIL)
PASS (sentinel precedes TRUNCATE): GOOD_REFORMATTED (expect PASS)
```
[VERIFIED: ran on this box, this session]. This reuses the exact `tr '\n' ' ' | grep -qE` flatten
technique the suite already uses in `assert_not_grep_re_flat` (confirm-target.test.sh:366-376) —
same mechanism, positive polarity, applied to a *different* pair of tokens (sentinel-name and
`TRUNCATE`) than the negative check's (`$(`/backtick and `confirm_target_db`).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| General-purpose URI parsing | A regex or parser attempting to cover the full RFC 3986 grammar (percent-decoding, IPv6 literals in brackets, all reserved-char edge cases) | The narrow `_parse_db_url` above, scoped to exactly the shapes `confirm-target.test.sh` pins plus the four sanctioned fixes | This phase's own CONTEXT.md deferred a "proper URL-parsing utility" as out of scope — these are dependency-free ops scripts by design. Building more than the pinned matrix requires is scope creep against that explicit decision, not hardening. |

**Key insight:** the "don't hand-roll" instinct normally points *away* from a bespoke parser and
*toward* a library. Here that option was already evaluated and explicitly rejected in CONTEXT.md's
Deferred Ideas — the environment (bash 3.2.57, no new dependencies) forces hand-rolling. The
mitigation is scope discipline: parse exactly the shapes the pinned test matrix requires, fail
closed on everything else (D-01), and do not attempt RFC 3986 completeness.

## Common Pitfalls

### Pitfall 1: `local` inside the sentinel-setting function silently kills the mechanism
**What goes wrong:** If `confirm_target_db` (or whatever function sets the sentinel) declares it
`local SENTINEL=1` instead of `SENTINEL=1`, the sentinel never reaches the importer's shell — even
when the guard is called correctly, as a bare statement. The importer's post-guard check then
always sees "unset" and the destructive step never runs, even on a fully legitimate confirmed
import.
**Why it happens:** `local` scoping is independent of, and stacks with, subshell isolation. A
reviewer checking "is this called as a bare statement?" (the F-2 threat) will not notice a `local`
that breaks the *success* path instead.
**How to avoid:** Explicitly comment the sentinel assignment as "intentionally not `local`" at the
point of assignment, and add a positive CI test that exercises the real success path end-to-end
(bare-statement call, correct typed name) and asserts the sentinel is visible afterward — see
Validation Architecture.
**Warning signs:** Every import aborts at the new sentinel check even after typing the correct
database name.

### Pitfall 2: Chaining the fail-closed assignment with `&&`/`||` reproduces F-2's own bug
**What goes wrong:** If a future edit writes `TARGET_DB="$(derive_target_db "$URL")" && echo ok`
or similar, `errexit` is suppressed for that command list per documented bash/POSIX semantics
(already noted in `confirm-target.test.sh:205-215` for a different case) — a malformed URL would
then fail to abort the script.
**Why it happens:** This is the exact suppression mechanism Finding F-2 combined with the token-
interposition bypass to produce a working fail-open.
**How to avoid:** Keep `TARGET_DB="$(derive_target_db "$URL")"` and
`DISPLAY_TARGET="$(sanitize_db_url "$URL")"` as bare, unchained assignments in both importers — do
not add `&&`/`||` after them. If an explicit check is added for clarity (recommended, even though
`errexit` alone is sufficient — see Pattern 2), put it on its own following statement, not chained.
**Warning signs:** A code review that doesn't specifically check for trailing `&&`/`||` on these
lines; the anti-re-inlining CI block does not currently check for this shape on the
`derive_target_db`/`sanitize_db_url` call sites (only on `confirm_target_db`).

### Pitfall 3: The `[D-09]` "lib: sed literal appears exactly once" assertions assume the sed literals still exist
**What goes wrong:** `confirm-target.test.sh:422-425` asserts `SANITIZE_SED_LITERAL` and
`DERIVE_SED_LITERAL` each appear exactly once in `scripts/lib/confirm-target.sh`. If the shared
decomposition is implemented as bash parameter expansion (this research's recommendation) instead
of `sed`, those literals cease to exist anywhere in the lib, and these two specific assertions will
fail — not because of a regression, but because the underlying implementation legitimately changed.
**Why it happens:** These assertions were written against the Phase 77 sed-based implementation and
were never intended to survive a D-10 rewrite of the decomposition's internals.
**How to avoid:** Either (a) update these two assertions to check for the new implementation's own
distinctive marker instead (e.g. the `_parse_db_url` function name appears exactly once), or (b)
if a sed-based decomposition is chosen instead of parameter expansion, keep them but update the
literal strings to match the new regex. This is a required edit either way, not optional — flag it
explicitly in the plan rather than discovering it as an unexpected test failure.
**Warning signs:** `confirm-target.test.sh` fails at exactly these two named assertions after an
otherwise-correct implementation.

### Pitfall 4: BSD vs GNU `sed -E` differences — moot only if `sed` is avoided entirely
**What goes wrong:** If a sed-based decomposition is chosen (against this research's
recommendation) instead of parameter expansion, common BRE/ERE portability traps apply: GNU sed's
`-E` supports `\+`/`\?` as literal characters differently than BSD in some contexts, GNU sed
accepts `\|` for alternation inside plain BRE mode while BSD does not, and backreference support
inside `-E` mode differs historically between the two. This box only has BSD sed
(`sed --version` returns a usage error, confirming no GNU sed / no `--version` flag) — GNU sed
could not be installed or tested in this session (`gsed` also absent).
**Why it happens:** macOS ships BSD sed; CI (GitHub Actions `ubuntu-latest`) ships GNU sed. Any
`sed -E` construct not common to both silently behaves differently in CI than on the dev box.
**How to avoid:** Prefer the parameter-expansion `_parse_db_url` (Pattern 1), which uses zero `sed`
calls and therefore has no BSD/GNU parity surface at all. If `sed` must be kept for any reason,
restrict constructs to the subset both implementations are known to share (basic capture groups,
no `\+`/`\?`/`\|` shorthand, no lookaround) and note that this claim about specific GNU-only
differences is **[ASSUMED]** from training knowledge — it could not be empirically verified in this
session because no GNU sed binary was available on this box.
**Warning signs:** A `test-scripts` CI run (GNU sed) producing different output than local
verification (BSD sed) for the same input.

### Pitfall 5: `sanitize_db_url`/`derive_target_db` becoming I/O-performing changes their documented contract
**What goes wrong:** `scripts/lib/confirm-target.sh`'s own header comment currently states these
two functions perform "no I/O." Once they fail closed with a `stderr` message (required for D-05's
actionable-error requirement, given they're always called via `$( )` and can't otherwise surface a
specific message to the operator — see the `_P_ERR`-unbound lesson in Validation Architecture),
that comment becomes inaccurate.
**Why it happens:** The pure-function framing predates D-01 through D-04's fail-closed requirement;
nothing in Phase 77 needed these functions to ever fail.
**How to avoid:** Update the header/CALLER CONTRACT comment block in `confirm-target.sh` itself
(not just `docs/DB-MIGRATION.md`) to state the new contract: both functions may now write a single
line to stderr and return non-zero on a fail-closed condition; callers must use a bare
`VAR="$(fn)"` assignment (never chained) so `errexit` fires correctly.
**Warning signs:** A future reader trusting the stale "no I/O" comment and wrapping a call in a way
that swallows stderr (e.g. `2>/dev/null`), silently hiding the D-05 actionable message.

## Code Examples

### Sentinel-setting inside `confirm_target_db` (D-06)
```bash
# Sentinel is a plain (non-local) global assignment -- see Pattern 2 for why `local` here
# would silently break the mechanism even on the correct call path. Unset defensively at
# entry so a stale value from a hypothetical prior invocation in the same shell can't be
# mistaken for success.
CONFIRM_TARGET_DB_OK=""

confirm_target_db() {
  local url="$1"
  local target_db
  target_db="$(derive_target_db "${url}")"   # fails closed on its own per Pattern 1/2

  CONFIRM_TARGET_DB_OK=""                    # defensive reset -- not `local`

  echo ""
  echo "To confirm, type the target database name (${target_db}) exactly:"
  read -r -p "Database name: " typed_db

  if [[ "${typed_db}" != "${target_db}" ]]; then
    echo "Aborted: typed database name did not match target (${target_db})."
    exit 1
  fi

  CONFIRM_TARGET_DB_OK=1                     # NOT `local` -- must reach the caller's shell
}
```

### Importer-side check at the danger site (D-09), each importer individually
```bash
# Type-to-confirm guard: sourced from lib/confirm-target.sh.
TARGET_DB="$(derive_target_db "${RAILWAY_DATABASE_URL}")"
confirm_target_db "${RAILWAY_DATABASE_URL}"

# [D-06/D-09] AR-01: confirm_target_db sets CONFIRM_TARGET_DB_OK in THIS shell on success.
# A subshell-wrapped or re-inlined call leaves it unset -- fail closed here, at the danger
# site, regardless of how the call above was made.
if [[ "${CONFIRM_TARGET_DB_OK:-}" != "1" ]]; then
  echo "Aborted: the confirmation guard did not complete successfully in this shell." >&2
  exit 1
fi

# 3. Truncate + Import
psql "${RAILWAY_DATABASE_URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"
```

### New CI assertions to add alongside the existing `[D-09]` block (D-07/D-08)
```bash
# Positive presence + ordering (D-07) -- new. Layered alongside, not replacing, the existing
# negative assert_not_grep_re_flat checks (D-08).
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

### Dynamic proof the sentinel fails closed on a real subshell-wrap regression (Validation Architecture)
```bash
# New test case for confirm-target.test.sh: simulate a regression that re-wraps the real,
# sourced confirm_target_db in a command substitution, and prove the sentinel is unset
# afterward -- the actual regression-catching test, not just a shape-match.
CONFIRM_TARGET_DB_OK=""
( : ; confirm_target_db "${CONFIRM_URL}" ) > /dev/null 2>&1 < <(printf '%s\n' "futbold") || true
assert_eq "sentinel unset after subshell-wrapped call, even on a MATCHING typed name" \
  "" "${CONFIRM_TARGET_DB_OK}"
```
This is the case that gives D-06 its actual teeth in CI: it doesn't just check text shape, it
proves that even a *correctly-typed* confirmation, if routed through a subshell, leaves the
sentinel unset — which is precisely the property the importer-side check depends on.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|---------------|--------|
| Two independent `sed -E` regexes, each guessing at userinfo/host/path boundaries | One shared decomposition (`_parse_db_url`), consumed by both display and derivation | This phase (D-10) | All four OPS-13 defects were divergence between the two guessers; a single parser structurally cannot diverge from itself |
| CI regression check: negative-only (`$(` / backtick followed by whitespace then the call must NOT appear) | Negative check kept (D-08) + new positive check (sentinel token present, ordered before `TRUNCATE`) (D-07) | This phase | Negative-only matching was defeated three times (CR-01, F-1, F-2) by finding one more unenumerated shape; positive presence has no such tail — absence is unambiguous |
| Regex-shape enforcement of the CALLER CONTRACT (static) | Runtime sentinel (dynamic) | This phase (D-06) | Closes AR-01's specific detection gap: the property checked (sentinel set) is true exactly when the danger was avoided, regardless of shell syntax used to call the guard |

**Deprecated/outdated:**
- The `KNOWN LIMITATION`/`KNOWN BEHAVIOR` framing for `sanitize_db_url` case 9 and
  `derive_target_db` cases 8/9/10 — superseded by `HARDENED` per D-11/D-12, citing OPS-13.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | GNU sed's `-E` mode differs from BSD sed's on specific constructs (`\+`, `\?`, `\|` shorthand, backreference support inside `-E`) | Common Pitfalls, Pitfall 4 | Could not be verified in this session — no GNU sed / `gsed` binary was available on this box to test directly. This is training-knowledge only. If the executor chooses a sed-based implementation instead of this research's recommended parameter-expansion approach, this claim should be re-verified against an actual GNU sed (e.g. in the CI runner or a Linux container) before relying on it. |
| A2 | Query-parameter override of `?host=`/`?dbname=` follows a strict "last value wins" precedence identical for both hierarchical-part-vs-query-string conflicts and repeated-query-parameter conflicts | Architecture Patterns, Pattern 1 point 4 | Low risk to this phase specifically (D-01 through D-04 don't require acting on this), but if a future phase extends the guard to validate the *host* libpq will actually connect to (not just the dbname), this precedence detail would need re-confirming against libpq's actual parsing source, not just documentation prose. |

**If this table is empty:** N/A — two low-to-moderate-risk assumptions recorded above; both are
scoped outside what OPS-13/OPS-14 require this phase to fix, but are flagged so a future phase
doesn't rely on them without re-checking.

## Open Questions (RESOLVED)

> **All three resolved at planning, 2026-08-05** — decided by the Phase 78 plans, not left open.
> Recorded inline below so a future retroactive audit does not have to re-derive that these closed.

1. **[RESOLVED — parameter expansion]** **Should the shared decomposition's internal shape be bash
   parameter expansion (this research's tested recommendation) or a `sed`-based rewrite?**
   **Resolution:** parameter expansion, implemented in `78-02-PLAN.md` Task 2. The BSD/GNU parity
   risk is therefore not taken at all, and Assumption A1 (untestable GNU sed constructs) becomes
   moot rather than accepted.
   - What we know: parameter expansion was implemented and empirically verified against all 17
     currently-passing cases plus all 4 sanctioned flips plus 4 additional edge cases, with zero
     `sed` invocations and therefore zero BSD/GNU parity risk.
   - What's unclear: whether the planner/executor prefers to preserve closer visual similarity to
     the existing sed-based functions for review ease, accepting the BSD/GNU parity risk.
   - Recommendation: use parameter expansion (Pattern 1) as the default; if a sed-based approach
     is chosen instead for review-familiarity reasons, budget time to verify the exact regex
     against GNU sed in CI (not just locally on BSD sed) before merging.

2. **[RESOLVED — out of scope, carried as documented residual]** **A `?host=` query-parameter
   override of the connection host is a theoretical residual beyond this phase's four sanctioned
   shapes.**
   **Resolution:** confirmed out of scope. D-01–D-04 are the closed list. Carried forward as an
   explicit residual in `78-02-PLAN.md`'s threat model and in the `docs/DB-MIGRATION.md` rewrite
   (`78-03-PLAN.md`), so it is recorded rather than silently dropped.
   - What we know: PostgreSQL's own docs confirm query parameters can override hierarchical-part
     values, which would mean `sanitize_db_url`'s displayed host could, in a maximally-adversarial
     URL, differ from the host libpq actually connects to — even after this phase's fixes, since
     D-01's scope is bounded to dbname derivation and userinfo stripping, not full
     connection-parameter resolution.
   - What's unclear: whether this is in-scope for OPS-13's "never shows a database name that
     differs from the one libpq will actually connect to" wording, since OPS-13 explicitly says
     *database name*, not *host*.
   - Recommendation: out of scope for this phase (CONTEXT.md's D-01 through D-04 are the full,
     closed list of shapes to fix); record as a candidate future todo if this project ever needs
     the guard to display the resolved *host* as well as the resolved dbname.

3. **[RESOLVED — repointed to `PARSE_FN_LITERAL`]** **Should `confirm-target.test.sh`'s `[D-09]`
   "sed literal appears exactly once" assertions (lines 422-425) be replaced or repointed?**
   **Resolution:** repointed, not deleted — `SANITIZE_SED_LITERAL` / `DERIVE_SED_LITERAL` become
   `PARSE_FN_LITERAL` in `78-02-PLAN.md` Task 1, preserving the "appears exactly once in the lib,
   never inlined in either importer" property against the new canonical artifact.
   - What we know: these assertions are only meaningful if the implementation keeps using the
     current two `sed -E` literals; a parameter-expansion rewrite makes them fail for a reason
     unrelated to any regression (see Common Pitfalls, Pitfall 3).
   - What's unclear: the planner's chosen replacement marker (function name occurrence count?
     something else?) — left as an explicit task rather than pre-decided here, since it's
     downstream of Open Question 1's answer.
   - Recommendation: whichever internal shape is chosen, add an equivalent "appears exactly once
     in the lib, never inlined in either importer" assertion for whatever the new canonical
     implementation artifact is (function name if parameter-expansion; new regex literal if sed).

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| bash | all scripts under change | ✓ | 3.2.57(1)-release [VERIFIED this session] | — (constraint, not a gap — no Homebrew bash installed, matches CONTEXT.md's stated environment) |
| sed (BSD) | current sanitize/derive implementation | ✓ | no `--version` (BSD signature) [VERIFIED this session] | Recommended fix avoids `sed` entirely (Pattern 1) |
| sed (GNU) | CI parity check for any sed-based alternative | ✗ (not installed, `gsed` also absent) | — | Cannot be tested locally; if a sed-based approach is chosen, verify in CI directly (see Assumption A1) |
| grep | CI regression assertions | ✓ | POSIX-compatible, ships with macOS/CI | — |
| Docker | D-14's `db-migration.integration.test.sh` gate | ✓ [VERIFIED: `docker info` succeeded this session] | — | — |
| psql / pg_dump | D-14's integration test, manual verification | ✓ | 16.13 (Homebrew) [VERIFIED this session] | — |

**Missing dependencies with no fallback:** none blocking — GNU sed absence only matters if the
sed-based alternative (not this research's recommendation) is chosen.

**Missing dependencies with fallback:** GNU sed — fallback is to avoid `sed` in the shared
decomposition (Pattern 1, empirically validated on this box).

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Bash assertion suites (`scripts/__tests__/*.test.sh`), no external test framework |
| Config file | none — each suite is a standalone executable script sourcing `scripts/__tests__/_helpers.sh` |
| Quick run command | `bash scripts/__tests__/confirm-target.test.sh` (DB-free, no Docker, seconds) |
| Full suite command | `bash scripts/__tests__/confirm-target.test.sh && bash scripts/__tests__/db-migration.integration.test.sh` (second requires Docker) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| OPS-13 | 4 degenerate shapes derive/reject correctly (D-01–D-04) | unit (golden-matrix, DB-free) | `bash scripts/__tests__/confirm-target.test.sh` — cases 9 (sanitize) and 8/9/10 (derive) | ✓ exists, cases to be flipped in place per D-11 |
| OPS-13 | No credential ever printed for a malformed URL | unit (negative assertion on captured stdout/stderr) | new case: assert the raw synthetic password string never appears in either function's combined output for the D-04 raw-slash input | ❌ new case — add alongside the flipped case 9 |
| OPS-14 | Sentinel unset after any subshell-wrapped call, including the F-2 comment-token + `&& true` shape | unit (dynamic regression reproduction, DB-free) | new case, see Code Examples "Dynamic proof" | ❌ new — this is the test that actually proves the mitigation, not just the shape-match |
| OPS-14 | Positive assertion: sentinel token present, ordered before `TRUNCATE`, in both importers | structural (static grep, DB-free) | new case in the `[D-09]`-style loop, see Code Examples | ❌ new |
| OPS-14 | Existing negative regex assertions still present and still passing (D-08) | structural | `assert_not_grep_re_flat` block, unchanged | ✓ exists, keep as-is |
| D-14 | `db-migration.integration.test.sh` passes byte-identically, 70/70 | integration (real Docker `postgres:16`) | `bash scripts/__tests__/db-migration.integration.test.sh` | ✓ exists, must NOT be edited |

### Sampling Rate
- **Per task commit:** `bash scripts/__tests__/confirm-target.test.sh` (DB-free, fast — run after
  every change to `confirm-target.sh` or either importer).
- **Per wave merge:** `bash scripts/__tests__/confirm-target.test.sh` full pass (all assertions,
  including the new positive/dynamic ones) plus a manual re-read of `docs/DB-MIGRATION.md` diff
  against D-13.
- **Phase gate:** `bash scripts/__tests__/db-migration.integration.test.sh` full Docker run,
  green, with assertion count unchanged at 70 (D-14) — this is the proof the hardening did not
  leak into the normal-URL happy path. Run before `/gsd-verify-work`.

### How to prove the sentinel actually fails closed (not just that the happy path works)
Three distinct proofs are required, corresponding to the three ways a "looks complete" mitigation
was previously wrong in this phase's own history (CR-01, F-1, F-2):
1. **Static structural proof (D-07):** the positive+ordering `grep` assertion (Code Examples,
   Pattern 3) — catches "check was deleted" and "check was moved after the danger."
2. **Dynamic regression proof (new, this research):** a test that *actually wraps* the real,
   sourced `confirm_target_db` in a subshell (mirroring the exact F-2 shape) and asserts the
   sentinel is unset afterward, even when the typed name is correct — catches "the sentinel
   mechanism itself doesn't work as designed" (e.g. the `local`-shadowing pitfall), which a purely
   static check cannot detect. This is the single most important new test in this phase — it is
   the difference between "we added a check that exists" and "we proved the property the check
   depends on is actually true."
3. **Happy-path proof (existing, unchanged):** `run_confirm "futbold"` style cases already in the
   suite, extended to also assert the sentinel IS set after a correct bare-statement call —
   catches "the sentinel check now blocks legitimate imports" (the Pitfall 1 failure mode).

### D-14 byte-identical pass
`db-migration.integration.test.sh` exercises `db-import-railway.sh` end-to-end against a throwaway
`postgres:16` container. Because none of the golden-matrix's degenerate URL shapes appear in that
suite's own connection strings (it always builds well-formed URLs), a correct implementation of
D-01 through D-04 should leave its 70 assertions, and their count, completely unchanged. Any diff
in that file's output is itself evidence the change leaked past the guard's boundary into
ordinary well-formed-URL handling — treat any such diff as a defect, not as an expected update.

## Security Domain

### Applicable ASVS Categories
This is a bash ops-script hardening phase, not a web application feature — most ASVS categories
(V2 Authentication, V3 Session Management, V4 Access Control) do not apply; there is no
authentication surface introduced or changed by this phase.

| ASVS Category | Applies | Standard Control |
|---------------|---------|-------------------|
| V2 Authentication | no | N/A — connection credentials come from operator-supplied env vars (`RAILWAY_DATABASE_URL`, `CLOUDSQL_DATABASE_URL`), unchanged by this phase |
| V3 Session Management | no | N/A |
| V4 Access Control | no | N/A |
| V5 Input Validation | yes | The entire OPS-13 half of this phase is input validation of the connection URL — fail-closed parsing (`_parse_db_url`), rejecting malformed shapes rather than guessing |
| V6 Cryptography | no | N/A — no cryptographic operation performed by this phase (credential handling is display-suppression, not encryption) |
| V9 (or V14 in some ASVS versions) Sensitive Data / Configuration | yes | Never echo the raw connection URL (userinfo/credential) to the terminal — `sanitize_db_url`'s entire purpose; this phase closes two paths where that guarantee previously leaked (D-03 trailing-slash/no-path, D-04 raw-slash password) |

### Known Threat Patterns for this stack
Continuing the same STRIDE register used in `77-SECURITY.md`, since this phase directly extends
that phase's threat model:

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|----------------------|
| Malformed/degenerate connection URL causes credential or wrong-target leak to the terminal | Information Disclosure | Fail-closed shared decomposition (D-01–D-04, Pattern 1) — refuse to guess rather than print a partially-parsed userinfo |
| `?query`-embedded slash makes the derived database name diverge from the one libpq will actually connect to | Spoofing (of the confirmation target) | Strip query string before reading the path (D-03), verified against the exact hijack shape in the golden matrix |
| Re-inlining or subshell-wrapping the guard call to defeat the type-to-confirm gate | Elevation of Privilege — the phase's own highest-severity threat class (same as T-77-04) | Runtime sentinel (D-06) + positive/negative CI assertions (D-07/D-08) + danger-site placement (D-09) |
| A reformatted-but-functionally-identical bypass evades a text-shape-only CI check | Tampering (of the regression-prevention control itself) | Positive assertion is presence+ordering, not exact-text matching (Pattern 3); dynamic regression test (Validation Architecture) proves the runtime property directly rather than trusting any static check to enumerate all shapes |

## Conflicts With Locked Decisions

None found. Research confirmed every locked decision (D-01 through D-14) is implementable as
described, and produced working, tested evidence for the two hardest ones (D-06's sentinel
mechanism and D-10's shared decomposition). Two clarifications surfaced during research that are
refinements, not conflicts, and are already reflected as Common Pitfalls / Open Questions above:
- The "no I/O" characterization of `sanitize_db_url`/`derive_target_db` in `confirm-target.sh`'s
  own header comment needs updating once these functions can fail closed with a stderr message
  (Pitfall 5) — this is required by D-05, not a deviation from it.
- The `[D-09]` "sed literal appears exactly once" CI assertions (lines 422-425) will need
  repointing if the shared decomposition is implemented as parameter expansion rather than `sed`
  (Pitfall 3) — this is a direct, mechanical consequence of D-10, not a conflict with it.

## Sources

### Primary (HIGH confidence)
- Direct execution on this box (bash 3.2.57(1)-release, arm64-apple-darwin25, BSD sed, Docker
  available) — subshell propagation matrix, `local`-vs-global sentinel behavior, `errexit`
  interaction with bare `VAR="$(...)"` assignments, full golden-matrix re-run against the
  candidate `_parse_db_url`, F-2 reproduction against the sentinel mitigation, positive+ordering
  CI assertion technique — all reproduced in this session, transcripts included above.
- `scripts/lib/confirm-target.sh`, `scripts/__tests__/confirm-target.test.sh`,
  `scripts/db-import-railway.sh`, `scripts/db-import-cloudsql.sh`,
  `scripts/__tests__/db-migration.integration.test.sh`, `scripts/__tests__/_helpers.sh`,
  `docs/DB-MIGRATION.md` — read directly this session.
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-SECURITY.md` — Findings F-1
  and F-2, Accepted Risk AR-01, read directly this session.

### Secondary (MEDIUM confidence)
- postgresql.org/docs/current/libpq-connect.html — URI grammar, multi-host syntax, `dbname`
  default-to-username rule, query-parameter override of hierarchical values (fetched and quoted
  directly this session via WebFetch).
- datatracker.ietf.org/doc/html/rfc3986 §3.2 / §3.2.1 — authority grammar, userinfo charset
  (fetched and quoted directly this session via WebFetch).

### Tertiary (LOW confidence)
- BSD-vs-GNU `sed -E` construct differences (`\+`, `\?`, `\|`, backreferences) — training-data
  knowledge only, could not be verified against a real GNU sed binary in this session (none
  installed on this box, `gsed` absent). Tagged `[ASSUMED]`, logged as Assumption A1. Only matters
  if a sed-based alternative to Pattern 1 is chosen.
- Precise last-value-wins precedence between a URI's path-derived `dbname` and a `?dbname=`/
  `?host=` query override — synthesized from a WebSearch summary of PostgreSQL mailing-list
  threads and general libpq keyword-override documentation, not a single authoritative quote.
  Tagged `[ASSUMED]`/`[CITED]` mix, logged as Assumption A2. Out of scope for this phase's four
  sanctioned shapes either way.

## Metadata

**Confidence breakdown:**
- Standard stack / internal shape recommendation: HIGH — empirically tested on the actual target
  box against the actual golden matrix, not just reasoned about.
- Sentinel mechanism (D-06/OPS-14): HIGH — subshell propagation rules and the F-2 reproduction were
  both directly executed and verified on this box, not cited from memory.
- URL decomposition rules (D-01–D-04/OPS-13): HIGH for the boundary-finding technique (tested),
  MEDIUM for the underlying libpq precedence details not directly quoted (Assumption A2).
- BSD/GNU sed parity: LOW / not applicable — recommendation avoids the question entirely; flagged
  as an assumption only for the rejected sed-based alternative.

**Research date:** 2026-08-05
**Valid until:** this research is tied to the specific bash 3.2.57 / BSD sed environment recorded
above; re-verify the sentinel propagation matrix and any sed-based alternative if the dev box's
bash or sed version ever changes (e.g. a future Homebrew bash adoption, which is a Deferred Idea
in CONTEXT.md).
