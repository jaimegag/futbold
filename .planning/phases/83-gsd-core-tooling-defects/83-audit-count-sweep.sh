#!/usr/bin/env bash
# 83-audit-count-sweep.sh
#
# Re-runnable fixture sweep proving the Phase 83 / TOOL-01 fix to
# ~/.claude/gsd-core/bin/lib/audit.cjs's `countReal` accumulator: that
# `query audit-open --json` reports the true todos count past the 5-item
# display cap, at every boundary case, under repeated runs, without
# changing the displayed items or their order.
#
# Deliberately NOT placed under scripts/__tests__/ and does NOT carry a
# .test.sh suffix: scripts/__tests__/ci-wiring.test.sh enumerates every
# *.test.sh on disk and asserts each is wired into both CI workflows plus
# the README. This script targets a global toolchain file no CI in this
# repo can gate, so it lives here instead.
#
# Usage: bash 83-audit-count-sweep.sh [scratch-base-dir]
#   Defaults to `mktemp -d` — never writes inside this repository.

set -uo pipefail

GSD_TOOLS="${HOME}/.claude/gsd-core/bin/gsd-tools.cjs"
# OWNS_BASE gates removal of $BASE itself in cleanup(): only a base this script
# created is ours to delete. A caller-supplied base is left untouched.
if [ -n "${1:-}" ]; then BASE="$1"; OWNS_BASE=0; else BASE="$(mktemp -d)"; OWNS_BASE=1; fi
mkdir -p "$BASE"

declare -a CREATED_DIRS=()
TOTAL_ASSERTIONS=0
FAILED_ASSERTIONS=0
# 8 per-case assertions + idempotency + ordering = 10.
EXPECTED_ASSERTIONS=10

cleanup() {
  for d in "${CREATED_DIRS[@]:-}"; do
    # -e, not -d: CREATED_DIRS also holds the two idempotency JSON temp files,
    # which a directory test would silently skip (Phase 83 code review, W-01).
    [ -n "$d" ] && [ -e "$d" ] && rm -rf "$d"
  done
  # rmdir, not rm -rf: removes the scratch base only when this script created it
  # AND nothing unexpected is left inside, so a surprise never gets deleted silently.
  [ "${OWNS_BASE:-0}" = "1" ] && [ -d "${BASE:-}" ] && rmdir "$BASE" 2>/dev/null
  return 0
}
trap cleanup EXIT

record() {
  # $1 = exit status of the assertion just run (0 = pass)
  TOTAL_ASSERTIONS=$((TOTAL_ASSERTIONS + 1))
  if [ "$1" -ne 0 ]; then
    FAILED_ASSERTIONS=$((FAILED_ASSERTIONS + 1))
  fi
}

# make_fixture DIR MODE
# MODE is "missing" (.planning/ exists, todos/pending/ does not),
# "empty" (todos/pending/ exists, no .md files), or a positive integer
# (that many synthetic todo files).
make_fixture() {
  local dir="$1" mode="$2"
  mkdir -p "$dir"
  CREATED_DIRS+=("$dir")
  mkdir -p "$dir/.planning"
  if [ "$mode" = "missing" ]; then
    return 0
  fi
  mkdir -p "$dir/.planning/todos/pending"
  if [ "$mode" = "empty" ]; then
    return 0
  fi
  local i
  for ((i = 1; i <= mode; i++)); do
    printf -- '---\narea: t\n---\ntodo %s\n' "$i" >"$dir/.planning/todos/pending/t$i.md"
  done
}

# run_json DIR — runs the real installed verb from inside DIR, prints JSON.
run_json() {
  local dir="$1"
  (cd "$dir" && node "$GSD_TOOLS" query audit-open --json)
}

# check_case NAME JSON EXP_TODOS EXP_TOTAL EXP_ITEMS EXP_SENTINEL
# EXP_SENTINEL is "none" or an integer.
check_case() {
  local name="$1" json="$2" exp_todos="$3" exp_total="$4" exp_items="$5" exp_sentinel="$6"
  node -e '
    const fs = require("fs");
    const j = JSON.parse(fs.readFileSync(0, "utf8"));
    const [name, expTodos, expTotal, expItems, expSentinelArg] = process.argv.slice(1);
    const items = j.items.todos;
    const sentinelEntry = items.find(i => typeof i._remainder_count === "number");
    const sentinelVal = sentinelEntry ? sentinelEntry._remainder_count : null;
    let ok = true;
    const problems = [];
    if (j.counts.todos !== Number(expTodos)) { ok = false; problems.push("counts.todos " + j.counts.todos + " != " + expTodos); }
    if (j.counts.total !== Number(expTotal)) { ok = false; problems.push("counts.total " + j.counts.total + " != " + expTotal); }
    if (items.length !== Number(expItems)) { ok = false; problems.push("items.todos.length " + items.length + " != " + expItems); }
    if (expSentinelArg === "none") {
      if (sentinelEntry) { ok = false; problems.push("unexpected sentinel " + sentinelVal); }
    } else if (sentinelVal !== Number(expSentinelArg)) {
      ok = false; problems.push("sentinel " + sentinelVal + " != " + expSentinelArg);
    }
    const summary = "counts.todos=" + j.counts.todos + " counts.total=" + j.counts.total +
      " items.todos.length=" + items.length + " sentinel=" + (sentinelVal === null ? "none" : sentinelVal);
    if (ok) {
      console.log("PASS [" + name + "] " + summary);
      process.exit(0);
    } else {
      console.log("FAIL [" + name + "] " + summary + " -- " + problems.join("; "));
      process.exit(1);
    }
  ' "$name" "$exp_todos" "$exp_total" "$exp_items" "$exp_sentinel" <<<"$json"
}

echo "=== Phase 83 / TOOL-01 audit-open count-contract sweep ==="
echo "Scratch base: $BASE"
echo

# name | mode | exp_todos | exp_total | exp_items | exp_sentinel
CASES=(
  "missing|missing|0|0|0|none"
  "empty|empty|0|0|0|none"
  "1|1|1|1|1|none"
  "4|4|4|4|4|none"
  "5|5|5|5|5|none"
  "6|6|6|6|6|1"
  "7|7|7|7|6|2"
  "9|9|9|9|6|4"
)

overall_status=0

for entry in "${CASES[@]}"; do
  IFS='|' read -r name mode exp_todos exp_total exp_items exp_sentinel <<<"$entry"
  dir="$BASE/case-$name"
  make_fixture "$dir" "$mode"
  json="$(run_json "$dir")"
  run_status=$?
  if [ "$run_status" -ne 0 ]; then
    echo "FAIL [$name] audit-open --json exited non-zero ($run_status)"
    record 1
    overall_status=1
    continue
  fi
  if check_case "$name" "$json" "$exp_todos" "$exp_total" "$exp_items" "$exp_sentinel"; then
    record 0
  else
    record 1
    overall_status=1
  fi
done

# --- Idempotency + ordering, against a dedicated unchanged 7-todo fixture ---
idem_dir="$BASE/case-idem-7"
make_fixture "$idem_dir" 7

json_a="$(run_json "$idem_dir")"
json_b="$(run_json "$idem_dir")"
tmp_a="$BASE/.idem-a.json"
tmp_b="$BASE/.idem-b.json"
printf '%s' "$json_a" >"$tmp_a"
printf '%s' "$json_b" >"$tmp_b"
CREATED_DIRS+=("$tmp_a" "$tmp_b")

node -e '
  const fs = require("fs");
  const a = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
  const b = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const countsA = JSON.stringify(a.counts);
  const countsB = JSON.stringify(b.counts);
  if (countsA !== countsB) {
    console.log("FAIL [idempotency] counts differ across two runs: " + countsA + " vs " + countsB);
    process.exit(1);
  }
  console.log("PASS [idempotency] counts identical across two runs: " + countsA);
  process.exit(0);
' "$tmp_a" "$tmp_b"
idem_status=$?
record "$idem_status"
[ "$idem_status" -ne 0 ] && overall_status=1

node -e '
  const fs = require("fs");
  const a = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
  const b = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const seqOf = (doc) => doc.items.todos.map(i => i.filename !== "" ? i.filename : ("_remainder:" + i._remainder_count));
  const seqA = JSON.stringify(seqOf(a));
  const seqB = JSON.stringify(seqOf(b));
  if (seqA !== seqB) {
    console.log("FAIL [ordering] items.todos sequence differs across two runs: " + seqA + " vs " + seqB);
    process.exit(1);
  }
  console.log("PASS [ordering] items.todos sequence identical across two runs: " + seqA);
  process.exit(0);
' "$tmp_a" "$tmp_b"
ord_status=$?
record "$ord_status"
[ "$ord_status" -ne 0 ] && overall_status=1

echo
# --- Non-vacuity guard ---
if [ "$TOTAL_ASSERTIONS" -lt "$EXPECTED_ASSERTIONS" ] || [ "$FAILED_ASSERTIONS" -gt 0 ]; then
  echo "FAIL [non-vacuity] executed $TOTAL_ASSERTIONS assertions (expected $EXPECTED_ASSERTIONS), $FAILED_ASSERTIONS failed"
  overall_status=1
else
  echo "PASS [non-vacuity] executed $TOTAL_ASSERTIONS/$EXPECTED_ASSERTIONS assertions, 0 failed"
fi

echo
if [ "$overall_status" -eq 0 ]; then
  echo "=== SWEEP PASSED ==="
else
  echo "=== SWEEP FAILED ==="
fi

exit "$overall_status"
