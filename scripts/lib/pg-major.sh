#!/usr/bin/env bash
# pg-major.sh — the one place the expected PostgreSQL major is written (PG_EXPECTED_MAJOR), and
# the file-only dump checks the three importers run before they touch a database:
# scripts/db-import-local.sh, scripts/db-import-railway.sh and scripts/db-import-cloudsql.sh.
#
# This file is meant to be `source`d, never executed directly. Like scripts/lib/confirm-target.sh
# it does NOT declare its own strict mode (`-e`, `-u`, `-o pipefail`): the sourcing script's
# declaration governs everything sourced into that shell.
#
# It must stay bash 3.2 compatible (this box's /bin/bash is 3.2.57; CI runs bash 5): each regex is
# kept in a local variable and matched unquoted, and there is no case-conversion expansion and no
# associative array.
#
# Scope boundary — this file owns exactly three things:
#   - PG_EXPECTED_MAJOR, the expected PostgreSQL major
#   - pg_refuse_unloadable_dump, the checks that read a dump file and nothing else
#   - pg_major_from_version, pg_require_client_major and pg_require_client_majors, the client-major
#     checks the CI `test-scripts` version step (TEST-29) and the integration test's Preflight 1
#     (TEST-30) call. The importers deliberately do NOT call them (D-05): a newer psql loads a
#     16 dump fine, so client-major enforcement belongs to CI and the test preflight.
# It does NOT own the CI `Install PostgreSQL 16 client` step or the test's PG_IMAGE: those stay
# literal (D-02) and the client-major check goes red if they drift from this value.
#
# Postgres 18 revisit: PG_EXPECTED_MAJOR below is the one value to change here.
#
# No-bypass rule — there is deliberately no environment variable, flag or prompt answer that
# skips these checks, the same posture as confirm-target.sh's D-11.

# The expected major. A plain assignment at file scope, on its own line: the unconditional
# assignment discards any ambient exported value, as CONFIRM_TARGET_DB_OK does in
# confirm-target.sh. Not exported, and not readonly (a second source of this file under errexit
# would abort on a readonly).
PG_EXPECTED_MAJOR=16

# pg_refuse_unloadable_dump <dump-file>
#
# Returns 0 when the dump can be loaded into a server of major PG_EXPECTED_MAJOR. Otherwise prints
# exactly one line to stdout and returns 1. Never exits, never writes to the file, reads no
# environment variable and opens no connection. Every check is an explicit `if`, so the result is
# right both when called bare under `set -euo pipefail` and in a `|| exit 1` context (where bash
# suspends errexit inside the function).
#
# The messages carry only the digits captured from the version header, never the raw header line,
# so bytes in the file cannot reach the terminal.
pg_refuse_unloadable_dump() {
  local file="$1"
  local ver_re='^-- Dumped by pg_dump version ([0-9]+)(\.[0-9]+)?'
  local line="" n=0 found="" major="" ver=""

  # OPS-30, D-07, D-08: the dump's major comes from the `-- Dumped by pg_dump version` header
  # within the first 20 lines. Pure-bash read loop, no pipeline (see the SIGPIPE note above
  # assert_contains in scripts/__tests__/_helpers.sh); a final line with no trailing newline
  # still counts.
  while [ "${n}" -lt 20 ] && { IFS= read -r line || [ -n "${line}" ]; }; do
    n=$((n + 1))
    if [[ "${line}" =~ ${ver_re} ]]; then
      major="${BASH_REMATCH[1]}"
      ver="${major}${BASH_REMATCH[2]}"
      found=1
      break
    fi
  done < "${file}"

  if [ -z "${found}" ]; then
    echo "Error: refusing to import ${file}: no \"-- Dumped by pg_dump version\" header in its first 20 lines, so it cannot be checked against the expected major ${PG_EXPECTED_MAJOR}. Both export scripts write that header, so this file is not a plain-SQL export from them (empty, custom-format, compressed or unreadable); nothing was imported."
    return 1
  fi

  # D-08: refuse only a dump from a NEWER major; an older major loads into a 16 server. The
  # length test keeps the arithmetic below inside bash's integer range for absurd digit strings.
  if [ "${#major}" -gt 6 ] || [ "$((10#${major}))" -gt "${PG_EXPECTED_MAJOR}" ]; then
    echo "Error: refusing to import ${file}: it was written by pg_dump ${ver}, newer than the expected major ${PG_EXPECTED_MAJOR}. Re-export it with a major-${PG_EXPECTED_MAJOR} pg_dump; nothing was imported."
    return 1
  fi

  # OPS-31, D-09: a pre-V18 export still holds V1's player_positions COPY block. The marker is the
  # COPY line, not its rows, so an empty block is refused too. Byte-wise (LC_ALL=C), anchored at
  # line start, schema-qualified and followed by a space: the same pattern as the documented sed
  # strip in docs/DB-MIGRATION.md. This function strips nothing.
  local rc=0
  LC_ALL=C grep -qE -e '^COPY public\.player_positions ' -- "${file}" || rc=$?
  if [ "${rc}" -eq 0 ]; then
    echo "Error: refusing to import ${file}: it holds a COPY public.player_positions block, so it is a pre-V18 export and V18 dropped that table. Strip the block with the sed command in docs/DB-MIGRATION.md (Troubleshooting, Shared), then import the stripped file; nothing was imported."
    return 1
  fi
  if [ "${rc}" -ne 1 ]; then
    echo "Error: refusing to import ${file}: could not search it for a COPY public.player_positions block; nothing was imported."
    return 1
  fi

  return 0
}

# pg_major_from_version <version-text>
#
# Prints the integer that follows "(PostgreSQL) " in a `--version` line: `psql (PostgreSQL) 16.13
# (Homebrew)` gives 16, `psql (PostgreSQL) 18beta1` gives 18. Prints nothing and returns 1 when
# there is none.
pg_major_from_version() {
  local text="$1"
  local re='\(PostgreSQL\) ([0-9]+)'
  if [[ "${text}" =~ ${re} ]]; then
    echo "${BASH_REMATCH[1]}"
    return 0
  fi
  return 1
}

# pg_require_client_major <binary>
#
# Runs `<binary> --version` once. Returns 0 when its major equals PG_EXPECTED_MAJOR (exact
# equality, unlike the dump rule: a 15 client cannot prove what CI must prove about the 16
# server either). Otherwise writes one line to stderr and returns 1. Every outcome is an explicit
# `if`, so it is right under `bash -e` and inside an `if` alike.
pg_require_client_major() {
  local bin="$1"
  local out="" rc=0 found=""
  out="$("${bin}" --version 2>/dev/null)" || rc=$?
  if [ "${rc}" -ne 0 ]; then
    echo "Error: could not run \"${bin} --version\"; expected major ${PG_EXPECTED_MAJOR}." >&2
    return 1
  fi
  if ! found="$(pg_major_from_version "${out}")" || [ -z "${found}" ]; then
    echo "Error: could not read a major version from \"${bin} --version\"; expected major ${PG_EXPECTED_MAJOR}." >&2
    return 1
  fi
  if [ "${#found}" -gt 6 ] || [ "$((10#${found}))" -ne "${PG_EXPECTED_MAJOR}" ]; then
    echo "Error: ${bin} is major ${found}, expected major ${PG_EXPECTED_MAJOR}." >&2
    return 1
  fi
  return 0
}

# pg_require_client_majors
#
# Checks psql, then pg_dump, reports every mismatch (it does not stop at the first), and returns 1
# if either check failed. No environment variable, flag or fallback skips it.
pg_require_client_majors() {
  local failed=0
  pg_require_client_major psql || failed=1
  pg_require_client_major pg_dump || failed=1
  return "${failed}"
}
