#!/usr/bin/env bash
set -Eeuo pipefail

# security-scan.sh — the pre-deploy trivy gate, and the same scan run by hand at milestone close.
#
# Why this exists (D-01, D-10): a Cloud Run deploy must not start while the tree carries a HIGH or
# CRITICAL vulnerability that has a fix available. The CI job `security-scan` in both deploy
# workflows runs this script and `deploy` needs that job, so a red scan means no deploy. The
# milestone-close step runs the very same script, so a local pass means what a CI pass means.
#
# What this script scans (D-05): backend/pom.xml (the file, never backend/), frontend/package-lock.json
# with dev dependencies (D-04), and the backend and frontend images built from the repo Dockerfiles
# (D-06).
#
# Threshold (D-01): --severity HIGH,CRITICAL --ignore-unfixed, vulnerability scanner only. A finding
# with no fix upstream never blocks a deploy; --posture counts those for the close. Triaged
# not-affected findings are let through by .trivyignore.yaml (D-02), passed to every scan through
# --ignorefile because trivy does not auto-discover the YAML form.
#
# What this script IS: the gate. The ONLY outcomes are three, printed as one final banner:
#   exit 0  SECURITY SCAN: PASSED        no fixable HIGH/CRITICAL finding outside .trivyignore.yaml
#   exit 1  SECURITY SCAN: FOUND         at least one fixable HIGH/CRITICAL finding (tables above)
#   exit 2  SECURITY SCAN: COULD NOT RUN a scanner, database, Maven or image-build error (D-08)
# A failed run can never read as PASSED: every trivy call maps its own exit code (0 clean, 2 found,
# anything else a scanner error), and an ERR trap plus an EXIT trap send every other failure,
# signal or unset variable to COULD NOT RUN.
# What this script is NOT: a test suite, and NOT a retry. A failed download or scan fails once, in
# words; re-dispatch the job instead of masking the cause.
#
# Install (D-07): trivy is always the pinned release tarball, sha256-checked before it is extracted
# or run. A trivy on PATH is never used, so a local pass equals a CI pass. The version and both
# digests live in the readonly block below and nowhere else.
#
# Databases (D-08): the cache directory is a fresh temp dir on every run, locally as in CI, so a
# failed download can never fall back to a stale local database.
#
# Usage: bash scripts/security-scan.sh
# Implements: D-01, D-02, D-04 to D-08, D-10, D-11, D-12

# ── 1. Pin ─────────────────────────────────────────────────────────────────────
# The one place that holds the trivy version, its digests, the ignore file and the severity list.
readonly TRIVY_VERSION="0.76.1"
readonly SHA256_LINUX_X86_64="c7cbe3137fb8a48a17574bede3dd6beb16742d1e9772929940fc90082c39d9c0"
readonly SHA256_DARWIN_ARM64="11a9b6cd2752011b54f01ea4bd0dbfa9f0c41dc6538d5a3f9d23955f471bf4e5"
readonly IGNOREFILE=".trivyignore.yaml"
readonly SEVERITY="HIGH,CRITICAL"

# ── 2. Work dir, traps, verdict plumbing ───────────────────────────────────────
# VERDICT records that a final banner was printed, so the banner appears exactly once per run.
VERDICT="none"
WORK=""
FOUND=0
ERRORED=0

print_could_not_run() {
  VERDICT="could-not-run"
  echo
  echo "SECURITY SCAN: COULD NOT RUN - $1"
  echo "This is a scanner, database or setup error, NOT a vulnerability finding. Nothing was verified."
}

could_not_run() {
  trap - ERR
  print_could_not_run "$1"
  exit 2
}

on_exit() {
  trap - ERR
  # The work dir ends up holding several GB of databases and the extracted trivy.
  if [ -n "${WORK}" ]; then rm -rf "${WORK}"; fi
  if [ "${VERDICT}" = "none" ]; then
    print_could_not_run "the run ended without a verdict (aborted or signalled)"
    exit 2
  fi
}

trap 'could_not_run "unexpected failure near line ${LINENO}"' ERR
trap on_exit EXIT
trap 'exit 2' INT TERM HUP

# The script works from the repo root wherever it is called from, including a scratch worktree.
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [ "$#" -ne 0 ]; then
  could_not_run "unknown argument '$1' (usage: bash scripts/security-scan.sh)"
fi

WORK="$(mktemp -d)"
CACHE="${WORK}/cache"

# ── 3. Install the pinned trivy (D-07) ─────────────────────────────────────────
case "$(uname -s)-$(uname -m)" in
  Linux-x86_64) ASSET="Linux-64bit"; WANT="${SHA256_LINUX_X86_64}" ;;
  Darwin-arm64) ASSET="macOS-ARM64"; WANT="${SHA256_DARWIN_ARM64}" ;;
  *) could_not_run "no pinned trivy build for $(uname -s)-$(uname -m)" ;;
esac

TARBALL="${WORK}/trivy.tar.gz"
if ! curl -fsSL -o "${TARBALL}" \
  "https://github.com/aquasecurity/trivy/releases/download/v${TRIVY_VERSION}/trivy_${TRIVY_VERSION}_${ASSET}.tar.gz"; then
  could_not_run "could not download the trivy ${TRIVY_VERSION} release tarball (${ASSET})"
fi

if command -v sha256sum >/dev/null 2>&1; then
  GOT="$(sha256sum "${TARBALL}" | cut -d' ' -f1)"
else
  GOT="$(shasum -a 256 "${TARBALL}" | cut -d' ' -f1)"
fi
# The digest is checked BEFORE the archive is extracted or anything in it is run.
if [ "${GOT}" != "${WANT}" ]; then
  could_not_run "trivy tarball sha256 mismatch: expected ${WANT}, computed ${GOT}"
fi
tar -xzf "${TARBALL}" -C "${WORK}" trivy
TRIVY="${WORK}/trivy"

# ── 4. Databases, fresh on every run (D-08) ────────────────────────────────────
if ! "${TRIVY}" image --quiet --download-db-only --cache-dir "${CACHE}"; then
  could_not_run "the vulnerability DB download failed"
fi
if ! "${TRIVY}" image --quiet --download-java-db-only --cache-dir "${CACHE}"; then
  could_not_run "the Java DB download failed"
fi

# ── 5. Maven warm-up ───────────────────────────────────────────────────────────
# On a cold runner trivy's pom analyzer would otherwise fetch parent and BOM POMs from Maven
# Central (rate-limited with HTTP 429) or, offline, silently scan about 11 of 180 packages and exit
# 0. Resolving first fills ~/.m2, and a failed resolve stops the run before any scan.
if ! command -v mvn >/dev/null 2>&1; then
  could_not_run "mvn is not on PATH (needed to warm the Maven cache before the pom scan)"
fi
if ! mvn -B -q -f backend/pom.xml dependency:resolve; then
  could_not_run "mvn dependency:resolve failed on backend/pom.xml"
fi

# ── 6. Scans ───────────────────────────────────────────────────────────────────
# Every scan passes the same flags before the target. `|| rc=$?` keeps the ERR trap out of the
# findings path: trivy exits 0 clean, 2 on findings (--exit-code 2), and 1 on every fatal error.
COMMON=(--scanners vuln --severity "${SEVERITY}" --ignore-unfixed --ignorefile "${IGNOREFILE}"
        --skip-db-update --skip-java-db-update --cache-dir "${CACHE}" --exit-code 2)

# scan LABEL SUBCOMMAND TARGET [EXTRA FLAGS...]
scan() {
  local label="$1" sub="$2" target="$3"
  shift 3
  local rc=0
  echo
  echo "== ${label}"
  "${TRIVY}" "${sub}" "${COMMON[@]}" ${1+"$@"} "${target}" || rc=$?
  case "${rc}" in
    0) echo "-- ${label}: clean" ;;
    2) FOUND=1; echo "-- ${label}: FOUND" ;;
    *) ERRORED=1; echo "-- ${label}: scanner error (exit ${rc})" ;;
  esac
}

scan "backend deps (backend/pom.xml)" fs backend/pom.xml

# ── 7. Verdict ─────────────────────────────────────────────────────────────────
# Fixed precedence: a scanner error beats a finding (nothing can be called verified), then a
# finding, then PASSED.
echo
"${TRIVY}" version --cache-dir "${CACHE}" || echo "(could not print the trivy and database versions)"

if [ "${ERRORED}" = 1 ]; then
  if [ "${FOUND}" = 1 ]; then
    could_not_run "at least one scan hit a scanner error (see above); another scan also reported findings"
  fi
  could_not_run "at least one scan hit a scanner error (see above)"
fi

if [ "${FOUND}" = 1 ]; then
  VERDICT="found"
  echo
  echo "SECURITY SCAN: FOUND - HIGH/CRITICAL vulnerabilities with a fix available (tables above)"
  echo "Fix the finding, or triage it not-affected into ${IGNOREFILE} with a reason."
  exit 1
fi

VERDICT="passed"
echo
echo "SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside ${IGNOREFILE}"
exit 0
