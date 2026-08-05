#!/usr/bin/env bash
# confirm-target.sh — the single definition of the prod-import type-to-confirm guard shared by
# scripts/db-import-railway.sh and scripts/db-import-cloudsql.sh.
#
# This file is meant to be `source`d, never executed directly. Per the sourced-not-executed
# convention established by scripts/__tests__/_helpers.sh, it does NOT declare
# `set -euo pipefail` itself — both importers already declare strict mode at their own top before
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

# CALLER CONTRACT — read before calling confirm_target_db.
#
# confirm_target_db MUST be invoked as a bare statement, never inside a command substitution
# `$( )`. Two verified failure modes if this rule is broken:
#   1. `TARGET_DB="$(confirm_target_db "${URL}")"` swallows the prompt line into the variable, so
#      the operator is asked "Database name:" with no indication of what to type.
#   2. Nesting a substitution inside another command (e.g. `echo "... $(confirm_target_db ...)"`)
#      is worse: the subshell's `exit 1` on mismatch is masked by the enclosing command's exit 0,
#      the guard FAILS OPEN, and a destructive `TRUNCATE ... RESTART IDENTITY CASCADE` proceeds.
#
# Callers needing the derived database name (e.g. for a closing "Import complete" message) must
# call `derive_target_db` separately — confirm_target_db produces NO return value on stdout
# beyond its own prompt lines.
#
# D-03: derive the target DB name, prompt, compare, and on mismatch abort — printing today's
# exact message and exit code, both asserted on by the unmodified 67-assertion integration suite.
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
