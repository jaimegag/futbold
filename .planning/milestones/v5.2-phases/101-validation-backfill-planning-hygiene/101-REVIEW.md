---
phase: 101-validation-backfill-planning-hygiene
reviewed: 2026-09-21T00:00:00Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - CLAUDE.md
findings:
  critical: 0
  warning: 1
  info: 1
  total: 2
status: issues_found
---

# Phase 101: Code Review Report

**Reviewed:** 2026-09-21
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found

## Summary

Phase 101's diff touched only `CLAUDE.md`, in two areas: the archive-policy classification table
(splitting the single `.planning/seeds/` row into dormant/resolved rows) and the GSD-setup section
(re-verifying several gsd-core version claims against the installed 1.14.0, with unverified claims
explicitly stamped as named residuals). Both areas were checked against live repository state
(`git log`, `STATE.md`, `ROADMAP.md`, the installed `~/.claude/gsd-core` tree, and by re-running the
cited scripts/CLI queries directly) rather than taken on faith.

Most of the re-verified claims check out exactly as written: the `milestone.cjs` vs `phase.cjs`
regex asymmetry (`REQUIREMENTS.md` section), the `init.phase-op` archived-phase resolution, and the
`83-audit-count-sweep.sh` 10/10 result were all reproduced byte-for-byte. The file's discipline
around disclosing *what wasn't re-checked* (the `D-101-14` named residuals) is also followed
correctly — those un-reverified claims are not treated as findings here, since the file itself does
not assert their current truth.

One new claim introduced by this phase's diff is factually wrong as written: the resolved-`.planning/seeds/`
row states the archive move happens "at the v5.2 close," but git history and `STATE.md`/`ROADMAP.md`
both show the move already happened mid-milestone, while v5.2 is still open. A second, smaller issue
is an internal wording inconsistency in the hooks-manifest verification paragraph (not part of this
phase's diff, but part of the reviewed file) between "top-level"/"directly under" and the files it
actually covers. No critical issues were found; this is a planning/prose file, not executable code.

## Warnings

### WR-01: Seeds table row misstates *when* the SEED-002 archive move happened

**File:** `CLAUDE.md:201`
**Issue:** The new `.planning/seeds/` (resolved) row reads:

> Into `.planning/milestones/seeds/` — unversioned, mirroring the `.planning/milestones/quick/`
> precedent above: neither a v5.0 nor a v5.2 prefix would be correct here, since v5.0 resolved the
> seed and v5.2 is the one archiving it. The seed's own `resolved:` frontmatter (milestone, date,
> delivering phase) is the provenance record, more precise than any directory name could be.
> **First executed at the v5.2 close, moving `SEED-002`.**

"at the v5.2 close" is a specific, technically-loaded phrase in this same file — the "Close
procedure" section two subsections above (`CLAUDE.md:211-220`) defines exactly what happens "at
close" (`/gsd-complete-milestone`: extend `ALLOW_ABSENT`, `git mv`, run `doc-links.test.sh` in a
clean checkout, commit). The immediately-preceding sketches row (`CLAUDE.md:199`) uses the identical
construction — "first executed at the v4.4 close" — to describe a move that genuinely happened during
that milestone's actual close event.

But per `git log`, the `SEED-002` move happened in commit `db61c3fd`
(`docs(101-02): archive resolved SEED-002 and split seeds classification row`, dated 2026-09-21),
which is a Phase 101 execution commit — not a `/gsd-complete-milestone` run. Per `.planning/ROADMAP.md`'s
own milestone-history footer, `v5.2 started: 2026-09-20` with **no** `v5.2 archived:` line, and
`.planning/STATE.md`'s frontmatter confirms `milestone: v5.2`, `status: verifying` (Phase 101, still
in progress) as of this review. The v5.2 close has not happened. The move already happened, mid-milestone,
outside the "Close procedure" steps this same file lays out.

This will read as actively false once the real v5.2 close eventually runs: whoever executes that
close, following this row, will look at `.planning/seeds/` for a `SEED-002` file to move and find
nothing there — it was already moved weeks earlier during Phase 101, not "at" the close this row
describes.

**Fix:** Reword to describe what actually happened, e.g.: "First executed mid-v5.2, during Phase 101
(commit `db61c3fd`) — ahead of the milestone's own close, since the row's addition and the row's own
example instance were done together per D-101-13/D-101-12." Alternatively, if the intent was to
describe the *general* future-close procedure and the Phase 101 move was a one-off pull-forward,
say so explicitly (e.g. "this instance was pulled forward into Phase 101 rather than waiting for the
literal v5.2 close — future resolved seeds still archive at their owning milestone's close").

## Info

### IN-01: Hooks-manifest verification paragraph mislabels 4 of the 33 checked files as "top-level"

**File:** `CLAUDE.md:560-570`
**Issue:** The paragraph opens: "Re-checked on the installed 1.14.0 (2026-09-21), all 33 **top-level**
managed hooks... Every file **directly under** `~/.claude/hooks/`... was sha256-hashed and compared
against its `gsd-file-manifest.json` entry: **33 of 33 MATCH**." Independently re-running this check
against the live `gsd-file-manifest.json` confirms the substance (33 `hooks/` entries in the
manifest, all 33 hash-match on disk, zero missing) — that part is accurate.

But of those 33 manifest entries, only 29 are actually "directly under" `~/.claude/hooks/`; the other
4 (`hooks/lib/cursor-workspace.js`, `hooks/lib/git-cmd.js`, `hooks/lib/gsd-graphify-rebuild.sh`,
`hooks/lib/injection-patterns.js`) are under the `hooks/lib/` subdirectory — the same subdirectory
the very next sentence discusses ("Eight files under `~/.claude/hooks/lib/`... have no entry in the
manifest at all"). So the paragraph's own scope description ("top-level", "directly under
`~/.claude/hooks/`") contradicts the set it actually verified, which was recursive over `hooks/lib/`
too (just not *all* of `hooks/lib/` — only the 4 of 12 lib files that happen to have manifest
entries). This doesn't change the verified conclusion, only how the scan's scope is described.

**Fix:** Reword the opening claim to something scope-accurate, e.g. "every `hooks/` entry present in
the manifest (29 top-level + 4 under `hooks/lib/`) was sha256-hashed and compared... 33 of 33 MATCH,"
so the "top-level" framing doesn't overlap with the very `lib/` distinction drawn one sentence later.

---

_Reviewed: 2026-09-21_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
