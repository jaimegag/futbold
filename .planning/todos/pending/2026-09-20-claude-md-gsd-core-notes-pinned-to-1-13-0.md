---
created: 2026-09-20T08:45:00.000Z
title: >-
  CLAUDE.md's "Claude Code / GSD Setup" section is pinned to gsd-core 1.13.0 — installed toolchain
  is 1.14.0, so every "re-verified against 1.13.0" claim and every workflow line-number citation is
  one version stale
area: tooling
resolves_phase: null  # deliberately unmapped — not a v5.2 deliverable; v5.2 scope is fixed at 5 requirements
status: >-
  PARTIALLY CLOSED at Phase 101 Plan 03 (2026-09-21). The mechanically-checkable half (D-101-14's
  in-list) is done and CLAUDE.md is corrected: the `83-audit-count-sweep.sh` regression check
  re-run against the installed 1.14.0 tree (10/10 PASS, unchanged from 1.13.0); the REQUIREMENTS
  Status forward-flip allowlist re-read from the installed `milestone.cjs`/`phase.cjs` source and
  found genuinely asymmetric (`milestone.cjs` accepts `Pending`/`Gaps Found` only; `phase.cjs` also
  accepts `In Progress`) — CLAUDE.md's prior single combined-list claim was wrong and is now
  corrected; every on-disk managed hook under `~/.claude/hooks/` hashed against
  `gsd-file-manifest.json` (33/33 top-level match, 8 `hooks/lib/*` files present on disk but absent
  from the manifest — a coverage gap, not drift); and `init.phase-op 87` re-probed, still resolving
  the real archive path. Defect 2's consecutive-version count is corrected from "fifth" to
  **sixth** (1.9.1 → 1.14.0) and the `--files-removed` deletion-carrying commit flag is now
  documented in CLAUDE.md.

  **Remains OPEN — the prose/line-number half (D-101-14's out-list) is unchanged and explicitly
  marked, not silently re-timestamped:** the phase-completion wall and its `verify-work.md` /
  `transition.md` line-number citations, the `/gsd-discuss-phase` vs `/gsd-plan-phase` routing
  divergence and its `transition.md:426`/`next.md:259` citations, the 1.12.0 "reports honestly" and
  1.13.0 "picks the right phase" upstream-fix claims, and the `quick-tasks-migrate` (#3730)
  auto-repair claim. All five now carry an inline "**Not re-checked against the installed 1.14.0**"
  marker in CLAUDE.md itself rather than an unmarked stale version stamp. Full detail is in Phase
  101 Plan 03's SUMMARY (phase directory: 101-validation-backfill-planning-hygiene).

  Original filing context, preserved below for provenance: recorded 2026-09-20 during
  `/gsd-new-milestone` for v5.2. `gsd_run runtime-identity --raw` reported
  `{"packageName":"@opengsd/gsd-core","version":"1.14.0"}`, while CLAUDE.md's GSD section stated its
  claims were "re-verified against gsd-core 1.13.0 on 2026-09-07". This is a documentation-accuracy
  issue, not a defect — nothing is known to be broken.
do_at: >-
  At the v5.2 milestone close, or immediately after the next /gsd-update — whichever comes first.
  A milestone close is the reliable moment because defect 2 is only reproducible in the
  between-milestones window, and CLAUDE.md already mandates re-running the audit-count sweep at
  every update.
files:

  - CLAUDE.md  # section "Claude Code / GSD Setup", roughly lines 275-520 at time of filing
  - .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh

origin:
  milestone: v5.2
  finding: >-
    Noticed while bootstrapping /gsd-new-milestone for v5.2 — the workflow's runtime-identity probe
    reported 1.14.0 against CLAUDE.md's 1.13.0 prose.
  recorded_in:
    - .planning/STATE.md

audit_acknowledged:
  milestone: v5.2
  at: 2026-09-22
---

# CLAUDE.md's gsd-core notes are one version stale (1.13.0 → 1.14.0)

## Problem

CLAUDE.md's **Claude Code / GSD Setup** section is unusually evidence-heavy — it cites specific
workflow file line numbers, names which defects are fixed upstream versus still live, and tells the
reader which local patches are retired and must *not* be reapplied. That precision is the section's
value, and it is exactly what goes stale on an upgrade.

The installed toolchain is **1.14.0**. The section's claims were last re-verified against **1.13.0**
on 2026-09-07.

CLAUDE.md says so itself, twice, and both warnings now apply to its own text:

> *"only the line numbers move, so re-check them rather than trusting the citations below"*

> *"Re-derive with `wc -l`, don't trust a figure"*

**Nothing here is known to be broken.** This is documentation accuracy, not a defect. The risk is
the specific one the section was written to prevent: a future session trusting a stale citation,
or reapplying a patch the section calls retired.

## What was already re-verified on 1.14.0

Only one item, done during the v5.2 milestone start:

- **Defect 2 — `milestone_name` read path: STILL BROKEN.** `query progress` returned
  `milestone_name: null` while `.planning/STATE.md` line 4 correctly carried
  `milestone_name: Filter Defaults, Roster Ordering & Validation Backfill`.
  CLAUDE.md line ~488 calls this *"fifth version running"* — it is now the **sixth**
  (1.9.1 → 1.10.0 → 1.11.0 → 1.12.0 → 1.13.0 → 1.14.0). Still deliberately **not filed upstream**
  per the 2026-08-22 operator decision; this remains a standing monitor.

## What is NOT verified against 1.14.0

Line numbers are as of filing and will drift as CLAUDE.md itself is edited — anchor on the quoted
text, not the number.

| Claim | Where | Check |
|---|---|---|
| Phase completion silently fails — 3 compounding causes | ~323–335 | Re-read `verify-work.md:678`/`:683` and `transition.md:157-159`/`:205`. The bug has survived five upgrades verbatim with only line numbers moving; confirm that holds on 1.14.0. |
| `transition.md:426` vs `:476`, `next.md:259` routing divergence | ~282–284 | Same — re-locate by content. |
| `phase complete` reports `roadmap_updated`/`state_updated` honestly (1.12.0) | ~344–352 | Unverified on 1.14.0. |
| `phase complete` no longer picks the wrong phase on archived/mixed-grammar roadmaps (1.13.0) | ~353–360 | This repo has six archived milestone buckets — live exposure, worth re-probing. |
| `quick-tasks-migrate` auto-repairs a pre-registry Quick Tasks header (#3730) | ~414–421 | Unverified on 1.14.0. |
| REQUIREMENTS Status enum allowlist is `Pending` / `In Progress` / `Gaps Found` only | ~439 | Unverified on 1.14.0. Cheap to re-check in `milestone.cjs` / `phase.cjs`. |
| `audit.cjs` patch RETIRED — fixed upstream in 1.12.0 | ~451–476 | **Re-run `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh`** — CLAUDE.md mandates this at every upgrade and it has not been run on 1.14.0. Expect 10/10. |
| `init.phase-op` resolves archived phases (defect 3, fixed 1.12.0) | ~477–487 | Unverified on 1.14.0. |
| Stale-hooks statusline patch RETIRED; stock hook hashes equal to manifest | ~498–517 | 1.14.0 may ship a new `gsd-hook-version` header. Re-check the hook hashes against `gsd-file-manifest.json`. |

## Also worth folding in while editing that section

**1.14.0 added `--files-removed` to `gsd commit`.** The plain `--files` flag **drops deletions**,
which bites specifically at milestone close, where phase-archival commits move directories and must
carry the removals. CLAUDE.md's GSD section does not mention this at all today. Verify a commit's
contents with `git show --stat HEAD` afterwards; note also that the commit message is positional
(a `-m` flag leaks into the subject).

## Solution

1. Re-run the checks in the table above against the installed 1.14.0 tree — **the installed tree,
   not the changelog or the issue tracker.** Two of these defects have produced a false
   "looks fixed" signal from tracker-reading alone.
2. Update each claim to say 1.14.0, correcting defect 2's count from five to six.
3. Add the `--files-removed` note.
4. Apply CLAUDE.md's own D-09/D-13 standard to anything that no longer holds: **delete an
   overclaiming sentence, do not reword it into something vaguer that survives the next round.**

## Not in scope

Filing anything upstream. The 2026-08-22 operator decision stands: defect 2 is a standing monitor,
not an upstream report.
