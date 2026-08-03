---
created: 2026-08-02T00:00:00.000Z
title: Migrate the GSD toolchain from the archived get-shit-done-cc to @opengsd/gsd-core
area: tooling
resolves_phase: null
do_at: v4.1 milestone close (after Phase 77 ships, before starting v4.2) — **this seam has arrived: v4.1 shipped and was tagged 2026-08-03**
files:
  - CLAUDE.md
  - .claude/settings.json (local, gitignored — per-developer)
  - ~/.claude/get-shit-done/ (global install, outside repo)
  - ~/.cache/gsd/gsd-update-check.json (global cache, outside repo)
---

## Problem

The GSD upstream moved. `gsd-build/get-shit-done` was **archived read-only on 2026-06-26** and
the project continues as **GSD Core** in `open-gsd/gsd-core`.

| | Old (current) | New |
|---|---|---|
| Repo | `gsd-build/get-shit-done` — archived 2026-06-26 | `open-gsd/gsd-core` — active |
| npm | `get-shit-done-cc@1.42.3` — **deprecated**, frozen 2026-05-23 | `@opengsd/gsd-core@1.9.1` (2026-07-31) |
| Install dir | `~/.claude/get-shit-done/` | `~/.claude/gsd-core/` |
| CLI | `gsd-sdk` (`@gsd-build/sdk@1.42.3`) | `gsd-tools`, `gsd_run`, `gsd-mcp-server` |

**`/gsd-update` is not broken — it is querying a dead package.** The version counter reset on
rebrand (`get-shit-done-cc` reached 1.42.x; `@opengsd/gsd-core` restarted at 1.2.0), so the old
`check-latest-version.cjs` will report "already on the latest version" forever. Upstream documents
this exact failure mode in `docs/cleanup-get-shit-done-cc.md`, where the *higher* old version number
poisons the shared update cache.

Verified locally 2026-08-02:
- `gsd-sdk` → `/opt/homebrew/bin/gsd-sdk` → `@gsd-build/sdk@1.42.3` (the archived `@gsd-build` scope)
- install present at `~/.claude/get-shit-done/`; **no** `~/.claude/gsd-core/`
- `npm view get-shit-done-cc deprecated` → "Package no longer supported."

## Why this is deferred to the milestone close

Phase 77 (DB Import Guard Extraction) is the last phase of v4.1, is scripts-only, and the current
toolchain works. Migrating mid-milestone risks a half-migrated `.planning/` during an active phase
and buys nothing. Do it at the seam.

## What is probably NOT needed

`.planning/` very likely carries over untouched. **We are not the `/gsd-import --from-gsd2` case** —
that path reads a `.gsd/` directory from an older generation. This project is on the direct rebrand
lineage (`get-shit-done-cc` → `gsd-core`), already uses `.planning/`, and its file naming already
matches GSD Core's documented convention (`76-01-PLAN.md` = `{NN}-{MM}-PLAN.md`).

**This is an inference from the docs and naming, not a verified migration.** Confirm it before
trusting it — see step 2.

## The actual work

1. **Install alongside, do not uninstall first.**
   ```bash
   npx -y --package=@opengsd/gsd-core@latest -- gsd-core --claude --global
   ```
   The installer also clears the poisoned update cache. Keep `~/.claude/get-shit-done/` in place
   until step 2 passes.

2. **Verify `.planning/` still reads correctly — this is the go/no-go gate.**
   ```bash
   /gsd-health
   /gsd-progress
   ```
   Expect: v4.1 milestone, Phases 75–77, requirements intact. If phases or state are misread,
   STOP and reassess before touching anything else. Nothing has been destroyed at this point —
   the old install is still on disk.

3. **Resolve the `gsd-sdk` → `gsd-tools` change.** This is the main breakage and may be more than a
   binary rename. `docs/COMMANDS.md` shows `gsd-tools query config-set` but *also* different shapes
   like `gsd-tools.cjs phase uat-passed <N>` — **the generalized `query <verb>` surface is not
   confirmed to survive**. Enumerate the real verb interface first, then update:
   - `CLAUDE.md` — the "Phase completion is NOT automatic" section prescribes
     `gsd-sdk query phase.complete N`, plus `gsd-sdk query commit --files` references elsewhere
   - `.claude/settings.json` — the executor allowlist entry `Bash(gsd-sdk:*)` must become the
     `gsd-tools` equivalent, or headless `gsd-executor`/`gsd-code-fixer` runs get auto-denied
     mid-plan (this previously stalled Phase 56)
   - Memory: `gsd-phase-completion-not-automatic.md`, `gsd_commit_helper_untracked_files.md`

4. **Re-validate the GSD-2-era workarounds documented in CLAUDE.md.** Several may be fixed upstream,
   and a stale workaround is its own hazard:
   - phase completion not firing from `/gsd-verify-work` (verified still broken on 1.42.3 as
     recently as Phase 76, 2026-08-02)
   - `gsd-security-auditor` writing bare `SECURITY.md` needing a `git mv` fixup (did **not**
     reproduce on Phase 76 — it wrote `76-SECURITY.md` correctly)
   - the plan decision-coverage gate only scanning front-matter

5. **Only then** remove the old install:
   ```bash
   npx get-shit-done-cc --uninstall
   ```

## Known defect in the current toolchain — check whether it survives the migration

Found 2026-08-03 while filing post-v4.1 todos. **Do not fix this on `gsd-sdk`** — it may not exist
in `gsd-tools`, and the whole verb surface is being re-derived in step 3 anyway. Verify it there.

**`audit-open` under-reports when a category has more than five items.** With seven files in
`.planning/todos/pending/`, the query returns:

```json
"counts": { "todos": 5, "total": 5 },
"items": { "todos": [ …5 entries…, { "_remainder_count": 2 } ] }
```

The list is capped at 5 and the overflow is expressed as a `_remainder_count` sentinel *inside the
items array* — but `counts.todos` reflects the **capped list**, not the true total. So the count and
the directory disagree, silently, past five.

**Why it matters:** `complete-milestone.md`'s `pre_close_artifact_audit` step reads exactly these
counts to decide whether open items exist and what to write into STATE.md under `## Deferred Items`.
Past five items in any category it would present an incomplete set for acknowledgement, and the
`Known deferred items at close: {count}` line in MILESTONES.md would be wrong.

**It did not affect the v4.1 close** — there were exactly 5 pending todos at that moment, all
displayed, all acknowledged. The two filed afterwards (`player-builder-default-annotations`,
`migrate-mockbean-to-mockitobean`) are what pushed it over the cap.

**How to verify after migrating:**

```bash
ls .planning/todos/pending/*.md | wc -l     # ground truth
gsd-tools query audit-open --json           # or whatever the equivalent verb turns out to be
# compare counts.todos against the file count; check for a _remainder_count sentinel
```

If `gsd-core` still caps, decide whether to report upstream or work around it at milestone close by
counting the directory directly rather than trusting `counts`.

## Safety note — do not run the cleanup doc's manual fallback verbatim

`docs/cleanup-get-shit-done-cc.md` gives a manual fallback of
`rm -rf ~/.claude/gsd-core/ ~/.gemini/gsd-core/ ~/.codex/gsd-core/`, describing those as the *old*
package's leftovers. **That mapping is inverted for this box**: `~/.claude/gsd-core/` does not
exist here, and the live install is `~/.claude/get-shit-done/`. Running it as written would delete
the *new* install and leave the old one. Inspect each path before any `rm -rf`.

## References

- Successor repo: https://github.com/open-gsd/gsd-core
- Migration guide (GSD-2 → Core; **not** our path, read for context only):
  `docs/how-to/migrate-from-gsd-2.md`
- Stale-indicator cleanup: `docs/cleanup-get-shit-done-cc.md`
- `.planning/` schema references: `docs/reference/planning-artifacts.md`, `docs/reference/state-md.md`

---

# OUTCOME — completed 2026-08-03

Migrated to `@opengsd/gsd-core@1.9.1` via
`npx -y --package=@opengsd/gsd-core@latest -- gsd-core --claude --global --profile=full`.

**Pre-flight (all assumptions in this todo verified true):** `gsd-sdk` was v1.42.3 from the
archived `@gsd-build` scope; `~/.claude/get-shit-done/` present, `~/.claude/gsd-core/` absent
(confirming the inverted `rm -rf` hazard); `get-shit-done-cc` deprecated on npm; update cache
poisoned with `latest: 1.42.3`. A full manifest check showed **394/394 tracked files pristine** —
no live local customization, so nothing to preserve.

**Step 2 gate PASSED.** `.planning/` carried over untouched, as this todo predicted. `list-todos`
reads all 7 todos with correct titles; `phases.list` correctly returns 0 (all archived at the v4.1
close). No `--from-gsd2` path was needed.

**Step 3 resolved — the `query <verb>` surface SURVIVED.** This was the todo's main open question.
`gsd_run query phase.complete N`, `query roadmap.analyze`, `query commit`, `query config-get x.y`
all work with the same dotted-verb shape `gsd-sdk` used. The change is invocation, not interface:
`gsd_run` is a launcher that `exec`s `node ~/.claude/gsd-core/bin/gsd-tools.cjs`. It is **not on
PATH** with an npx install, so callers need the full path.

Updated: `CLAUDE.md` (allowlist + phase.complete invocation + workflow line numbers),
`.claude/settings.json` (`Bash(gsd-sdk:*)` → `Bash(gsd_run:*)` + `Bash(gsd-tools:*)`), and 4 memory
files. New memory: `gsd-core-migration-2026-08-03`.

**Step 4 — workaround re-validation:**

| Workaround | Result |
|---|---|
| Phase completion not firing from `/gsd-verify-work` | **Still broken, verbatim.** verify-work.md:667 prose delegation, :672 unconditional success line, transition.md:120-122 interactive gate blocking the write at :169. CLAUDE.md updated with new line numbers. |
| `gsd-sdk query commit` failing on untracked files | **FIXED.** Verified in a throwaway repo: `committed: true`. The memory advising a plain-git fallback was deleted as now-wrong guidance. |
| `gsd-security-auditor` writing bare `SECURITY.md` | Did not reproduce on Phases 76 or 77 (both wrote correctly-prefixed files). Not re-tested under 1.9.1 — leave the memory in place until a real secure-phase run confirms. |
| Plan decision-coverage gate scanning only front-matter | Not re-tested; needs a real plan-phase run. |

**Step 5 — cleanup done differently, and deliberately so.** `npx get-shit-done-cc --uninstall` was
**not** run. gsd-core reuses the *same* `~/.claude/hooks/gsd-*.{js,sh}` paths that `settings.json`
references, and its 1.9.1 manifest now owns 28 files there — so the old uninstaller would have
deleted live hooks and broken every session start. This is the same inverted-ownership hazard this
todo already flagged for the cleanup doc's `rm -rf`, arriving via the uninstaller instead.

Removed manually, each behind a guard that re-verified the precondition immediately before deleting:
`~/.claude/get-shit-done/` (17 dirs, **0 files** — the installer had already emptied it as part of
the `#604` rename), `~/.claude/gsd-local-patches/` (confirmed `from_version: 1.36.0` stale backup),
and `npm uninstall -g @gsd-build/sdk` (the `gsd-sdk` symlink pointed at a *global* npm package, not
the npx cache as this todo assumed).

Post-cleanup integrity: **618/618 manifest files pristine, 0 modified, 0 missing**; all 13
settings.json hook references resolve; poisoned update cache cleared by the installer.

**Rollback:** `~/gsd-migration-backup-20260802-223350.tar.gz` (1.2M).

**Ignore the installer's "Local patches detected (from v1.36.0)" prompt** if it reappears — it
offers `/gsd-update --reapply`, which would inject 1.36.0-era hook edits into 1.9.1. The source
directory has now been removed.

**Two defects carried into the new toolchain — see the follow-up todo**
`2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`.
