---
phase: 83-gsd-core-tooling-defects
captured: 2026-08-18
gsd_core_version: 1.10.0
purpose: After-fix reproduction evidence for TOOL-01 defect 1 (audit-open under-counts todos
  past 5), pairing with the before-fix evidence in 83-PRE-UPGRADE-REPRO.md. Also corrects a
  mistaken premise in the 83-02-PLAN.md about which gsd-core tool proves patch durability.
---

# Phase 83 — Post-Fix Reproduction Evidence (gsd-core 1.10.0, patched)

**Headline: defect 1 (`audit-open` under-counting past 5) no longer reproduces after the
`countReal` accumulator fix in `~/.claude/gsd-core/bin/lib/audit.cjs`. Defects 2 and 3 were
closed in 83-TRIAGE.md without a patch (no capturable before-state on the installed 1.10.0
build) and are unaffected by this change — code untouched.**

---

## Live reproduction against this repository (2026-08-18, post-fix)

```
$ ls .planning/todos/pending/*.md | wc -l
9

$ node ~/.claude/gsd-core/bin/gsd-tools.cjs query list-todos
{
  "count": 9,
  "todos": [ ... 9 entries ... ]
}

$ node ~/.claude/gsd-core/bin/gsd-tools.cjs query audit-open --json
{
  "scanned_at": "2026-08-18T12:22:25.248Z",
  "has_open_items": true,
  "counts": {
    "debug_sessions": 0, "quick_tasks": 0, "threads": 0,
    "todos": 9,
    "seeds": 0,
    "uat_gaps": 2,
    "verification_gaps": 0, "context_questions": 0, "deferred_items": 0,
    "total": 11
  },
  "items": {
    "todos": [
      { "filename": "2026-08-02-orphaned-bash-test-files-not-in-ci.md", ... },
      { "filename": "2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md", ... },
      { "filename": "2026-08-03-migrate-mockbean-to-mockitobean.md", ... },
      { "filename": "2026-08-03-player-builder-default-annotations.md", ... },
      { "filename": "2026-08-07-backend-origin-named-twice-across-deploy-paths.md", ... },
      { "_remainder_count": 4, "filename": "", "priority": "", "area": "", "summary": "" }
    ],
    "uat_gaps": [
      { "phase": "78", "file": "78-UAT.md", "status": "passed", "open_scenario_count": 0 },
      { "phase": "79", "file": "79-UAT.md", "status": "passed", "open_scenario_count": 0 }
    ]
  }
}
```

**Equality assertions (not hardcoded literals — the plan requires ground-truth comparison
because plan 83-03 may move a todo before this document is read):**

- `counts.todos` (9) **equals** the on-disk `.md` file count in `.planning/todos/pending/` (9). ✅
- `counts.total` (11) **equals** the arithmetic sum of every sibling count field:
  `0+0+0+9+0+2+0+0+0 = 11`. ✅
- `items.todos` still shows only 5 real display entries + one `_remainder_count: 4` sentinel —
  the display cap and the sentinel shape are unchanged; only `counts.todos` changed (5 → 9).
- `query list-todos` (the known-correct path) agrees with the on-disk count (9), same as before
  the fix — confirming the bug was in `audit-open`'s aggregation, not todo discovery, and that
  the fix corrected the aggregation without touching discovery.

At plan time (`83-TRIAGE.md`) the pre-fix numbers were `counts.todos: 5`, `counts.total: 7`. The
observed post-fix numbers above (9 / 11) are evidence, not the test — the durable assertion is
the two equalities above.

---

## Before / after table — defect 1

| State | `counts.todos` | `counts.total` | On-disk `.md` count | Matches disk? |
|---|---|---|---|---|
| 1.9.1 (pre-upgrade, `83-PRE-UPGRADE-REPRO.md`) | 5 | 7 | 9 | ❌ |
| 1.10.0 (post-upgrade, pre-fix, `83-TRIAGE.md`) | 5 | 7 | 9 | ❌ |
| 1.10.0 (post-fix, this document) | 9 | 11 | 9 | ✅ |

Defects 2 (`progress` wrong `milestone_name`) and 3 (`init.phase-op` archived phases) were
**closed without a patch** in `83-TRIAGE.md`'s Authorization Verdict — neither had a capturable
before-state on the installed 1.10.0 build, so TOOL-01's before-fix/after-fix reproduction
requirement could not be satisfied for either, and no code for either was touched by this plan.

---

## Fixture evidence (Task 1 — cap-boundary pair; Task 2 — full sweep)

Task 1 proved the discriminating boundary pair on a controlled 6-todo scratch fixture (session
scratchpad, never inside this repository), driving fixture → installed CLI verb → count
derivation → JSON output → human-text renderer end to end:

| | Before fix | After fix |
|---|---|---|
| `counts.todos` | 5 | 6 |
| `counts.total` | 5 | 6 |
| `items.todos.length` | 6 | 6 (unchanged) |
| sentinel `_remainder_count` | 1 | 1 (unchanged) |
| human text header | `Pending Todos (5 pending)` | `Pending Todos (6 pending)` |
| human text overflow line | `... and 1 more` | `... and 1 more` (unchanged) |

Task 2's re-runnable sweep (`83-audit-count-sweep.sh`) extends this to the full boundary set —
missing, empty, 1, 4, 5 (lower edge of the cap — no sentinel), 6 (upper edge — sentinel 1), 7
(sentinel 2), and 9 (mirrors this repo's live state — sentinel 4) — plus idempotency (two runs
against an unchanged 7-todo fixture produce byte-identical `counts` objects) and ordering (the
`items.todos` filename sequence is identical across those two runs). All 10 assertions pass; see
the script's own output for the full per-case record. The 5-case explicitly confirms **no**
sentinel is present at exactly the cap boundary, proven separately from the 6-case rather than
inferred from it.

---

## What was deliberately NOT changed

| What | Where | Proof |
|---|---|---|
| Display cap (`slice(0, 5)`) | `scanTodos`, `audit.cjs` | `grep -c 'slice(0, 5)' ~/.claude/gsd-core/bin/lib/audit.cjs` → `1` |
| Sentinel push (`_remainder_count: mdFiles.length - 5`) | `scanTodos`, `audit.cjs` | `grep -c '_remainder_count: mdFiles.length - 5' ~/.claude/gsd-core/bin/lib/audit.cjs` → `1` |
| `items.todos` JSON contract/shape | `auditOpenArtifacts`, `audit.cjs` | Task 1 fixture: `items.todos` array is identical (same 5 display entries, same order, same sentinel shape) before and after the fix — only `counts.todos` changed |
| Human-text renderer's overflow read | `formatAuditReport`, `audit.cjs` | `grep -c 'remainder._remainder_count' ~/.claude/gsd-core/bin/lib/audit.cjs` → `1`; Task 1's before/after human-text capture shows the `... and N more` line unchanged in form, only the header count updates |
| `counts.total`'s summation logic | `auditOpenArtifacts`, `audit.cjs` | Untouched — it is a plain sum of the sibling `counts.*` fields, so it becomes correct automatically once `countReal` is correct; no separate edit was needed or made |

The fix is confined entirely to `countReal`'s body (`audit.cjs` around line 688): it changed from
`arr.filter(i => !i.scan_error && !i._remainder_count).length` (which discarded the sentinel's
value) to a `reduce` that adds `scan_error` entries as 0, adds a numeric `_remainder_count`
entry's own value, and adds every other entry as 1 — selected by `typeof i._remainder_count ===
'number'`, not by truthiness, so a hypothetical zero-valued sentinel would still contribute 0
rather than being miscounted as 1 real item (defensive; unreachable today because the sentinel is
only pushed when `mdFiles.length > 5`).

---

## Durability of the local patch

### Correction to the plan's stated verification method

`83-02-PLAN.md` (and its phase-specific warning #7) expected
`node ~/.claude/gsd-core/bin/gsd-tools.cjs detect-custom-files --config-dir ~/.claude` to
transition from `custom_count: 0` to a set including `audit.cjs`, as proof the installer would
back up the patch on the next update. **This does not happen, and cannot happen for this file, by
direct inspection of the shipped source — the premise was wrong, not the patch.**

```
$ node ~/.claude/gsd-core/bin/gsd-tools.cjs detect-custom-files --config-dir ~/.claude
{
  "custom_files": [],
  "custom_count": 0,
  "manifest_found": true,
  "manifest_version": "1.10.0"
}
```

`routeDetectCustomFiles` (`gsd-tools.cjs`) walks the GSD-managed directories and reports a path
as custom only when `!manifestKeys.has(relPath)` — i.e. it detects **files whose path is entirely
absent from the manifest** (a user-added new file), never a **content** mismatch on a path the
manifest already knows about. `gsd-core/bin/lib/audit.cjs` is (and always was) a manifest-known
path, so no in-place edit to its content can ever make this specific command report it — the
command is answering a different question ("did the user add new files?") than the one this task
needed answered ("will the installer detect this file was modified?").

### The mechanism that actually matters: `saveLocalPatches`

The real hash-comparison-based backup logic lives in the installer itself
(`@opengsd/gsd-core`'s `bin/install.js`, function `saveLocalPatches`, cached locally at
`~/.npm/_npx/a78857a30883db8e/node_modules/@opengsd/gsd-core/bin/install.js:9809`), not in
`gsd-tools.cjs`. Its comparison is exactly the content-hash check the plan wanted proven:

```js
for (const [relPath, originalHash] of Object.entries(manifest.files || {})) {
  ...
  const currentHash = fileHash(fullPath);       // sha256 of on-disk content
  if (currentHash !== originalHash) {            // originalHash = manifest.files[relPath]
    // Back up the user's modified version
    ...
  }
}
```

Directly reproducing that exact comparison against this patch:

```
$ node -e "console.log(require('$HOME/.claude/gsd-file-manifest.json').files['gsd-core/bin/lib/audit.cjs'])"
488cc69e2b197bacbeb55736dc765639d075e55fadeb9b2faa32f970129fcdad   # manifest's recorded (pristine) hash

$ shasum -a 256 ~/.claude/gsd-core/bin/lib/audit.cjs
18b792aab80552a53cbfce84378a8b98e11b57ce4e3e542ce95a2562b0f5eafb   # current on-disk (patched) hash
```

The two hashes differ, which is exactly `saveLocalPatches`'s trigger condition
(`currentHash !== originalHash`). **This is deterministic proof that the next `/gsd-update`'s
installer will classify `gsd-core/bin/lib/audit.cjs` as user-modified, back it up to
`gsd-local-patches/`, and record it in `backup-meta.json`** — the real durability mechanism this
task needed to prove, obtained by inspecting the actual installer rather than the diagnostic tool
the plan named.

### Pristine merge baseline seeded

Per the plan's Task 3 instructions (independent of the `detect-custom-files` correction above):

```
$ ls -la ~/.claude/gsd-pristine/gsd-core/bin/lib/audit.cjs
$ shasum -a 256 ~/.claude/gsd-pristine/gsd-core/bin/lib/audit.cjs
488cc69e2b197bacbeb55736dc765639d075e55fadeb9b2faa32f970129fcdad
```

Byte-identical to the Task 1 pristine snapshot and to the manifest's recorded hash. This is
Option B's baseline (`reapply-patches.md` Step 2) for the three-way merge `/gsd-reapply-patches`
performs after an update.

### Conditional survival — stated explicitly, not assumed

Survival of this patch across the next `/gsd-update` is **conditional on `/gsd-reapply-patches`
actually being run afterward** — matching `83-TRIAGE.md`'s own durability paragraph. If that step
is skipped or fails, **the committed `83-audit-cjs-count-fix.patch` in this repository is the
fallback**: it applies cleanly against the pristine baseline (`patch -p1 <
83-audit-cjs-count-fix.patch`, verified during this plan to reproduce the patched file byte for
byte) and can be reapplied manually to any future clean install of `audit.cjs`.

---

## Reproduction command index

- `ls .planning/todos/pending/*.md | wc -l` — ground truth
- `node ~/.claude/gsd-core/bin/gsd-tools.cjs query list-todos` — known-correct path
- `node ~/.claude/gsd-core/bin/gsd-tools.cjs query audit-open --json` — the fixed path
- `bash .planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` — full fixture sweep
- `node --check ~/.claude/gsd-core/bin/lib/audit.cjs` — patched file still parses
