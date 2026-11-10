---
phase: 83-gsd-core-tooling-defects
plan: 02
subsystem: tooling
tags: [gsd-core, audit-open, out-of-repo-patch, unified-diff, sha256, saveLocalPatches]

requires:
  - phase: 83-gsd-core-tooling-defects (83-01, 83-TRIAGE.md)
    provides: "Authorization Verdict authorizing exactly one local patch — the todos count-derivation defect in ~/.claude/gsd-core/bin/lib/audit.cjs"
provides:
  - "Patched ~/.claude/gsd-core/bin/lib/audit.cjs — countReal accumulator adds back the _remainder_count sentinel instead of discarding it, so counts.todos/counts.total match the true on-disk total past the 5-item display cap"
  - "83-audit-count-sweep.sh — re-runnable fixture sweep proving the count contract at 0/1/4/5/6/7/9 pending todos, idempotency, and ordering invariance"
  - "83-audit-cjs-count-fix.patch — committed, reviewable, byte-verified unified diff of the out-of-repo edit"
  - "83-POST-FIX-REPRO.md — after-fix evidence pairing with 83-PRE-UPGRADE-REPRO.md, plus a correction to the plan's durability-verification premise"
  - "~/.claude/gsd-pristine/gsd-core/bin/lib/audit.cjs — pristine 1.10.0 baseline seeded for /gsd-reapply-patches' three-way merge"
affects: ["83-03"]

actuals:
  tokens: 5800
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Reduce-based count accumulation instead of filter+length, selecting the sentinel branch by typeof === 'number' rather than truthiness"
    - "Correcting a plan's mistaken tool-behavior premise via direct inspection of the actual mechanism (the real installer's saveLocalPatches) rather than the diagnostic tool the plan named (detect-custom-files) — same 'inspect, don't infer' discipline 83-01 established for date-adjacency traps"

key-files:
  created:
    - .planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh
    - .planning/phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch
    - .planning/phases/83-gsd-core-tooling-defects/83-POST-FIX-REPRO.md
  modified: []
  out_of_repo:
    - ~/.claude/gsd-core/bin/lib/audit.cjs
    - ~/.claude/gsd-pristine/gsd-core/bin/lib/audit.cjs

key-decisions:
  - "countReal changed from arr.filter(i => !i.scan_error && !i._remainder_count).length to a reduce that adds scan_error entries as 0, a numeric _remainder_count entry as its own value, and every other entry as 1 — confined entirely to that one function, leaving slice(0, 5), the sentinel push, counts.total's summation, and the human-text renderer untouched (each verified by a positive grep before and after)"
  - "Sentinel branch selected by typeof i._remainder_count === 'number', not truthiness, so a hypothetical zero-valued sentinel would still contribute 0 rather than being miscounted as 1 real item (defensive; unreachable today since the sentinel is only pushed when mdFiles.length > 5)"
  - "detect-custom-files --config-dir ~/.claude does NOT and cannot flip to custom_count >= 1 for this patch, contrary to the plan's phase-specific warning #7 and Task 3's literal acceptance criterion — confirmed by direct inspection of routeDetectCustomFiles (gsd-tools.cjs), which flags only paths absent from the manifest (new files), never a content-hash mismatch on a manifest-known path. Substituted the actual durability proof: the real installer's saveLocalPatches (install.js, cached under ~/.npm/_npx/.../@opengsd/gsd-core/bin/install.js) does exactly the content-hash comparison the plan wanted, and manually reproducing that comparison shows the manifest's recorded hash (488cc69e...) differs from the current on-disk hash (18b792aa...) — the exact trigger condition that will cause the next /gsd-update to back up this file"
  - "Task 1 produced no in-repo file changes (its only <files> target lives outside this repository), so no per-task commit was made for it — its work is captured in Task 3's committed patch/diff and POST-FIX-REPRO.md instead"

patterns-established:
  - "When a plan's acceptance criterion tests tool behavior that turns out to be factually wrong, do not force the check to pass (e.g. by mutating the manifest) — inspect the real mechanism, substitute the correct proof, and document the correction with primary-source evidence in the deliverable it affects"

requirements-completed: [TOOL-01]

coverage:
  - id: D1
    description: "query audit-open --json reports counts.todos equal to the true on-disk pending-todo count (not capped at 5), with counts.total correctly summing the sibling fields"
    requirement: "TOOL-01"
    verification:
      - kind: other
        ref: "bash .planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh (10/10 PASS); live repo check: counts.todos=9 == on-disk 9, counts.total=11 == 9+2"
        status: pass
    human_judgment: false
  - id: D2
    description: "The display cap, sentinel push, items.todos JSON shape, and human-text overflow renderer are provably unchanged by the fix"
    requirement: "TOOL-01"
    verification:
      - kind: other
        ref: "grep -c 'slice(0, 5)' / '_remainder_count: mdFiles.length - 5' / 'remainder._remainder_count' each == 1; Task 1 fixture items.todos array byte-identical before/after"
        status: pass
    human_judgment: false
  - id: D3
    description: "The out-of-repo patch is recoverable and durable: a committed unified diff reproduces the patched file byte-for-byte, and the actual update-time hash-comparison mechanism (saveLocalPatches) will detect and back it up"
    requirement: "TOOL-01"
    verification:
      - kind: other
        ref: "patch -p1 < 83-audit-cjs-count-fix.patch against pristine reproduces sha256 18b792aa... exactly; saveLocalPatches' comparison manually reproduced: manifest hash 488cc69e... != on-disk hash 18b792aa..."
        status: pass
    human_judgment: false

duration: ~10min
completed: 2026-08-18
status: complete
---

# Phase 83 Plan 02: gsd-core `audit-open` Count-Cap Fix Summary

**Patched the installed `~/.claude/gsd-core/bin/lib/audit.cjs` so `query audit-open --json` reports the true todos count past the 5-item display cap, proved on an 8-case fixture sweep plus live before/after evidence against this repo, with the out-of-repo edit committed as a reviewable diff and its real durability mechanism (not the one the plan assumed) verified by direct source inspection.**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-08-18T12:19:22Z
- **Completed:** 2026-08-18T12:27:20Z (approx.)
- **Tasks:** 3
- **Files modified:** 1 out-of-repo (`audit.cjs`) + 1 out-of-repo created (`gsd-pristine/.../audit.cjs`) + 3 in-repo created

## Accomplishments

- Fixed `countReal` in `~/.claude/gsd-core/bin/lib/audit.cjs` (Phase 83 TOOL-01 defect 1): it now accumulates the `_remainder_count` sentinel's value instead of filtering it out, so `counts.todos`/`counts.total` match the true on-disk total past the 5-item display cap. Proved on a controlled 6-todo fixture (before: `counts.todos: 5`; after: `6`) and on this repo's live 9-todo state (before: `5`/`7`; after: `9`/`11` — matching the on-disk count exactly).
- Wrote `83-audit-count-sweep.sh`, a re-runnable fixture sweep proving the count contract across missing/empty/1/4/5/6/7/9 pending-todo cases plus idempotency (two runs against an unchanged fixture produce byte-identical `counts`) and ordering (identical `items.todos` filename sequence across those two runs) invariance — 10/10 assertions pass, with a non-vacuity guard on the executed-assertion count.
- Captured `83-POST-FIX-REPRO.md`, closing the TOOL-01 evidence loop with equality-based assertions (not hardcoded literals) against this repo, and committed `83-audit-cjs-count-fix.patch` — a unified diff, headed with the target path, baseline version, and baseline SHA-256, verified to reproduce the patched file byte-for-byte when applied to the pristine snapshot.
- **Corrected a mistaken premise in the plan itself:** `detect-custom-files --config-dir ~/.claude` cannot and does not detect this patch (it only flags paths absent from the manifest, never a content change on a manifest-known path — confirmed by reading `routeDetectCustomFiles` in `gsd-tools.cjs`). Substituted the real proof by locating and reading the actual installer's `saveLocalPatches` function (`install.js`, cached in the npx package cache) and manually reproducing its exact hash comparison: the manifest's recorded hash (`488cc69e...`) differs from the current on-disk hash (`18b792aa...`) — precisely the condition that triggers a backup on the next `/gsd-update`.
- Seeded `~/.claude/gsd-pristine/gsd-core/bin/lib/audit.cjs` with the pristine 1.10.0 baseline (byte-identical to the Task 1 snapshot and the manifest's recorded hash), giving `/gsd-reapply-patches` its Option B three-way-merge baseline.

## Task Commits

Each task with in-repo changes was committed atomically. Task 1's only file target (`~/.claude/gsd-core/bin/lib/audit.cjs`) lives outside this repository, so it produced no separate in-repo commit — its patch is captured in Task 3's commit below.

1. **Task 1: Prove the defect on a fixture, patch the count derivation, prove it fixed** - out-of-repo edit only, no in-repo commit (evidence and diff committed in Task 3)
2. **Task 2: Sweep the count contract across the cap boundary and the empty cases** - `06de3ac` (test)
3. **Task 3: Capture the after-fix reproduction, the diff, and the durability registration** - `99b0196` (docs)

## Files Created/Modified

- `~/.claude/gsd-core/bin/lib/audit.cjs` (out-of-repo, no CI here gates it) — `countReal`'s body replaced with a `reduce` that adds back the `_remainder_count` sentinel's value instead of filtering it out; nothing else in the file changed.
- `~/.claude/gsd-pristine/gsd-core/bin/lib/audit.cjs` (out-of-repo, created) — pristine 1.10.0 baseline for the reapply-patches three-way merge.
- `.planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` - Re-runnable fixture sweep (8 boundary/edge cases + idempotency + ordering + non-vacuity guard, 10 assertions, all passing).
- `.planning/phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch` - Committed unified diff of the out-of-repo edit, header naming target path/baseline version/baseline SHA-256, verified to reproduce the patch byte-for-byte.
- `.planning/phases/83-gsd-core-tooling-defects/83-POST-FIX-REPRO.md` - After-fix reproduction evidence, before/after table, fixture evidence summary, "deliberately not changed" grep proofs, and the `detect-custom-files`/`saveLocalPatches` durability correction.

## Decisions Made

See `key-decisions` in frontmatter. The most consequential one: rather than trying to make the plan's literal `detect-custom-files` verify sub-check pass (which would require corrupting the manifest — itself a form of "weakening the evidence," explicitly prohibited by the plan's own threat model T-83-07), I inspected the actual update-time mechanism, proved it independently, and documented the correction in `83-POST-FIX-REPRO.md` with primary-source citations (both `gsd-tools.cjs`'s `routeDetectCustomFiles` and the real `install.js`'s `saveLocalPatches`).

## Deviations from Plan

### Auto-fixed / Corrected Issues

**1. [Rule 4-adjacent — factual correction, not an architectural change] `detect-custom-files` cannot prove this patch's durability; the plan's premise was wrong**
- **Found during:** Task 3, while attempting the plan's literal verify (`detect-custom-files --config-dir ~/.claude` expected to report `custom_count >= 1`).
- **Issue:** The command reported `custom_count: 0` both before and after the patch. Direct inspection of `routeDetectCustomFiles` in `~/.claude/gsd-core/bin/gsd-tools.cjs` shows it flags a path as custom only when `!manifestKeys.has(relPath)` — i.e. it detects entirely new, unlisted files, never a content-hash mismatch on a path the manifest already tracks. `gsd-core/bin/lib/audit.cjs` is a manifest-known path, so no in-place content edit to it can ever make this specific command report it, regardless of how correct or durable the patch is.
- **Fix:** Located the actual update-time mechanism — `saveLocalPatches` inside the real installer (`@opengsd/gsd-core`'s `bin/install.js`, cached at `~/.npm/_npx/a78857a30883db8e/node_modules/@opengsd/gsd-core/bin/install.js:9809`), which does perform the content-hash comparison the plan wanted (`fileHash(fullPath) !== manifest.files[relPath]`). Manually reproduced that exact comparison: manifest's recorded hash for `audit.cjs` (`488cc69e...`) differs from the current on-disk (patched) hash (`18b792aa...`) — deterministic proof the next `/gsd-update` will detect and back up this file via `saveLocalPatches`, satisfying the actual intent behind Task 3's durability requirement even though the named diagnostic command cannot demonstrate it.
- **Files affected:** None modified to force the check; `83-POST-FIX-REPRO.md`'s "Durability of the local patch" section documents the correction with both source citations and the reproduced hash comparison.
- **Verification:** `saveLocalPatches` source read directly at the cited line; hash comparison reproduced with `shasum -a 256` and a one-line `node -e` reading the manifest — both captured verbatim in `83-POST-FIX-REPRO.md`.
- **Committed in:** `99b0196`

---

**Total deviations:** 1 (a factual correction to the plan's verification premise, not a code change)
**Impact on plan:** No scope creep, no additional code touched. The fix itself matches the plan's `<action>` exactly. Only the *proof* of durability changed — from the plan-named tool (which cannot answer the question asked of it) to the tool that actually governs update-time file preservation. This is recorded in the deliverable the plan itself specified (`83-POST-FIX-REPRO.md`) rather than silently worked around.

## Issues Encountered

None beyond the deviation above — every other acceptance criterion across all three tasks passed on the first attempt, including the full 8-case-plus-invariance fixture sweep.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- TOOL-01 is satisfied for defect 1: local patch applied, before/after reproduction captured (`83-PRE-UPGRADE-REPRO.md` + `83-TRIAGE.md` for before, `83-POST-FIX-REPRO.md` for after), and the patch is both recoverable (committed diff, byte-verified) and durable-on-update (proven via direct inspection of the real installer mechanism, with `gsd-pristine/` seeded for the three-way merge).
- `complete-milestone`'s `pre_close_artifact_audit` will now read true counts at v4.2's close — the defect this plan closes was specifically blocking that gate.
- Plan 83-03 has two explicit, still-undecided upstream-filing inputs waiting on operator judgment (carried from `83-TRIAGE.md`, unchanged by this plan): file defect 1 (the count-cap bug just fixed locally) upstream now, since it was confirmed unreported; and either file defect 2's read-path root cause now or wait for the v4.2-close between-milestones window to re-test it live. Plan 83-03 also owns actually running `/gsd-reapply-patches` (or documenting that step) so this patch survives the next `/gsd-update` in practice, not just in principle.
- The pending-todo count on disk (`.planning/todos/pending/*.md`) remained at 9 throughout this plan, unchanged by any task — the counts were corrected without touching the evidence they summarize, as the plan's threat model required.

---
*Phase: 83-gsd-core-tooling-defects*
*Completed: 2026-08-18*

## Self-Check: PASSED

- FOUND: `.planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh`
- FOUND: `.planning/phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch`
- FOUND: `.planning/phases/83-gsd-core-tooling-defects/83-POST-FIX-REPRO.md`
- FOUND: `.planning/phases/83-gsd-core-tooling-defects/83-02-SUMMARY.md`
- FOUND: `~/.claude/gsd-pristine/gsd-core/bin/lib/audit.cjs`
- FOUND commit `06de3ac` (Task 2)
- FOUND commit `99b0196` (Task 3)
- FOUND commit `30490c8` (SUMMARY)
- `node --check ~/.claude/gsd-core/bin/lib/audit.cjs` parses cleanly (verified during Task 1)
- `bash .planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` exits 0, 10/10 assertions passing (re-verified after the SUMMARY commit)
