---
status: passed
phase: 83-gsd-core-tooling-defects
source: [83-VERIFICATION.md]
started: 2026-08-20
updated: 2026-08-20
---

## Current Test

number: 1
name: Local patch to `audit.cjs` survives (or is recoverable across) the next `/gsd-update`
status: EXECUTED 2026-08-20 — passed (see Result below)
expected: |
  After the next `/gsd-update` runs, the `countReal` fix in
  `~/.claude/gsd-core/bin/lib/audit.cjs` is either preserved or restored, and the
  count-cap behavior is provably still fixed:

  1. The installer's `saveLocalPatches` hash comparison backs the modified file up
     (manifest hash `488cc69e…` vs patched on-disk hash `18b792aa…` differ, which is
     its trigger condition — NOT `detect-custom-files`, which only flags files absent
     from the manifest and reports `custom_count: 0` regardless).
  2. Either `/gsd-reapply-patches` restores it, or
     `.planning/phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch` is
     applied by hand against the fresh pristine baseline
     (`patch -p1 < 83-audit-cjs-count-fix.patch`).
  3. `bash .planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh`
     exits 0 with 10/10 PASS afterward.
  4. `node ~/.claude/gsd-core/bin/gsd-tools.cjs query audit-open --json` reports
     `counts.todos` equal to `ls .planning/todos/pending/*.md | wc -l` — never
     silently reverted to the capped 5.
awaiting: nothing — test executed and passed 2026-08-20

## Tests

### 1. Local patch survives or is recoverable across the next `/gsd-update`
expected: The patch is backed up by `saveLocalPatches`, restored via `/gsd-reapply-patches` or the committed diff, and the sweep exits 0 with 10/10 PASS. `counts.todos` still matches the on-disk count.
result: PASSED — exercised against a real 1.10.0 → 1.11.0 upgrade on 2026-08-20.

Evidence, in order observed:

1. **Pre-state.** Manifest drift computed across all 673 tracked files: exactly 1 modified —
   `gsd-core/bin/lib/audit.cjs` (`488cc69e` → `18b792aa`), matching the documented hashes.
2. **Backup fired.** The installer printed `Found 1 locally modified GSD file(s) — backed up to
   gsd-local-patches/` naming `gsd-core/bin/lib/audit.cjs`, plus `Preserved gsd-pristine/ (1
   file(s)) for three-way merge`. Both files confirmed on disk.
3. **Regression confirmed real.** Post-upgrade, unpatched: `counts.todos: 5` against 9 files on
   disk — the defect is still present in 1.11.0, and the changelog shows no upstream fix.
4. **Recovery diff applied at exit 0.** `patch -p1 < 83-audit-cjs-count-fix.patch` succeeded
   against 1.11.0 despite `countReal` moving 687 → 1055 and the scanners being restructured
   (`countReal(debugSessions.items)`) — the targeted line is byte-identical across versions, so
   `patch` absorbed the move as an offset.
5. **Behavior re-proved.** `node --check` OK; invariants intact at their new lines (display cap
   :549, sentinel push :563, renderer :1195); `counts.todos: 9` matches on-disk 9; sweep exits 0
   with 10/10 PASS.
6. **Protection re-armed.** Manifest drift is 1 again (`e2918894` → `c62952a3`), so the next
   upgrade will back the patch up exactly as this one did.

Two findings worth carrying forward, both recorded in CLAUDE.md:

- **Never copy the `gsd-local-patches/` file back.** It holds the *old version's* patched file;
  copying it restores the fix while silently reverting everything else the upgrade changed in that
  file. Apply the diff instead.
- **1.11.0 changed `audit-open`'s scanning breadth.** On this repo `uat_gaps` went 2 → 10 and
  `verification_gaps` 0 → 7 (total 11 → 26) with no change to the underlying artifacts. Unrelated
  to this patch, but `complete-milestone`'s `pre_close_artifact_audit` reads these counts, so
  expect a larger open-item report at v4.2 close than the phase-83 evidence files show.

## Summary

total: 1
passed: 1
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

None. The `verification: backstop` truth from `83-03-PLAN.md`'s `must_haves` is now discharged
with direct evidence rather than left as a documented residual: the 1.10.0 → 1.11.0 upgrade on
2026-08-20 exercised the full detect → back up → regress → recover → re-prove cycle.

All four mitigations were confirmed working end-to-end, not merely present: the committed recovery
diff (applied at exit 0), the seeded pristine baseline, the re-runnable sweep (10/10 after
recovery), and the CLAUDE.md durability note (since updated with what the upgrade taught).

**Residual that remains, unchanged:** recovery is still a manual step. Nothing forces it after an
upgrade, so an unattended `/gsd-update` still leaves `audit-open` under-reporting until someone
reapplies the diff. That is T-83-16 / R-83-02, accepted and logged in `83-SECURITY.md`.
