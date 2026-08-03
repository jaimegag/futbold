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
