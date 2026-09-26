---
created: 2026-09-20T08:45:00.000Z
title: >-
  CLAUDE.md's "Claude Code / GSD Setup" section is pinned to gsd-core 1.13.0 — installed toolchain
  is 1.14.0, so every "re-verified against 1.13.0" claim and every workflow line-number citation is
  one version stale
area: tooling
resolves_phase: 107
status: >-
  CLOSED at Phase 107 (2026-09-25). All six "not re-checked against the installed 1.14.0" markers
  (D-101-14's five out-list residuals plus a sixth found during Phase 107 discussion — the
  `revert-phase` exact-match claim, D-01) were re-probed against the installed gsd-core 1.14.0 tree
  and CLAUDE.md's GSD section now carries zero such markers. Every sub-claim held on 1.14.0 — no
  new defect was found. The corrections made were: (1) two attribution splits (the persisted
  "ready to plan Phase [X+1]" string is written by two independent code paths, not by
  `transition.md`'s step alone; `/gsd-fast` runs `quick-tasks-migrate` unconditionally while
  `/gsd-quick` only conditionally, not identically); (2) the phase-completion-wall's
  consecutive-upgrade count recounted from FIVE to SIX (1.9.1 → 1.14.0); (3) the stale "five
  archived milestone buckets" figure deleted and replaced with a shape description, not a new
  number, since the mixed-grammar half of the phase-picking fix is not reachable in this repo's
  live ROADMAP; and (4) every workflow line-number citation and drift-history chain removed in
  favor of content-anchor citations (file name + verbatim quote), per this section's own
  "re-locate by content, not by number" standard. The GSD-section line count shrank (374 → 367).
  One claim (`phase.complete`'s honest `roadmap_updated`/`state_updated` reporting) was proved by
  direct behavioral proof — `query phase.complete 107` run twice inside a throwaway worktree with a
  throwaway completion-record fixture — rather than source read alone, since the plan's own phase
  had no SUMMARY yet to satisfy the real command's plan-coverage gate. Full evidence, the per-claim
  ledger, and the cross-reference sweep are in this phase's 107-01 plan SUMMARY (phase directory:
  107-gsd-core-notes-refresh).

  Phase 101 Plan 03 (2026-09-21) closed the mechanically-checkable half first (D-101-14's in-list):
  the `83-audit-count-sweep.sh` regression check, the REQUIREMENTS Status forward-flip allowlist
  asymmetry, the managed-hook hash comparison, and `init.phase-op 87`. That work is unchanged by
  this closure and is not re-litigated here.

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
