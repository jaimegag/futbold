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
# A failed run can never read as PASSED: every trivy call maps its own exit code (0 clean, 10 found,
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
# Posture (D-11, D-12): `--posture` is the milestone-close form. After a PASSED gate it also counts
# the findings the gate lets through and prints the one-line `**Security posture:**` record for the
# milestone's MILESTONES.md entry, plus one line per .trivyignore.yaml entry saying whether it
# still matches a live finding. It needs jq; the CI job never passes it.
#
# Usage: bash scripts/security-scan.sh [--posture]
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

POSTURE=0
case "$#" in
  0) ;;
  1) if [ "$1" = "--posture" ]; then
       POSTURE=1
     else
       could_not_run "unknown argument '$1' (usage: bash scripts/security-scan.sh [--posture])"
     fi ;;
  *) could_not_run "too many arguments (usage: bash scripts/security-scan.sh [--posture])" ;;
esac
if [ "${POSTURE}" = 1 ] && ! command -v jq >/dev/null 2>&1; then
  could_not_run "jq is not on PATH (needed by --posture)"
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
# Maven runs through the committed wrapper backend/mvnw, which reads its pinned version and sha256
# from backend/.mvn/wrapper/maven-wrapper.properties next to itself, so the call works from the repo
# root, and -f points Maven at the backend pom.
if [ ! -x backend/mvnw ]; then
  could_not_run "backend/mvnw is missing or not executable (the committed Maven wrapper warms the Maven cache before the pom scan)"
fi
if ! backend/mvnw -B -q -f backend/pom.xml dependency:resolve; then
  could_not_run "backend/mvnw dependency:resolve failed on backend/pom.xml"
fi

# ── 6. Image builds (D-06) ─────────────────────────────────────────────────────
# The scan job builds its own images under neutral local tags and never pushes them. The deploy job
# keeps building and pushing as before; the accepted gap is a floating base republished in the
# minutes between the two builds. No --platform (an emulated build locally would take many minutes)
# and no --build-arg (the VITE_ values only change the bundle, and the Dockerfile ARGs have defaults).
# --no-cache as well as --pull: the Dockerfiles' `apk upgrade` layers sit on an unchanged base, so a
# local build cache would serve packages from the day that layer was first built and the scan would
# report CVEs a fresh CI build no longer has (2026-12-22: busybox r32 cached, r35 published).
if ! command -v docker >/dev/null 2>&1; then
  could_not_run "docker is not on PATH (needed to build the images to scan)"
fi
if ! docker info >/dev/null 2>&1; then
  could_not_run "the docker daemon is not reachable (needed to build the images to scan)"
fi
if ! docker build --pull --no-cache -t futbold-scan-backend:scan backend; then
  could_not_run "the backend image build failed (futbold-scan-backend:scan)"
fi
if ! docker build --pull --no-cache -t futbold-scan-frontend:scan frontend; then
  could_not_run "the frontend image build failed (futbold-scan-frontend:scan)"
fi

# ── 7. Scans ───────────────────────────────────────────────────────────────────
# Every scan passes the same flags before the target. `|| rc=$?` keeps the ERR trap out of the
# findings path: trivy exits 0 clean, 10 on findings (--exit-code 10), 1 on its own fatal errors and
# 2 on a Go panic or runtime fatal error. 10 is used for findings because 2 would make a trivy crash
# read as a vulnerability finding; every code other than 0 and 10 is a scanner error.
COMMON=(--scanners vuln --severity "${SEVERITY}" --ignore-unfixed --ignorefile "${IGNOREFILE}"
        --skip-db-update --skip-java-db-update --cache-dir "${CACHE}" --exit-code 10)

# With --posture, every target that scanned clean is scanned a second time without --ignore-unfixed
# and with suppressed findings shown, into a JSON file the posture counts are read from.
POSTURE_FILES=()
POSTURE_N=0

# scan LABEL SUBCOMMAND TARGET [EXTRA FLAGS...]
scan() {
  local label="$1" sub="$2" target="$3"
  shift 3
  local rc=0
  echo
  echo "== ${label}"
  "${TRIVY}" "${sub}" "${COMMON[@]}" ${1+"$@"} "${target}" || rc=$?
  case "${rc}" in
    0) echo "-- ${label}: clean"
       if [ "${POSTURE}" = 1 ]; then
         POSTURE_N=$((POSTURE_N + 1))
         local out="${WORK}/posture-${POSTURE_N}.json"
         if ! "${TRIVY}" "${sub}" --scanners vuln --severity "${SEVERITY}" --ignorefile "${IGNOREFILE}" \
              --show-suppressed --format json --output "${out}" --exit-code 0 \
              --skip-db-update --skip-java-db-update --cache-dir "${CACHE}" ${1+"$@"} "${target}"; then
           could_not_run "the --posture pass failed on ${label}"
         fi
         POSTURE_FILES+=("${out}")
       fi ;;
    10) FOUND=1; echo "-- ${label}: FOUND" ;;
    *) ERRORED=1; echo "-- ${label}: scanner error (exit ${rc})" ;;
  esac
}

scan "backend deps (backend/pom.xml)" fs backend/pom.xml
scan "frontend deps (frontend/package-lock.json, dev included)" fs frontend/package-lock.json --include-dev-deps
scan "backend image (built from backend/Dockerfile)" image futbold-scan-backend:scan --image-src docker
scan "frontend image (built from frontend/Dockerfile)" image futbold-scan-frontend:scan --image-src docker

# ── 8. Verdict ─────────────────────────────────────────────────────────────────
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

# ── 9. Posture line (D-12), only after a PASSED gate ───────────────────────────
if [ "${POSTURE}" = 1 ]; then
  # Unfixed = unique (id, package, version) triples left in the unfiltered view. Matched = ids the
  # ignore file suppressed (trivy labels ExperimentalModifiedFindings experimental, so a pin bump
  # re-checks this key path). Entries = the `  - id:` lines of the ignore file.
  UNFIXED="$(jq -s '[.[] | .Results[]?.Vulnerabilities[]? | select((.Status // "") != "fixed")
                     | [.VulnerabilityID, .PkgName, .InstalledVersion]] | unique | length' "${POSTURE_FILES[@]}")"
  MATCHED="$(jq -s -r '[.[] | .Results[]?.ExperimentalModifiedFindings[]? | select(.Status == "ignored")
                       | .Finding.VulnerabilityID] | unique | .[]' "${POSTURE_FILES[@]}")"
  DB_DATE="$("${TRIVY}" version --format json --cache-dir "${CACHE}" | jq -r '.VulnerabilityDB.UpdatedAt' | cut -c1-10)"
  # Quotes, a trailing comment and a CR are stripped so the exact match below sees the bare id.
  ENTRIES="$(sed -n -E 's/^  - id:[[:space:]]*"?([A-Za-z0-9._-]+)"?.*$/\1/p' "${IGNOREFILE}")"
  N_ENTRIES="$(printf '%s\n' "${ENTRIES}" | awk 'NF{n++} END{print n+0}')"
  echo
  echo "**Security posture:** trivy ${TRIVY_VERSION}, DB ${DB_DATE} — 0 fixable HIGH/CRITICAL; ${N_ENTRIES} accepted not-affected (${IGNOREFILE}); ${UNFIXED} unfixed HIGH/CRITICAL"
  while IFS= read -r id; do
    [ -n "${id}" ] || continue
    if printf '%s\n' "${MATCHED}" | grep -qx -- "${id}"; then
      echo "ignore entry ${id}: matched a live finding"
    else
      echo "ignore entry ${id}: matched nothing on this database"
    fi
  done <<< "${ENTRIES}"
fi

VERDICT="passed"
echo
echo "SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside ${IGNOREFILE}"
exit 0
