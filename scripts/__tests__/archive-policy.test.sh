#!/usr/bin/env bash
set -euo pipefail

# archive-policy.test.sh — behavioral checks for the "## Planning Directory Archive Policy"
# section in CLAUDE.md (DOC-14) and for whether that policy has actually been executed
# against the current .planning/ backlog (DOC-15).
#
# What this guards, and nothing more: one CLAUDE.md section plus a handful of directory-state
# facts under .planning/. It does NOT re-check doc-links.test.sh's territory (dead path
# citations — DOC-16, already covered there) and does NOT touch .planning/ui-reviews/ (see
# below).
#
# ── Group 1+2 (DOC-14): the policy section exists and its closed enumeration holds ────────
# The enumeration check derives top-level .planning/ entries from `git ls-tree`, i.e. TRACKED
# state, never `ls`. `ls` also sees untracked runtime files (.planning/milestone.lock,
# .planning/state.json, .gsd/) that were never meant to get a classification row, and mixing
# them in is the exact mistake that shipped this phase's own local-vs-clean-checkout defect
# (see 91-SECURITY.md, "Materialized Threats"). Every ls-tree entry must appear, backtick-quoted,
# somewhere in the classification table — this is what keeps the enumeration closed: a new
# top-level .planning/ entry with no row is the silent-default failure this policy exists to
# prevent, and it is reachable by mistake (add a file, forget the row) — not just by sabotage.
#
# ── Group 3+4 (DOC-15): the policy has actually been executed ─────────────────────────────
# Quick-task archival: no quick task with a written SUMMARY may remain under .planning/quick/
# (a task still mid-flight, PLAN-only, legitimately lives there — so this does NOT assert
# .planning/quick/ is empty or absent). Research duplication: no file under .planning/research/
# may be byte-identical to a .planning/milestones/v*-RESEARCH-*.md counterpart (a FRESH research
# pass after the next /gsd-new-milestone legitimately repopulates .planning/research/, so this
# does NOT assert the directory is absent).
#
# ── Deliberately out of scope ───────────────────────────────────────────────────────────────
# .planning/ui-reviews/ is gitignored, so an absence assertion passes trivially in every clean
# checkout regardless of whether the deletion ever happened, and would falsely red the moment
# someone legitimately reruns /gsd-ui-review. No non-vacuous formulation was found — recorded as
# manual-only in VALIDATION.md instead of asserted here.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

source "${SCRIPT_DIR}/_helpers.sh"

cd "${REPO_ROOT}"

echo "=== archive-policy.test.sh ==="
echo

# ── Group 1: DOC-14 — the policy section exists with its two halves ───────────────────────
echo "[DOC-14: policy section shape]"

SECTION="$(awk '
  /^## Planning Directory Archive Policy$/ { f=1 }
  f { print }
  f && /^## / && !/^## Planning Directory Archive Policy$/ { exit }
' CLAUDE.md)"

if [[ -n "${SECTION}" ]]; then
  echo "  PASS: '## Planning Directory Archive Policy' heading present in CLAUDE.md"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: '## Planning Directory Archive Policy' heading not found in CLAUDE.md"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

assert_contains "classification table header present" \
  "| Entry | Verdict | Why |" "${SECTION}"

assert_contains "numbered close procedure present (step 1)" \
  "1. **Extend \`ALLOW_ABSENT\`" "${SECTION}"
echo

# ── Group 2: DOC-14 — closed enumeration holds against tracked .planning/ state ───────────
echo "[DOC-14: closed enumeration]"

MISSING_ENTRIES=0
while IFS=$'\t' read -r type path; do
  [[ -z "${path}" ]] && continue
  needle="${path}"
  [[ "${type}" == "tree" ]] && needle="${path}/"
  # A milestone-versioned entry (.planning/v4.4-MILESTONE-AUDIT.md) is classified by a
  # PLACEHOLDER row (`.planning/<vX.Y>-MILESTONE-AUDIT.md`) — the same angle-bracket form the
  # table already uses for <vX.Y>-phases/ and <vX.Y>-sketches/, and the form F-2 measured as the
  # one that keeps doc-links.test.sh green. Matching only the literal path would force a new row
  # at every milestone and red this suite the moment /gsd-audit-milestone runs for the next one:
  # a false-positive treadmill, not an accident guard. Accept either spelling.
  needle_generic="$(sed -E 's/v[0-9]+\.[0-9]+/<vX.Y>/g' <<< "${needle}")"
  if grep -qF -- "\`${needle}\`" <<< "${SECTION}" \
     || grep -qF -- "\`${needle_generic}\`" <<< "${SECTION}"; then
    :
  else
    echo "  FAIL: tracked entry not classified in CLAUDE.md's table: ${needle}"
    MISSING_ENTRIES=$((MISSING_ENTRIES + 1))
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
done < <(git ls-tree HEAD .planning/ | awk '{print $2"\t"$4}')

if [[ "${MISSING_ENTRIES}" -eq 0 ]]; then
  echo "  PASS: every tracked top-level .planning/ entry has a classification row"
  PASS_COUNT=$((PASS_COUNT + 1))
fi
echo

# ── Group 3: DOC-15 — completed quick tasks are archived ──────────────────────────────────
echo "[DOC-15: quick-task archival]"

STALE_QUICK=0
if [[ -d .planning/quick ]]; then
  while IFS= read -r -d '' f; do
    STALE_QUICK=$((STALE_QUICK + 1))
    echo "  FAIL: completed quick task left un-archived: ${f}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  done < <(find .planning/quick -maxdepth 1 -name '*-SUMMARY.md' -print0 2>/dev/null)
fi
if [[ "${STALE_QUICK}" -eq 0 ]]; then
  echo "  PASS: no quick task with a written SUMMARY remains under .planning/quick/"
  PASS_COUNT=$((PASS_COUNT + 1))
fi

for f in \
  260809-0rz-PLAN.md 260809-0rz-SUMMARY.md \
  260823-d7k-SUMMARY.md \
  260906-eey-PLAN.md 260906-eey-SUMMARY.md; do
  assert_file_exists "known archived quick task present: ${f}" \
    ".planning/milestones/quick/${f}"
done
echo

# ── Group 4: DOC-15 — no stale research duplicate ──────────────────────────────────────────
echo "[DOC-15: no stale research duplicate]"

STALE_RESEARCH=0
if [[ -d .planning/research ]]; then
  while IFS= read -r -d '' f; do
    while IFS= read -r -d '' candidate; do
      if cmp -s "${f}" "${candidate}"; then
        echo "  FAIL: stale duplicate — ${f} is byte-identical to ${candidate}"
        STALE_RESEARCH=$((STALE_RESEARCH + 1))
        FAIL_COUNT=$((FAIL_COUNT + 1))
      fi
    done < <(find .planning/milestones -maxdepth 1 -type f -name 'v*-RESEARCH-*.md' -print0 2>/dev/null)
  done < <(find .planning/research -maxdepth 1 -type f -print0 2>/dev/null)
fi
if [[ "${STALE_RESEARCH}" -eq 0 ]]; then
  echo "  PASS: no file under .planning/research/ duplicates a .planning/milestones/v*-RESEARCH-*.md file"
  PASS_COUNT=$((PASS_COUNT + 1))
fi
echo

print_results
verify_own_assertion_count "archive-policy.test.sh"
if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED}" -ne 0 ]]; then
  echo
  echo "A red here means either CLAUDE.md's Planning Directory Archive Policy section drifted"
  echo "from its required shape/closed enumeration (DOC-14), or the policy was not actually"
  echo "executed against the current .planning/ backlog (DOC-15)."
  exit 1
fi
echo "=== ARCHIVE-POLICY PASSED ==="
