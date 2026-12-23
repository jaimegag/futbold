#!/usr/bin/env bash
set -euo pipefail

# doc-links.test.sh — DB-free static enforcement that every repo-relative path cited by an
# ACTIONABLE doc actually exists on disk.
#
# Why this suite exists: archiving a milestone moves every phase directory out of
# .planning/phases/ into .planning/milestones/vX.Y-phases/, which silently breaks every live
# doc that cited one. The v4.2 close (2026-08-22) broke 11 references across 8 files before
# anyone noticed — including three RUNNABLE commands in CLAUDE.md (the audit.cjs recovery
# `patch -p1 ... < 83-audit-cjs-count-fix.patch` and the `bash ... 83-audit-count-sweep.sh`
# verification sweep). Those two would have failed with "No such file" at precisely the moment
# you reach for them: right after a /gsd-update wipes the local patch. Nothing in the repo
# would have caught it; it surfaced only because someone hand-checked two citations.
#
# ── Scan set: LIVE docs only ──────────────────────────────────────────────────────────────
# "Scan set" = the list of files this suite READS in order to extract path citations from them.
# It is defined by the SCAN_FILES array below and nowhere else — it has nothing to do with
# .gitignore, with what gets pushed, or with any GSD config. Editing that array is how you
# change what gets checked.
#
# A doc is LIVE if a reader is expected to FOLLOW its paths today:
#   CLAUDE.md, README.md, SECURITY.md, docs/*.md, .planning/ROADMAP.md, .planning/STATE.md,
#   .planning/todos/pending/*.md, .planning/seeds/*.md, .planning/quick/*.md
#
# HISTORICAL records are excluded BY DESIGN, not by oversight — see EXCLUDED_HISTORICAL below.
# .planning/PROJECT.md, MILESTONES.md and RETROSPECTIVE.md narrate renames and deletions
# ("renamed `ci.yml` → `ci-railway.yml`", "replaced the stale `docs/images/futbold-arch.png`",
# "`scripts/db-export.sh` + `scripts/db-import.sh` deliver..."). Citing a now-absent path is
# CORRECT there — the old name is the point. Scanning them yielded 16 flagged paths, 14 of
# which were accurate history. Same reasoning excludes .planning/milestones/** (968 files).
#
# ── What is skipped, and why ──────────────────────────────────────────────────────────────
#   * globs / placeholders — anything containing * ? < > { } $ (`scripts/db-*.sh`,
#     `.planning/phases/<padded>-*/`, `frontend/src/features/<feature>/`). Not resolvable, and
#     deliberately generic.
#   * trailing :LINE refs — `PlayerService.java:40` is checked as `PlayerService.java`.
#   * elided, multi-item and annotated spans — anything containing whitespace, `..`, `::` or a
#     unicode ellipsis. These are prose, not paths: `backend/.../PlayerService.java`,
#     `backend/Dockerfile + frontend/Dockerfile`, `docs/CLOUD-RUN-COST.md §8 Decision`,
#     `scripts/lib/confirm-target.sh::guard_url`, `V1..V13`, `SecurityConfig.java:35-39, 86-104`.
#     Derived from a one-off sweep of all 968 archived docs (2026-08-23): of 371 apparent dead
#     paths there, every single one was either this class of artifact or a correct historical
#     citation — zero real rot. Skipping is deliberate: a false FAIL here blocks a deploy, so
#     this suite errs toward missing an exotic citation rather than crying wolf.
#
#   * gitignored paths — a doc that says "create `frontend/.env.local`" or ships a branded
#     `frontend/public/logo.jpeg` cites something that CANNOT exist in a clean checkout by
#     design (both carry explicit .gitignore rules). Detected with `git check-ignore`, so the
#     rule maintains itself as .gitignore evolves rather than drifting against a hand-list.
#     The check also tries the path with a trailing slash, because a directory-only rule such
#     as `backend/target/` does not match an ABSENT directory cited without one: a clean
#     checkout has no backend/target, and the Phase 144 ROADMAP note citing it reddened this
#     suite there (found 2026-11-29, Phase 145 plan 02).
#   * ALLOW_ABSENT — paths git cannot represent. See that array below; it is deliberately
#     tiny and every addition needs a written reason.
#
# All three of these were found the honest way: the first CI run of this suite failed on a
# clean runner with 3 dead paths that all resolve locally (2026-08-23, run 32641988572). A
# working tree is NOT a checkout — verify this suite against `git clone` output, never against
# your own tree.
#
# ── What this suite deliberately does NOT cover ───────────────────────────────────────────
# External URLs (no network in a static check), anchors (#section), paths inside historical
# records, and whether a path that EXISTS is the RIGHT one to cite. Existence only.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

source "${SCRIPT_DIR}/_helpers.sh"

cd "${REPO_ROOT}"

# cited_path_is_gitignored <path> [<repo-dir>]
# Answers yes (0) when `git check-ignore -q` matches the path as cited, or the path with one
# trailing slash. The slash form is what lets a directory-only ignore rule (`backend/target/`)
# match a directory that does not exist, as in a clean checkout.
cited_path_is_gitignored() {
  local p="$1" dir="${2:-.}"
  if git -C "${dir}" check-ignore -q "${p}" 2>/dev/null; then
    return 0
  fi
  if git -C "${dir}" check-ignore -q "${p%/}/" 2>/dev/null; then
    return 0
  fi
  return 1
}

# Prefixes that make a backtick/link span a repo-relative path rather than prose or a package
# name. Anchored at string start, so `com.futbold.player/` and bare `player/` never qualify.
readonly PATH_PREFIX_RE='^(\.planning|scripts|backend|frontend|docs|\.github)/'

# Historical records — excluded from scanning, but asserted to EXIST so a rename of one of
# them surfaces here instead of silently shrinking the exclusion list to nothing.
readonly EXCLUDED_HISTORICAL=(
  ".planning/PROJECT.md"
  ".planning/MILESTONES.md"
  ".planning/RETROSPECTIVE.md"
)

# Non-vacuity floor. The scan finds ~88 concrete paths today — the figure drifts with the docs
# and the suite prints it on every run, so read that line rather than trusting this one. A floor
# of 40 catches an extractor that silently stops matching (bad regex, changed quoting, moved
# scan set) while leaving room for docs to shrink. A green run that checked ZERO paths is the exact failure
# mode this suite exists to prevent — same discipline as ci-wiring.test.sh's SUITE_COUNT>=1.
readonly MIN_EXPECTED_PATHS=40

# Paths that legitimately cite something git cannot supply in a clean checkout, and that
# `git check-ignore` does not catch. Keep this list tiny and justify every entry.
#
#   Each entry below: the citation is correct; the path is absent only between one event and the
#     next event that recreates it, and git cannot track an empty dir. .planning/phases/ is emptied
#     by archival; .planning/REQUIREMENTS.md is `git rm`'d at close by design; .planning/quick/ is
#     emptied by archival and recreated by the next /gsd-quick; .planning/research/ is deleted as a
#     stale duplicate and recreated by the next /gsd-new-milestone research pass;
#     .planning/seeds/ (added Phase 135, SEC-05) is emptied when its last seed is resolved and
#     archived, and recreated by the next seed (a dormant seed stays there, per CLAUDE.md's seeds
#     rows); .planning/sketches/ is emptied by archival at close (once /gsd-sketch --wrap-up has
#     extracted its findings) and recreated by the next /gsd-sketch. Deleting any of these
#     citations reds both deploys.
readonly ALLOW_ABSENT=(
  ".planning/phases/"
  ".planning/REQUIREMENTS.md"
  ".planning/quick/"
  ".planning/research/"
  ".planning/seeds/"
  ".planning/sketches/"
)

echo "=== doc-links.test.sh ==="
echo

# ── Build the live-doc scan set ─────────────────────────────────────────────────────────
SCAN_FILES=()
for f in CLAUDE.md README.md SECURITY.md .planning/ROADMAP.md .planning/STATE.md; do
  [[ -f "$f" ]] && SCAN_FILES+=("$f")
done
for f in docs/*.md .planning/todos/pending/*.md .planning/seeds/*.md \
         .planning/quick/*.md; do
  [[ -f "$f" ]] && SCAN_FILES+=("$f")
done

echo "[scan set]"
if [[ ${#SCAN_FILES[@]} -gt 0 ]]; then
  echo "  PASS: scan set is non-empty (${#SCAN_FILES[@]} files)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: scan set is empty — extraction would pass vacuously"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

for f in "${EXCLUDED_HISTORICAL[@]}"; do
  assert_file_exists "excluded historical record still present: ${f}" "$f"
done
echo

# ── Extract candidate paths: inline `backticks` and markdown ](link) targets ──────────────
CANDIDATES="$(
  {
    grep -ho '`[^`]*`' "${SCAN_FILES[@]}" 2>/dev/null | tr -d '`' || true
    grep -ho '](\([^)]*\))' "${SCAN_FILES[@]}" 2>/dev/null | sed 's/](\(.*\))/\1/' || true
  } \
    | grep -E "${PATH_PREFIX_RE}" \
    | sed 's/[.,;:)]*$//' \
    | sed 's/:[0-9,-]*$//' \
    | grep -v '[*?<>{}$]' \
    | grep -v '[[:space:]]' \
    | grep -vF '..' \
    | grep -vF '::' \
    | grep -v '…' \
    | sort -u || true
)"

PATH_COUNT=0
[[ -n "${CANDIDATES}" ]] && PATH_COUNT="$(printf '%s\n' "${CANDIDATES}" | wc -l | tr -d ' ')"

echo "[non-vacuity]"
if [[ "${PATH_COUNT}" -ge "${MIN_EXPECTED_PATHS}" ]]; then
  echo "  PASS: extracted ${PATH_COUNT} concrete paths (floor ${MIN_EXPECTED_PATHS})"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: extracted only ${PATH_COUNT} concrete paths, below floor ${MIN_EXPECTED_PATHS}"
  echo "        The extractor is probably broken — a green run proving nothing is the"
  echo "        precise failure mode this suite exists to prevent."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi
echo

# ── The actual check ──────────────────────────────────────────────────────────────────────
echo "[path existence]"
DEAD=0
SKIPPED_IGNORED=0
SKIPPED_ALLOWED=0
MOVED_TODOS=()
while IFS= read -r p; do
  [[ -z "$p" ]] && continue

  # Local-only by design: gitignored, so a clean checkout cannot have it.
  if cited_path_is_gitignored "$p"; then
    SKIPPED_IGNORED=$((SKIPPED_IGNORED + 1))
    continue
  fi

  # A todo's home is pending/ OR completed/ — it moves between them by design, and its
  # identity is its filename. A quick PLAN's `source_todo:` names where the todo sat at plan
  # time, and the same plan then instructs you to move it into completed/, so the pending/
  # form is an accurate record, not rot. Resolve via the sibling directory rather than fail —
  # but SAY SO below, so a live doc pointing at a completed todo as if it were pending stays
  # visible instead of silently passing.
  if [[ "$p" == .planning/todos/pending/* && ! -e "$p" ]]; then
    sibling=".planning/todos/completed/${p##*/}"
    if [[ -e "$sibling" ]]; then
      MOVED_TODOS+=("${p##*/}")
      continue
    fi
  fi

  # Explicitly allowed to be absent (see ALLOW_ABSENT above).
  allowed=0
  for a in "${ALLOW_ABSENT[@]}"; do
    [[ "$p" == "$a" ]] && allowed=1 && break
  done
  if [[ "$allowed" -eq 1 ]]; then
    SKIPPED_ALLOWED=$((SKIPPED_ALLOWED + 1))
    continue
  fi

  if [[ ! -e "$p" ]]; then
    CITED_IN="$(grep -lF "$p" "${SCAN_FILES[@]}" 2>/dev/null | tr '\n' ' ' || true)"
    echo "  FAIL: dead path: ${p}"
    echo "        cited in: ${CITED_IN:-<unknown>}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
    DEAD=$((DEAD + 1))
  fi
done <<< "${CANDIDATES}"

CHECKED=$((PATH_COUNT - SKIPPED_IGNORED - SKIPPED_ALLOWED))
if [[ ${#MOVED_TODOS[@]} -gt 0 ]]; then
  echo "  NOTE: ${#MOVED_TODOS[@]} todo citation(s) resolved via completed/ instead of pending/:"
  for t in "${MOVED_TODOS[@]}"; do echo "        ${t}"; done
  echo "        Not a failure — todos move between those two directories by design."
fi
if [[ "${DEAD}" -eq 0 ]]; then
  echo "  PASS: all ${CHECKED} checkable cited paths resolve"
  echo "        (skipped ${SKIPPED_IGNORED} gitignored, ${SKIPPED_ALLOWED} allow-listed)"
  PASS_COUNT=$((PASS_COUNT + 1))
fi
echo

# ── Directory-only ignore rule, absent directory ──────────────────────────────────────────
# Regression for the defect above: a throwaway repo whose .gitignore holds only the
# directory-only rule `build-out/`, with no build-out directory on disk.
echo "[directory-only ignore rule for an absent directory]"
IGNORE_REPO="$(mktemp -d)"
trap 'rm -rf "${IGNORE_REPO}"' EXIT
git init -q "${IGNORE_REPO}"
printf 'build-out/\n' > "${IGNORE_REPO}/.gitignore"
DIR_ONLY_ANSWER="no"
if cited_path_is_gitignored "build-out" "${IGNORE_REPO}"; then DIR_ONLY_ANSWER="yes"; fi
assert_eq "an absent directory under a directory-only ignore rule counts as gitignored" "yes" "${DIR_ONLY_ANSWER}"
echo

print_results
verify_own_assertion_count "doc-links.test.sh"
if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED}" -ne 0 ]]; then
  echo
  echo "A dead path in a live doc means a reader following it hits 'No such file'."
  echo "Most common cause: a milestone close moved .planning/phases/NN-* into"
  echo ".planning/milestones/vX.Y-phases/NN-*. Repoint the citation to the new location."
  exit 1
fi
echo "=== DOC-LINKS PASSED ==="
