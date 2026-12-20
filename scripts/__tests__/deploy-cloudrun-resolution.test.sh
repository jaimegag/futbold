#!/usr/bin/env bash
set -euo pipefail

# deploy-cloudrun-resolution.test.sh — DB-free golden capture for
# scripts/deploy-cloudrun.sh's identity-resolution contract (79-01-PLAN.md).
#
# Phase 79 (OPS-16) parameterizes deploy-cloudrun.sh so every real GCP identity
# value (project id, service account, Cloud SQL instance, hostnames) comes from
# configuration instead of being hardcoded. D-08 requires that this
# parameterization not change what the script actually does: the emitted
# `gcloud`/`docker` command lines must stay byte-identical to what the
# hardcoded version produced. This suite is the permanent, CI-runnable pin of
# that contract — a future edit that silently drops a flag, reorders an
# argument, changes the Artifact Registry derivation, or loses --port=80 (the
# CLAUDE.md-mandated flag whose absence causes a Cloud Run 503) fails here.
#
# Requires no Docker, no network, and no gcloud binary — `gcloud` and `docker`
# are replaced with capture-only stubs on PATH, so the subject's mutating
# calls are recorded rather than executed. The subject itself is read-only
# from this suite: it is invoked (and, for the D-03 precedence case, copied
# verbatim into an isolated temp directory), never edited.
#
# Every identity value driving the subject below is SYNTHETIC — a placeholder
# project id, a placeholder service account, example-domain hostnames, and an
# instance connection name built from the placeholder project id. No real
# project id, project number, service account address, or production hostname
# appears anywhere in this file; the scrub gate in plan 79-06 greps it.
#
# Not wired into CI by this plan — orphaned-bash-suite CI wiring is Phase 80 /
# TEST-05's scope (see 79-CONTEXT.md "Reviewed Todos"). Runnable standalone:
#   bash scripts/__tests__/deploy-cloudrun-resolution.test.sh

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
SUBJECT="${REPO_ROOT}/scripts/deploy-cloudrun.sh"

source "${SCRIPT_DIR}/_helpers.sh"

assert_file_exists "scripts/deploy-cloudrun.sh exists" "${SUBJECT}"

# assert_not_contains is local to this file (not a redefinition of anything in
# _helpers.sh, which has no inverse of assert_contains) — mirrors the same
# local definition already established in confirm-target.test.sh.
assert_not_contains() {
  local label="$1" needle="$2" haystack="$3"
  if grep -qF -- "${needle}" <<< "${haystack}"; then
    echo "  FAIL: ${label}"
    echo "        unexpectedly found: $(printf '%q' "${needle}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  else
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  fi
}

# ── Synthetic identity constants ─────────────────────────────────────────────
# Placeholder project id, placeholder service account address, example-domain
# hostnames, and an instance connection name derived from the placeholder
# project id. None of these resolve to any real GCP resource.
SYN_PROJECT_ID="synth-project"
SYN_RUNTIME_SA="runtime@${SYN_PROJECT_ID}.iam.gserviceaccount.com"
SYN_SQL_INSTANCE_CONN="${SYN_PROJECT_ID}:us-central1:futbold-db"
SYN_BACKEND_URL="https://api.backend.example.com"
SYN_FRONTEND_URL="https://frontend.example.com"
SYN_TEAM_NAME="Synthetic FC"
SYN_TEAM_LOGO_URL="https://example.com/logo.png"

REQUIRED_VARS=(PROJECT_ID RUNTIME_SA SQL_INSTANCE_CONN BACKEND_URL FRONTEND_URL VITE_TEAM_NAME VITE_TEAM_LOGO_URL)

# ── Stub harness ──────────────────────────────────────────────────────────────
# Replaces `gcloud` and `docker` with a stub that appends its own program name
# plus every argument (each rendered via printf %q so quoting/embedded commas
# survive) to $CAPTURE_LOG, then exits 0. Nothing is executed, built, or
# pushed. Lives under a mktemp -d directory outside the repository tree,
# cleaned up by the EXIT trap below.
make_stub_dir() {
  local dir="$1"
  mkdir -p "${dir}"
  cat > "${dir}/_stub_template" <<'STUB_SCRIPT'
#!/usr/bin/env bash
{
  printf '%s' "$(basename "$0")"
  for a in "$@"; do
    printf ' %s' "$(printf '%q' "$a")"
  done
  printf '\n'
} >> "${CAPTURE_LOG}"
# OPS-17: models a resolvable backend origin for the gate's "describe" lookup — a stub saying nothing makes the gate fail closed on every run, it does not weaken it.
case "$*" in "run services describe ${STUB_BACKEND_SERVICE:-futbold-backend} "*) printf '%s\n' "${STUB_BACKEND_ORIGIN:-}" ;; esac
exit 0
STUB_SCRIPT
  cp "${dir}/_stub_template" "${dir}/gcloud"
  cp "${dir}/_stub_template" "${dir}/docker"
  rm -f "${dir}/_stub_template"
  chmod +x "${dir}/gcloud" "${dir}/docker"
}

TMPDIR_ROOT="$(mktemp -d)"
trap 'rm -rf "${TMPDIR_ROOT}"' EXIT
STUB_DIR="${TMPDIR_ROOT}/stub"
make_stub_dir "${STUB_DIR}"

# ── run_golden: full synthetic config, all defaults left at their shape ─────
run_golden() {
  local capture_log="${TMPDIR_ROOT}/golden-capture.log"
  : > "${capture_log}"
  RUN_STDOUT="$(env \
    PROJECT_ID="${SYN_PROJECT_ID}" \
    RUNTIME_SA="${SYN_RUNTIME_SA}" \
    SQL_INSTANCE_CONN="${SYN_SQL_INSTANCE_CONN}" \
    BACKEND_URL="${SYN_BACKEND_URL}" \
    FRONTEND_URL="${SYN_FRONTEND_URL}" \
    VITE_TEAM_NAME="${SYN_TEAM_NAME}" \
    VITE_TEAM_LOGO_URL="${SYN_TEAM_LOGO_URL}" \
    PATH="${STUB_DIR}:${PATH}" \
    CAPTURE_LOG="${capture_log}" STUB_BACKEND_ORIGIN="${SYN_BACKEND_URL}" \
    "$@" bash "${SUBJECT}" 2>&1)" && RUN_RC=0 || RUN_RC=$?
  RUN_CAPTURE="$(cat "${capture_log}" 2>/dev/null || true)"
  RUN_CAPTURE_FILE="${capture_log}"
}

# run_missing: every required var set to its synthetic value except the one
# named, which is left unset entirely (never exported empty).
run_missing() {
  local missing="$1"
  local -a args=()
  if [[ "${missing}" != "PROJECT_ID" ]]; then args+=("PROJECT_ID=${SYN_PROJECT_ID}"); fi
  if [[ "${missing}" != "RUNTIME_SA" ]]; then args+=("RUNTIME_SA=${SYN_RUNTIME_SA}"); fi
  if [[ "${missing}" != "SQL_INSTANCE_CONN" ]]; then args+=("SQL_INSTANCE_CONN=${SYN_SQL_INSTANCE_CONN}"); fi
  if [[ "${missing}" != "BACKEND_URL" ]]; then args+=("BACKEND_URL=${SYN_BACKEND_URL}"); fi
  if [[ "${missing}" != "FRONTEND_URL" ]]; then args+=("FRONTEND_URL=${SYN_FRONTEND_URL}"); fi
  if [[ "${missing}" != "VITE_TEAM_NAME" ]]; then args+=("VITE_TEAM_NAME=${SYN_TEAM_NAME}"); fi
  if [[ "${missing}" != "VITE_TEAM_LOGO_URL" ]]; then args+=("VITE_TEAM_LOGO_URL=${SYN_TEAM_LOGO_URL}"); fi

  local capture_log="${TMPDIR_ROOT}/missing-${missing}.log"
  : > "${capture_log}"
  RUN_STDOUT="$(env "${args[@]}" PATH="${STUB_DIR}:${PATH}" CAPTURE_LOG="${capture_log}" bash "${SUBJECT}" 2>&1)" && RUN_RC=0 || RUN_RC=$?
  RUN_CAPTURE="$(cat "${capture_log}" 2>/dev/null || true)"
}

echo ""
echo "=== golden capture: full synthetic config resolves to the pinned command lines ==="

run_golden
assert_eq "golden run: exits 0" "0" "${RUN_RC}"

EXPECTED_GOLDEN_FILE="${TMPDIR_ROOT}/expected-golden.log"
cat > "${EXPECTED_GOLDEN_FILE}" <<GOLDEN_EOF
gcloud config set project ${SYN_PROJECT_ID}
docker build --pull --platform linux/amd64 -t us-central1-docker.pkg.dev/${SYN_PROJECT_ID}/futbold/backend:latest backend/
docker push us-central1-docker.pkg.dev/${SYN_PROJECT_ID}/futbold/backend:latest
gcloud beta run domain-mappings list --region=us-central1 --project=${SYN_PROJECT_ID} --format=value\(metadata.name\,spec.routeName\)
gcloud run services describe futbold-backend --region=us-central1 --project=${SYN_PROJECT_ID} --platform=managed --format=value\(status.url\)
docker build --pull --platform linux/amd64 --build-arg VITE_API_URL=${SYN_BACKEND_URL} --build-arg VITE_TEAM_NAME=Synthetic\ FC --build-arg VITE_TEAM_LOGO_URL=${SYN_TEAM_LOGO_URL} --build-arg VITE_CARD_TEMPLATE_URL= -t us-central1-docker.pkg.dev/${SYN_PROJECT_ID}/futbold/frontend:latest frontend/
docker push us-central1-docker.pkg.dev/${SYN_PROJECT_ID}/futbold/frontend:latest
gcloud run deploy futbold-backend --image=us-central1-docker.pkg.dev/${SYN_PROJECT_ID}/futbold/backend:latest --region=us-central1 --platform=managed --service-account=${SYN_RUNTIME_SA} --set-cloudsql-instances=${SYN_SQL_INSTANCE_CONN} --set-secrets=DATABASE_JDBC_URL=DATABASE_JDBC_URL:1\,ALLOWED_ORIGIN=ALLOWED_ORIGIN:latest\,MANAGER_USERNAME=MANAGER_USERNAME:latest\,MANAGER_PASSWORD=MANAGER_PASSWORD:latest\,VIEWER_USERNAME=VIEWER_USERNAME:latest\,VIEWER_PASSWORD=VIEWER_PASSWORD:latest\,R2_ACCOUNT_ID=R2_ACCOUNT_ID:latest\,R2_ACCESS_KEY_ID=R2_ACCESS_KEY_ID:latest\,R2_SECRET_ACCESS_KEY=R2_SECRET_ACCESS_KEY:latest\,R2_BUCKET_NAME=R2_BUCKET_NAME:latest\,R2_PUBLIC_URL=R2_PUBLIC_URL:latest --set-env-vars=SPRING_PROFILES_ACTIVE=prod --min-instances=1 --max-instances=1 --memory=512Mi --cpu-boost --allow-unauthenticated --project=${SYN_PROJECT_ID}
gcloud run deploy futbold-frontend --image=us-central1-docker.pkg.dev/${SYN_PROJECT_ID}/futbold/frontend:latest --region=us-central1 --platform=managed --service-account=${SYN_RUNTIME_SA} --port=80 --min-instances=0 --max-instances=1 --memory=128Mi --allow-unauthenticated --project=${SYN_PROJECT_ID}
gcloud run services describe futbold-backend --region=us-central1 --format=value\(status.url\) --project=${SYN_PROJECT_ID}
gcloud run services describe futbold-frontend --region=us-central1 --format=value\(status.url\) --project=${SYN_PROJECT_ID}
GOLDEN_EOF

GOLDEN_DIFF="$(diff "${EXPECTED_GOLDEN_FILE}" "${RUN_CAPTURE_FILE}" 2>&1 || true)"
assert_eq "golden run: emitted command lines are byte-identical to the pinned expected block" "" "${GOLDEN_DIFF}"

echo ""
echo "=== flag/derivation assertions against the golden capture ==="

assert_eq "frontend deploy: --port=80 appears exactly once" "1" \
  "$(grep -c -- '--port=80' "${RUN_CAPTURE_FILE}")"

assert_eq "backend deploy: --min-instances=1 appears exactly once (frontend uses --min-instances=0)" "1" \
  "$(grep -c -- '--min-instances=1' "${RUN_CAPTURE_FILE}")"

assert_contains "backend deploy: --set-cloudsql-instances bound to the resolved instance connection value" \
  " --set-cloudsql-instances=${SYN_SQL_INSTANCE_CONN}" "${RUN_CAPTURE}"

assert_eq "every image reference uses the derived Artifact Registry path (6 occurrences: 2 build, 2 push, 2 deploy)" "6" \
  "$(grep -o "us-central1-docker\.pkg\.dev/${SYN_PROJECT_ID}/futbold" "${RUN_CAPTURE_FILE}" | wc -l | tr -d ' ')"

assert_contains "VITE_API_URL defaults to BACKEND_URL when not independently set" \
  " --build-arg VITE_API_URL=${SYN_BACKEND_URL}" "${RUN_CAPTURE}"

echo ""
echo "=== resolved-target echo (D-04) names project id, region, both service names, instance ==="

assert_contains "resolved-target echo: project id" "Project ID          : ${SYN_PROJECT_ID}" "${RUN_STDOUT}"
assert_contains "resolved-target echo: region" "Region               : us-central1" "${RUN_STDOUT}"
assert_contains "resolved-target echo: backend service" "Backend service      : futbold-backend" "${RUN_STDOUT}"
assert_contains "resolved-target echo: frontend service" "Frontend service     : futbold-frontend" "${RUN_STDOUT}"
assert_contains "resolved-target echo: Cloud SQL instance" "Cloud SQL instance   : ${SYN_SQL_INSTANCE_CONN}" "${RUN_STDOUT}"

echo ""
echo "=== required-value preflight (D-02): each missing identity var aborts before gcloud/docker ==="

for v in "${REQUIRED_VARS[@]}"; do
  run_missing "${v}"
  assert_eq "${v} unset: exits non-zero" "1" "${RUN_RC}"
  assert_contains "${v} unset: abort message names the missing variable" "must export ${v}" "${RUN_STDOUT}"
  assert_eq "${v} unset: capture log stays empty (nothing reached gcloud or docker)" "" "${RUN_CAPTURE}"
done

echo ""
echo "=== D-03 config-file precedence: a value exported in the shell overrides the same key in local/deploy.env ==="

# The subject resolves local/deploy.env relative to its own location
# (SCRIPT_DIR), so exercising this in isolation means copying the read-only
# subject into a throwaway directory tree that mirrors the real layout
# (<root>/scripts/deploy-cloudrun.sh, <root>/local/deploy.env) rather than
# writing into this repo's own local/ — mirrors the D-12 lone-copy pattern in
# confirm-target.test.sh.
PRECEDENCE_ROOT="${TMPDIR_ROOT}/precedence"
mkdir -p "${PRECEDENCE_ROOT}/scripts" "${PRECEDENCE_ROOT}/local"
cp "${SUBJECT}" "${PRECEDENCE_ROOT}/scripts/deploy-cloudrun.sh"
# deploy-cloudrun.sh invokes the origin gate SCRIPT_DIR-relative, so the isolated tree needs the gate copied beside it too, or `bash` exits 127 and `set -euo pipefail` aborts both D-03 runs.
cp "${REPO_ROOT}/scripts/ci-verify-backend-origin.sh" "${PRECEDENCE_ROOT}/scripts/"
PRECEDENCE_SUBJECT="${PRECEDENCE_ROOT}/scripts/deploy-cloudrun.sh"

cat > "${PRECEDENCE_ROOT}/local/deploy.env" <<EOF
PROJECT_ID="config-file-project"
RUNTIME_SA="${SYN_RUNTIME_SA}"
SQL_INSTANCE_CONN="config-file-project:us-central1:futbold-db"
BACKEND_URL="${SYN_BACKEND_URL}"
FRONTEND_URL="${SYN_FRONTEND_URL}"
VITE_TEAM_NAME="${SYN_TEAM_NAME}"
VITE_TEAM_LOGO_URL="${SYN_TEAM_LOGO_URL}"
EOF

# (a) config file only, nothing exported in the shell -> resolves to the
# file's value.
precedence_capture_a="${TMPDIR_ROOT}/precedence-a.log"
: > "${precedence_capture_a}"
PRECEDENCE_STDOUT_A="$(env PATH="${STUB_DIR}:${PATH}" CAPTURE_LOG="${precedence_capture_a}" STUB_BACKEND_ORIGIN="${SYN_BACKEND_URL}" bash "${PRECEDENCE_SUBJECT}" 2>&1)" && PRECEDENCE_RC_A=0 || PRECEDENCE_RC_A=$?

assert_eq "D-03 (a): config-file-only run exits 0" "0" "${PRECEDENCE_RC_A}"
assert_contains "D-03 (a): resolved target uses the config file's project id" \
  "Project ID          : config-file-project" "${PRECEDENCE_STDOUT_A}"

# (b) same config file present, PROJECT_ID also exported in the shell -> the
# exported value wins (D-03).
precedence_capture_b="${TMPDIR_ROOT}/precedence-b.log"
: > "${precedence_capture_b}"
PRECEDENCE_STDOUT_B="$(env PROJECT_ID="shell-override-project" PATH="${STUB_DIR}:${PATH}" CAPTURE_LOG="${precedence_capture_b}" STUB_BACKEND_ORIGIN="${SYN_BACKEND_URL}" bash "${PRECEDENCE_SUBJECT}" 2>&1)" && PRECEDENCE_RC_B=0 || PRECEDENCE_RC_B=$?

assert_eq "D-03 (b): shell-export-plus-config-file run exits 0" "0" "${PRECEDENCE_RC_B}"
assert_contains "D-03 (b): resolved target uses the shell-exported project id, not the config file's" \
  "Project ID          : shell-override-project" "${PRECEDENCE_STDOUT_B}"
assert_not_contains "D-03 (b): resolved Project ID line does not show the config file's value" \
  "Project ID          : config-file-project" "${PRECEDENCE_STDOUT_B}"
run_golden VITE_API_URL="https://stale.example.com"; assert_eq "OPS-17: a VITE_API_URL matching no resolved backend origin aborts the local deploy" "1" "${RUN_RC}"
assert_not_contains "OPS-17: the frontend image was never built after the origin gate aborted" "frontend/" "${RUN_CAPTURE}"

echo ""
echo "==================================================="
print_results
verify_own_assertion_count "deploy-cloudrun-resolution.test.sh"
echo ""

if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED}" -ne 0 ]]; then
  exit 1
else
  exit 0
fi
