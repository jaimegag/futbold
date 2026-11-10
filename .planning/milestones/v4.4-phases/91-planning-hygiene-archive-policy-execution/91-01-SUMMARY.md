---
phase: 91-planning-hygiene-archive-policy-execution
plan: 01
subsystem: docs
tags: [gsd, planning-hygiene, doc-links, ci-gate]

requires:
  - phase: 89-guard-right-sizing
    provides: CLAUDE.md calibration rules (guard proportionality, no checker-for-a-checker)
provides:
  - "A closed classification table in CLAUDE.md giving every top-level .planning/ entry an archive/stays-live/delete verdict"
  - "A numbered close procedure in CLAUDE.md that states the allow-list/repoint-FIRST ordering rule"
  - "Two new ALLOW_ABSENT entries in doc-links.test.sh (.planning/quick/, .planning/research/), proven load-bearing by a simulated-absence probe"
  - "The tracked .planning/milestones/quick/ archive destination, ready for plan 91-02"
affects: [91-02-execute-archive]

actuals:
  tokens: 12000
  tasks: 2
  commits: 1

tech-stack:
  added: []
  patterns:
    - "Two-commit split for a guard-then-move sequence: land the allow-list/prep commit first (a no-op against still-present paths), prove it green under simulated absence, then the moving commit is never transiently red"

key-files:
  created:
    - .planning/milestones/quick/README.md
  modified:
    - CLAUDE.md
    - scripts/__tests__/doc-links.test.sh

key-decisions:
  - "Classification table covers 9 directory-shaped rows plus one combined 'loose top-level files' row (11 files), matching the planner's preferred grouping over one row per file."
  - "Angle-bracket placeholder form `.planning/milestones/<vX.Y>-sketches/` and `<vX.Y>-phases/` used for every version-prefixed archive path cited in the new section, per measured finding F-2 (a bare `vX.Y-` placeholder reds the doc-links gate)."
  - ".planning/milestones/quick/README.md deliberately carries no enumeration of archived filenames — it is the directory's charter, not an index, since the five files it will hold in plan 91-02 each already carry full front matter."

requirements-completed: [DOC-14, DOC-16]

coverage:
  - id: D1
    description: "CLAUDE.md carries a `## Planning Directory Archive Policy` section with a closed classification table (archive/stays live/delete for every top-level .planning/ entry) and a numbered close procedure stating the allow-list-first ordering rule (DOC-14)"
    requirement: DOC-14
    verification:
      - kind: other
        ref: "grep -c '^## Planning Directory Archive Policy$' CLAUDE.md == 1"
        status: pass
      - kind: other
        ref: "awk-scoped grep -c 'stays live' >= 4 (observed 6)"
        status: pass
    human_judgment: false
  - id: D2
    description: "doc-links.test.sh ALLOW_ABSENT gains .planning/quick/ and .planning/research/, proven load-bearing before anything moves (DOC-16 ordering half)"
    requirement: DOC-16
    verification:
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh -> Results: 6 passed, 0 failed"
        status: pass
      - kind: other
        ref: "simulated-absence probe (quick/ and research/ moved aside) -> Results: 6 passed, 0 failed, git status --porcelain silent after restore"
        status: pass
    human_judgment: false

duration: 20min
completed: 2026-09-06
status: complete
---

# Phase 91 Plan 01: Archive Policy & Doc-Link Allow-List Summary

**New `## Planning Directory Archive Policy` section in CLAUDE.md (closed classification table + numbered close procedure) plus two proven-load-bearing `ALLOW_ABSENT` entries and the tracked `.planning/milestones/quick/` archive destination — all landed in one green commit, no directory moved.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-09-06T22:51:00Z (approx, orchestrator-recorded)
- **Completed:** 2026-09-06
- **Tasks:** 2
- **Files modified:** 2 modified, 1 created

## Accomplishments

- Added `## Planning Directory Archive Policy` to CLAUDE.md at line 172 (top-level, between `## Testing & Verification` and `## Claude Code / GSD Setup`): a three-column `Entry | Verdict | Why` table covering `.planning/quick/`, `.planning/research/`, `.planning/ui-reviews/`, `.planning/sketches/`, `.planning/seeds/`, `.planning/todos/completed/`, `.planning/todos/pending/`, `.planning/phases/`, `.planning/milestones/`, and one combined row for the 11 loose top-level files — 6 "stays live" rows.
- Wrote the numbered close procedure (D-15's ordering rule as step 1: extend `ALLOW_ABSENT` or repoint citations before any move/delete), the two gsd-core divergences with their reasons (STATE.md rows repointed not cleared; unversioned `milestones/quick/`), and a cross-reference to the existing "Doc-link gate" bullet and the "GSD parses these planning tables" section.
- Extended `doc-links.test.sh`'s `ALLOW_ABSENT` array from 2 to 4 entries (`.planning/quick/`, `.planning/research/` added), rewrote the justification comment to cover all four with their recreating events (`/gsd-quick`, `/gsd-new-milestone`).
- Created `.planning/milestones/quick/README.md` — the tracked file that makes the new archive directory exist in a clean checkout (F-1: git cannot track an empty directory, and CLAUDE.md now cites this path).
- Proved the two new `ALLOW_ABSENT` entries load-bearing by physically moving `.planning/quick/` and `.planning/research/` aside and re-running the gate: still 6 passed, 0 failed, with a silent `git status --porcelain` after restore.

## Task Commits

Both tasks were staged and landed together in the single commit D-14 mandates (Task 1 makes no commit of its own; Task 2 creates commit 1):

1. **Task 1 + Task 2 (combined, per D-14):** `069bd03` — `docs(91): archive policy, doc-links allow-list, and the quick/ archive destination`

_No plan-metadata-only commit follows this SUMMARY's own commit — see `create_summary` step below._

## Files Created/Modified

- `CLAUDE.md` — new `## Planning Directory Archive Policy` section (line 172), 64 inserted lines
- `scripts/__tests__/doc-links.test.sh` — `ALLOW_ABSENT` array grown from 2 to 4 entries, justification comment rewritten
- `.planning/milestones/quick/README.md` — new file, the archive directory's charter (no filename enumeration)

## Decisions Made

- Grouped all 11 loose top-level `.planning/` files into one "stays live" table row rather than one row each, per CONTEXT.md's explicit discretion, since a row-per-file adds no information beyond "not archived."
- Included `.planning/milestone.lock` in the loose-files bucket (a runtime lock file that did not exist when CONTEXT.md/91-PATTERNS.md were written on 2026-09-06 but is present on disk today) — the closed-enumeration property (D-05) requires covering every entry actually present, not only the set named when planning happened.
- Used the angle-bracket placeholder form (`<vX.Y>-sketches/`, `<vX.Y>-phases/`) for every version-prefixed archive path cited in the new section, per measured finding F-2, rather than the bare `vX.Y-` form already present elsewhere in CLAUDE.md (which happens to pass there only because those existing citations also contain a `*` glob character).

## Deviations from Plan

None — plan executed exactly as written. Both measured findings (F-1, F-2) from the plan's `<planner_findings>` block were followed as directed; no new deviation was needed.

## Verification Results

**1. Plain run (after commit):**
```
Results: 6 passed, 0 failed
  self-count OK: doc-links.test.sh — 6 == README
=== DOC-LINKS PASSED ===
```

**2. Simulated-absence probe** (`.planning/quick/` and `.planning/research/` moved aside, before commit — proves the ALLOW_ABSENT entries are load-bearing rather than decorative):
```
[non-vacuity]
  PASS: extracted 76 concrete paths (floor 40)
[path existence]
  PASS: all 69 checkable cited paths resolve
        (skipped 3 gitignored, 4 allow-listed)
Results: 6 passed, 0 failed
  self-count OK: doc-links.test.sh — 6 == README
=== DOC-LINKS PASSED ===
```
`git status --porcelain .planning/quick .planning/research` printed nothing after restore — no damage to the working tree.

**3. `git ls-files .planning/milestones/quick | wc -l`** → `1` (the README.md, tracked).

**4. `git status --porcelain .planning/seeds .planning/sketches .planning/quick .planning/research .planning/ui-reviews`** → empty — nothing in scope was moved or deleted, as required.

**5. `git show --stat HEAD`** → exactly three paths: `CLAUDE.md`, `scripts/__tests__/doc-links.test.sh`, `.planning/milestones/quick/README.md`.

**Heading line:** `## Planning Directory Archive Policy` lands at **CLAUDE.md line 172** (plan 91-02 does not need this, but the next milestone close will).

**Final `ALLOW_ABSENT` array (4 elements, in order):**
```bash
readonly ALLOW_ABSENT=(
  ".planning/phases/"
  ".planning/REQUIREMENTS.md"
  ".planning/quick/"
  ".planning/research/"
)
```

## Issues Encountered

None.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

Plan 91-02 can now execute the archive (move `.planning/quick/` → `.planning/milestones/quick/`, delete `.planning/research/`, repoint STATE.md's three Quick Tasks links) with the doc-links gate already proven green under exactly that clean-checkout state. No blockers.

---
*Phase: 91-planning-hygiene-archive-policy-execution*
*Completed: 2026-09-06*

## Self-Check: PASSED

- FOUND: CLAUDE.md
- FOUND: scripts/__tests__/doc-links.test.sh
- FOUND: .planning/milestones/quick/README.md
- FOUND: commit 069bd03 in git log
