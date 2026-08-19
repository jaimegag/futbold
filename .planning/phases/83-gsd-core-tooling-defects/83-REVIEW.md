---
phase: 83-gsd-core-tooling-defects
reviewed: 2026-08-20T00:00:00Z
depth: standard
files_reviewed: 3
files_reviewed_list:
  - .planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh
  - .planning/phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch
  - ~/.claude/gsd-core/bin/lib/audit.cjs (out-of-repo, patched hunk only — countReal accumulator, scanTodos, formatAuditReport todos block)
findings:
  critical: 0
  warning: 1
  info: 1
  total: 2
status: issues_found
---

# Phase 83: Code Review Report

**Reviewed:** 2026-08-20
**Depth:** standard
**Files Reviewed:** 3 (2 in-repo, 1 out-of-repo review-only)
**Status:** issues_found (no Critical findings; one Warning)

## Summary

Reviewed the three code artifacts from Phase 83's TOOL-01 defect-1 fix: the fixture sweep
(`83-audit-count-sweep.sh`), the recovery patch (`83-audit-cjs-count-fix.patch`), and the live
patched hunk in the out-of-repo `~/.claude/gsd-core/bin/lib/audit.cjs`.

**The sweep's evidence should be trusted.** I ran it live against a disposable scratch base
(never the real `.planning/` tree) and it reproduced exactly what it claims: 10/10 non-vacuous
assertions, correct boundary behavior at 5 (no sentinel) vs. 6 (sentinel=1), correct overflow
math at 7 and 9, and idempotent/order-stable output across repeated runs. `git status --porcelain`
showed nothing new in the repo before or after. The expected values in the `CASES` array are
hardcoded literals computed independently by the plan author (`min(mode,5)` display length,
`mode` for `counts.todos`, `mode-5` for the sentinel) — they are not read back from the code path
under test, so the sweep can and would fail against the pre-patch `countReal` (verified by
inspection: pre-patch `counts.todos` saturates at 5, which fails every case above 5 in the
`CASES` table).

**The `countReal` patch is correct.** I read the live installed file directly (not just the
patch) and confirmed: `scan_error` entries contribute 0, entries with a `typeof _remainder_count
=== 'number'` contribute that value, everything else contributes 1 — exactly once each, and the
sentinel branch is guarded by `typeof ... === 'number'` rather than truthiness, as required.
`countReal` has exactly 9 call sites (one per scanner category); `_remainder_count` and the
`slice(0, 5)` display cap appear in `audit.cjs` only in `scanTodos` — todos is the only capped
scanner, so the generic reduce cannot silently miscount any other category. The human-text
renderer (`formatAuditReport`, lines 784–796) still derives `realTodos`/`remainder` directly from
`items.todos` and is untouched, matching the plan's constraint.

**The patch file is faithful.** Applied `83-audit-cjs-count-fix.patch` with `patch -p1
--no-backup-if-mismatch` against the seeded `~/.claude/gsd-pristine/gsd-core/bin/lib/audit.cjs`
baseline (hash `488cc69e...`) — it applied with zero fuzz/offset and the result is byte-identical
(`shasum -a 256` match) to the currently-installed patched file (`18b792aa...`). The recovery path
is real, not just documented.

One real defect found in the sweep script's cleanup logic (Warning, not a trust-undermining
issue — it leaks two small JSON files to the system temp dir on every run, never touches the
repo, and does not affect the correctness of any assertion).

## Warnings

### WR-01: `cleanup()` never removes the idempotency temp files it tracks

**File:** `.planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh:31-36, 151-155`
**Issue:** `cleanup()` iterates `CREATED_DIRS` and removes an entry only if `[ -d "$d" ]` is true:

```bash
cleanup() {
  for d in "${CREATED_DIRS[@]:-}"; do
    [ -n "$d" ] && [ -d "$d" ] && rm -rf "$d"
  done
}
```

But the idempotency-check temp files are also pushed into the same array as plain files, not
directories:

```bash
tmp_a="$BASE/.idem-a.json"
tmp_b="$BASE/.idem-b.json"
printf '%s' "$json_a" >"$tmp_a"
printf '%s' "$json_b" >"$tmp_b"
CREATED_DIRS+=("$tmp_a" "$tmp_b")
```

`[ -d "$tmp_a" ]` is always false for a regular file, so the `&&`-chain short-circuits and
`rm -rf` never runs for either path. Verified empirically: after a full sweep run against a fresh
scratch base, `.idem-a.json` and `.idem-b.json` remain on disk while every `case-*` fixture
directory is correctly removed. The array name (`CREATED_DIRS`) and the script's own claim ("It
removes only the directories it created" — `83-02-PLAN.md` task 2 action text) both imply
complete cleanup; this is a real gap between claimed and actual behavior, on every invocation, not
just an error path.

Impact is low — the leak lands in the system temp dir (`mktemp -d` default) or wherever the
caller points `$BASE`, never inside this repository, and it doesn't affect the correctness of any
PASS/FAIL result. But it does violate the CLAUDE.md "clean up after yourself" scratch-file rule in
spirit, and repeated invocations (this sweep is re-runnable and will be re-run after future
`gsd-core` updates) will accumulate stray files indefinitely.

**Fix:** Use an existence check that covers both files and directories:

```bash
cleanup() {
  for d in "${CREATED_DIRS[@]:-}"; do
    [ -n "$d" ] && [ -e "$d" ] && rm -rf "$d"
  done
}
```

`rm -rf` already handles both file and directory targets correctly once the guard stops excluding
files.

## Info

### IN-01: No guard against a caller-supplied `BASE` that already contains unrelated content

**File:** `.planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh:22-23`
**Issue:** `BASE="${1:-$(mktemp -d)}"` accepts an arbitrary directory from the caller with no
validation that it's empty, non-existent, or outside version control. The default path
(`mktemp -d`) is safe and is what both the header comment and the task's own constraints assume
will be used, but nothing in the script itself prevents `bash 83-audit-count-sweep.sh
/Users/jaime/workspace/futbold` (or any populated directory) from happily creating
`case-missing/`, `case-1/`, etc. as new subdirectories there. The task's `<constraints>` block
explicitly warns the operator not to do this — which itself signals the risk is real enough to
call out, just not currently defended in code.
**Fix:** Optional hardening, not required before this ships as-is: reject a `$BASE` that resolves
inside the current repo, e.g. `case "$(cd "$BASE" && pwd)" in "$(cd "$(git rev-parse
--show-toplevel 2>/dev/null || echo /nonexistent)" && pwd)"*) echo "refusing: BASE inside repo"
>&2; exit 1;; esac`, or simply document the caller-supplied-arg risk more prominently in the
header comment (it currently documents only the default-arg safety, not the override risk).

---

_Reviewed: 2026-08-20T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
