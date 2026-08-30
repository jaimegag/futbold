#!/usr/bin/env bash
# confirm-target.sh — the single definition of the prod-import type-to-confirm guard shared by
# scripts/db-import-railway.sh and scripts/db-import-cloudsql.sh.
#
# This file is meant to be `source`d, never executed directly. Per the sourced-not-executed
# convention established by scripts/__tests__/_helpers.sh, it does NOT declare its own strict
# mode (`-e`, `-u`, `-o pipefail`) — both importers already declare that at their own top before
# sourcing this file, and that declaration governs everything sourced into that shell.
#
# D-01 scope boundary — this file owns exactly three things:
#   - the sanitized display-target derivation (sanitize_db_url)
#   - the target-database-name derivation (derive_target_db)
#   - the type-to-confirm prompt/compare/abort block (confirm_target_db)
# It does NOT own the table-listing query, the all-caps destructive-action warning banner, the
# platform-specific live-production identification text, the yes/no continue prompt, or the
# echoed target-database display line — those stay in each importer.
#
# D-11 no-bypass rule — there is deliberately no environment variable that skips this guard.
# A destructive-action guard must not ship with a bypass lever.

# AR-01/D-06: runtime sentinel proving confirm_target_db actually completed successfully in
# THIS shell. Set to the empty string at file scope so sourcing always defines it under `set -u`
# and clears any ambient exported value the operator's shell happened to carry in. Reset to empty
# on entry to confirm_target_db and assigned the literal string "1" on the single success path,
# below. Every assignment to this variable in this file is a PLAIN GLOBAL assignment — `local`
# must never be applied to it (see the CALLER CONTRACT block and confirm_target_db below): a
# subshell-wrapped or re-inlined call to confirm_target_db leaves it unset, and each importer
# checks it as the last gate before TRUNCATE (D-09).
CONFIRM_TARGET_DB_OK=""

# D-10: the single shared decomposition consumed by both sanitize_db_url and derive_target_db
# below. All four OPS-13 defects were divergence between two independent regular-expression
# derivations that each took a different guess at the userinfo/host/path boundaries; this
# function computes those boundaries once, so the two wrappers structurally cannot disagree
# about where they fall.
#
# Aborts rather than guessing, per D-01: on any of the four malformed conditions below (D-02 no
# path segment, D-04 raw unencoded '/' in the password), this writes exactly one line to stderr
# and returns non-zero -- nothing usable reaches stdout, and the message never echoes the input
# URL (D-05). Both callers rely on a bare, unchained `VAR="$(fn)"` assignment, so the importer's
# own strict mode (`-e`, `-u`, `-o pipefail`) fires `errexit` on that non-zero return without
# either function needing an explicit `exit` (see the CALLER CONTRACT block below and
# RESEARCH's Pattern 2 `errexit` transcript).
#
# Invokes no external text-substitution tool -- pure bash parameter expansion and `case` glob
# matching, which behaves identically no matter what's on PATH, since nothing external runs.
_parse_db_url() {
  local url="$1"
  local rest before_frag before_query userinfo hostlist_and_path path trimmed dbname ops18_query ops18_pair ops18_key ops18_canon

  _P_USERINFO=""; _P_DBNAME=""; _P_HAS_USERINFO=0

  case "${url}" in
    [a-zA-Z][a-zA-Z0-9+.-]*://*) ;;
    *)
      echo "Aborted: connection URL is missing a scheme (expected e.g. postgresql://...)." >&2
      return 1
      ;;
  esac

  rest="${url#*://}"
  before_frag="${rest%%#*}"
  before_query="${before_frag%%\?*}"

  # OPS-18 (D-01/D-02/D-04): reject a URL whose query string carries a libpq
  # connection-overriding parameter -- host, hostaddr, port, dbname or service. OPS-13/D-03
  # already fixed DERIVATION (the query is stripped above before the path is read, so
  # derive_target_db returns the correct name even for a URL like this). The gap that closes is
  # narrower and worse: libpq itself HONOURS these five keywords at connect time, so a
  # confirmed target can silently diverge from where psql actually connects. `service` is
  # included because pg_service.conf can set the other four indirectly. Matching is
  # case-insensitive (per-character bracket globs, not ${var,,} or `shopt -s nocasematch` --
  # this box runs bash 3.2.57, and the latter is global shell state a sourced library must not
  # leave altered in the importer's shell) because libpq treats connection keywords
  # case-insensitively too. A key containing '%' is refused outright rather than decoded --
  # legitimate keyword keys are never percent-encoded, so refusing is both correct and
  # fail-closed. The abort names only the matched CANONICAL keyword, never the raw key as
  # supplied (review finding 9: a crafted key can carry terminal escape bytes into an
  # operator's terminal). This deliberately does NOT copy seed-demo.sh's blanket query
  # rejection (D-02): these importers front production, where ?sslmode=require is legitimate
  # and often mandatory, so only these five keys are refused and everything else passes.
  case "${before_frag}" in
    *\?*)
      ops18_query="${before_frag#*\?}"
      while :; do
        ops18_pair="${ops18_query%%&*}"
        ops18_key="${ops18_pair%%=*}"
        ops18_canon=""
        case "${ops18_key}" in
          [hH][oO][sS][tT]) ops18_canon="host" ;;
          [hH][oO][sS][tT][aA][dD][dD][rR]) ops18_canon="hostaddr" ;;
          [pP][oO][rR][tT]) ops18_canon="port" ;;
          [dD][bB][nN][aA][mM][eE]) ops18_canon="dbname" ;;
          [sS][eE][rR][vV][iI][cC][eE]) ops18_canon="service" ;;
          *%*) ops18_canon="a percent-encoded key" ;;
        esac
        if [[ -n "${ops18_canon}" ]]; then
          echo "Aborted: connection URL carries the libpq connection parameter '${ops18_canon}', which libpq honours at connect time -- refusing rather than risk connecting somewhere other than the displayed target." >&2
          return 1
        fi
        case "${ops18_query}" in
          *\&*) ops18_query="${ops18_query#*&}" ;;
          *) break ;;
        esac
      done
      ;;
  esac

  case "${before_query}" in
    *@*)
      _P_HAS_USERINFO=1
      userinfo="${before_query%@*}"          # last '@' before ?/# -- see Pattern 1, point 1
      case "${userinfo}" in
        */*)
          # The presumed userinfo contains a raw '/'. Two distinct shapes reach here, and they
          # need two distinct messages (AR-78-05/D-09):
          #   - D-04: a genuine raw, unencoded '/' in the password -- the real path still
          #     follows the last '@' (e.g. ".../futbold"), so the boundary guess is wrong but
          #     the diagnosis (bad password) is right.
          #   - D-09: an unencoded '@' inside the database name itself -- the real path's '/'
          #     is now trapped inside what we presumed was the userinfo, so nothing but the
          #     tail of the database name follows the last '@'. Rejecting this outright (rather
          #     than re-splitting the boundary) is the smallest fix to a guard defeated three
          #     times; the documented "last '@' before '?'/'#'" rule stays exactly as-is.
          # Discriminate on whether a '/' remains after the last '@' in the pre-query
          # remainder -- present means a path segment still follows (D-04); absent means the
          # '@' was inside the database name (D-09).
          case "${before_query##*@}" in
            */*)
              echo "Aborted: connection URL's password contains a raw, unencoded '/' — percent-encode it (%2F) and retry." >&2
              return 1
              ;;
            *)
              echo "Aborted: database name contains an unencoded '@'; percent-encode it (%40) and retry." >&2
              return 1
              ;;
          esac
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
      path="${hostlist_and_path#*/}"
      ;;
    *)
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

  _P_USERINFO="${userinfo}"; _P_DBNAME="${dbname}"
  return 0
}

# CR-01: show the ACTUAL target derived from the connection URL.
# Thin wrapper over _parse_db_url (D-10): propagates a non-zero return immediately, then strips
# a single leading `${_P_USERINFO}@` prefix (found by the shared decomposition) right after the
# scheme separator, so the password never hits the terminal. Every other byte -- port, path,
# query string, multi-host list and its order -- is left untouched: reconstructing the URL from
# the pieces _parse_db_url already found instead would drop the query string that matrix case 3
# pins, so this removes the prefix rather than rebuilding. The userinfo value is double-quoted inside the parameter
# expansion pattern so a credential containing glob-special characters (`*`, `?`, `[`) is matched
# literally, not as a glob.
sanitize_db_url() {
  local url="$1"
  local scheme_prefix after_scheme

  _parse_db_url "${url}" || return 1

  scheme_prefix="${url%%://*}://"
  after_scheme="${url#*://}"
  if [[ "${_P_HAS_USERINFO}" -eq 1 ]]; then
    after_scheme="${after_scheme#"${_P_USERINFO}@"}"
  fi
  printf '%s' "${scheme_prefix}${after_scheme}"
}

# D-03: derive the target DB name from the connection URL — never hardcode it, and never echo
# the raw URL with userinfo. Thin wrapper over _parse_db_url (D-10): propagates a non-zero
# return immediately, then prints the shared decomposition's already-validated database name.
derive_target_db() {
  local url="$1"

  _parse_db_url "${url}" || return 1
  printf '%s' "${_P_DBNAME}"
}

# CALLER CONTRACT — read before calling any function in this file.
#
# sanitize_db_url and derive_target_db (D-10, backed by the shared _parse_db_url decomposition)
# may now write a single line to stderr and return non-zero on a fail-closed condition (D-01): a
# missing scheme, a raw unencoded '/' in the password (D-04), an unencoded '@' in the database
# name (D-09, AR-78-05), or no database name in the path (D-02) all abort rather than guessing.
# The four previously-documented degenerate shapes — the
# trailing-slash and no-path userinfo leaks, the raw-slash password, and the ?query-slash
# hijacked derivation — now either derive the correct database name or abort with an actionable
# message; none of them is a known limitation any longer (OPS-13).
#
# Both derivations MUST be called as a bare, unchained `VAR="$(fn)"` assignment — never followed
# by `&&` or `||`, and a call site must never redirect either function's stderr away (e.g.
# `2>/dev/null`). Chaining suppresses `errexit` on the substitution's own failure (the exact
# mechanism Finding F-2 exploited, 77-SECURITY.md); redirecting stderr silently discards the
# D-05 actionable message, turning a fail-closed guard into one that fails quietly. Both
# importers rely on their own strict mode (`-e`, `-u`, `-o pipefail`) firing on the bare
# assignment's non-zero return — neither derivation needs an explicit `exit`.
#
# confirm_target_db MUST be invoked as a bare statement, never inside a command substitution
# `$( )`. Two verified failure modes if this rule is broken:
#   1. `TARGET_DB="$(confirm_target_db "${URL}")"` swallows the prompt line into the variable, so
#      the operator is asked "Database name:" with no indication of what to type.
#   2. Nesting a substitution inside another command (e.g. `echo "... $(confirm_target_db ...)"`)
#      is worse: the subshell's `exit 1` on mismatch is masked by the enclosing command's exit 0,
#      the guard FAILS OPEN, and a destructive `TRUNCATE ... RESTART IDENTITY CASCADE` proceeds.
# confirm_target_db additionally sets CONFIRM_TARGET_DB_OK in the CALLER's shell on its single
# success path (AR-01/D-06); each importer checks that sentinel immediately before its own
# destructive step, at the danger site (D-09). A subshell-wrapped or re-inlined call leaves the
# sentinel unset regardless of how the call itself was written — which is exactly why the guard
# must still be invoked as a bare statement: the sentinel is the runtime property the danger-site
# check depends on, not merely a convention it documents.
#
# Callers needing the derived database name (e.g. for a closing "Import complete" message) must
# call `derive_target_db` separately — confirm_target_db produces NO return value on stdout
# beyond its own prompt lines.
#
# D-03: derive the target DB name, prompt, compare, and on mismatch abort — printing today's
# exact message and exit code, both asserted on by the unmodified 70-assertion integration suite.
confirm_target_db() {
  local url="$1"
  local target_db
  target_db="$(derive_target_db "${url}")"

  CONFIRM_TARGET_DB_OK=""   # defensive reset -- not `local`, see AR-01/D-06 above

  echo ""
  echo "To confirm, type the target database name (${target_db}) exactly:"
  read -r -p "Database name: " typed_db

  if [[ "${typed_db}" != "${target_db}" ]]; then
    echo "Aborted: typed database name did not match target (${target_db})."
    exit 1
  fi

  CONFIRM_TARGET_DB_OK=1    # NOT `local` -- must reach the caller's shell (AR-01/D-06)
}
