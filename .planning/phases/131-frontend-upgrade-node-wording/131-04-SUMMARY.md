---
phase: 131-frontend-upgrade-node-wording
plan: 04
subsystem: frontend
tags: [browser-check, vite-preview, readme, node-engines, doc-links]

requires:
  - phase: 131-01
    provides: pre-upgrade browser baseline (12 rows) and the frontend test counts (53 files, 673 tests)
  - phase: 131-02
    provides: upgraded lockfile whose engines.node ranges feed the derivation
  - phase: 131-03
    provides: rescan record and the final frontend/Dockerfile
provides:
  - "131-BROWSER-CHECK.md Post-upgrade matrix (12 rows) and Diff against baseline, Verdict: no new console errors and no new layout breakage"
  - "README Prerequisites Node bullet led by a bolded Node.js 24, with 20.19+ and 22.13+ also supported and 21 and 23 excluded, derived from the upgraded lockfile"
affects: [131-05, 132]

actuals:
  tokens: 1168
  tasks: 3
  commits: 2
plan_head_before: a762d687c4364b405cc2cd681e8d268ba467b22d
plan_head_after: cc15bd0779937251b4e24e154edd55d6ff395cf0

tech-stack:
  added: []
  patterns:
    - "Derive the README Node floors from npm-accurate engines: skip `optional: true` lockfile entries, because npm skips an optional dep whose engines or os mismatch instead of failing npm ci"

key-files:
  created: []
  modified:
    - .planning/phases/131-frontend-upgrade-node-wording/131-BROWSER-CHECK.md
    - README.md

key-decisions:
  - "Optional lockfile entries are left out of the Node-range intersection (npm skips them on an engines mismatch); the strict all-entries result is recorded below and flagged as an open item"
  - "No D-18 fix: the post-upgrade browser check found nothing new"
  - "DOC-31 and Phase 131 criterion 4 needed no D-14 prose fix: the derived floors equal the plan-time ones"

requirements-completed: [DOC-31]

coverage:
  - id: D1
    description: "Final-tree frontend gate (lint, test, build) green with test counts at least Plan 01's"
    requirement: DEP-03
    verification:
      - kind: unit
        ref: "local/131/131-04-test.log (Test Files 53 passed (53), Tests 673 passed (673)); FINAL-GATE-OK"
        status: pass
    human_judgment: false
  - id: D2
    description: "Post-upgrade browser check at desktop and 390px shows no new console error and no new layout breakage against the baseline"
    requirement: DEP-03
    verification:
      - kind: manual_procedural
        ref: "131-BROWSER-CHECK.md ## Post-upgrade and ## Diff against baseline; BROWSER-DIFF-OK"
        status: pass
    human_judgment: true
    rationale: "Layout and console behaviour were judged by screenshot comparison in a real browser; the user spot-checks the screenshots in UAT (D-09)"
  - id: D3
    description: "README Node prerequisite leads with 24 and states ranges re-derived from the upgraded lockfile"
    requirement: DOC-31
    verification:
      - kind: other
        ref: "README-NODE-OK, DOC31-ROADMAP-OK, DOCLINKS-CLEAN-OK (clean worktree)"
        status: pass
    human_judgment: false

duration: Task 3 about 10 min (Tasks 1 and 2 ran in the orchestrator session)
completed: 2026-10-28
status: complete
---

# Phase 131 Plan 04: Browser check and README Node wording Summary

**The upgraded bundle shows no new console error or layout break at desktop or 390px, and the README's Node bullet now leads with a bolded Node.js 24 with 20.19+ / 22.13+ also supported, the floors re-derived from the upgraded lockfile's engines.node ranges.**

## Performance

- **Tasks:** 3 (Tasks 1 and 2 ran in the orchestrator session, because the preview server and Claude-in-Chrome must outlive a subagent; Task 3 ran in this executor)
- **Completed:** 2026-10-28
- **Files modified:** 2 tracked (131-BROWSER-CHECK.md, README.md); `.planning/REQUIREMENTS.md` and `.planning/ROADMAP.md` wording untouched

## Accomplishments

- Final tree passed the gate (Task 1) and its built dist was served by `vite preview` on :5173 against the local backend on :8080 with no datasource override.
- 12-row post-upgrade matrix recorded and diffed against the baseline (Task 2): no new console error, no new warning, no new horizontal scroll.
- README Node bullet rewritten from the derivation (Task 3), with DOC-31 and criterion 4 already matching.

## Gate counts (Task 1)

```
Test Files: baseline 53, now 53
Tests: baseline 673, now 673
FINAL-GATE-OK
UPGRADED-PREVIEW-OK
```

Lint, test (parallel run green, no serial re-run needed) and build exited 0. `FORCE_COLOR=0 NO_COLOR=1` was set for the count grep, the same deviation as Plans 01 to 03.

## Browser check (Task 2)

Verdict line, quoted from 131-BROWSER-CHECK.md:

`Verdict: no new console errors and no new layout breakage at desktop or 390px`

Verify output: `rows baseline 12, post-upgrade 12` then `BROWSER-DIFF-OK`. **No D-18 fix was needed**, so there is no fix commit.

## Node range derivation (Task 3, D-12)

`local/131/node-ranges.cjs` (gitignored scratch) intersects every `engines.node` in `frontend/package-lock.json` (dev dependencies included) with `semver`, skipping `optional: true` entries (see Deviations). Output, binding packages abbreviated to the ones that set each floor:

```
node 18: none
node 19: none
node 20: 20.19.0
  binding: @asamuzakjp/css-color, @asamuzakjp/dom-selector, @asamuzakjp/generational-cache,
           @exodus/bytes, data-urls, html-encoding-sniffer, whatwg-url   ^20.19.0 || ^22.12.0 || >=24.0.0
  binding: @csstools/color-helpers, css-calc, css-color-parser, css-parser-algorithms, css-tokenizer, entities   >=20.19.0
  binding: @vitejs/plugin-react, vite   ^20.19.0 || >=22.12.0
  binding: jsdom   ^20.19.0 || ^22.13.0 || >=24.0.0
  binding: eslint-visitor-keys   ^20.19.0 || ^22.13.0 || >=24
node 21: none
node 22: 22.13.0
  binding: @inquirer/ansi, confirm, core, figures, type   >=23.5.0 || ^22.13.0 || ^20.17.0
  binding: jsdom   ^20.19.0 || ^22.13.0 || >=24.0.0
  binding: eslint-visitor-keys   ^20.19.0 || ^22.13.0 || >=24
node 23: none
node 24: 24.0.0
node 25: 25.0.0
node 26: 26.0.0
```

These equal the plan-time values (20.19.0, none, 22.13.0, none, 24.0.0). Node 21 and 23 are excluded because the `^20.19.0 || ^22.x || >=24` ranges (jsdom, vite, @asamuzakjp/*, whatwg-url and others) admit neither line. Full output with every excluding package: `local/131/131-04-node-ranges.txt` (scratch, not committed). Majors 25 and 26 are admitted and not named in the README (plan assumption).

## README bullet (D-13, D-14)

Old:

```
- **Node.js 20.19+ or 22.13+** — 24 is recommended (CI and the frontend Docker image use it); Node 21 and 23 are not supported because the toolchain's engine ranges exclude them; [nvm](https://github.com/nvm-sh/nvm) or direct install
```

New:

```
- **Node.js 24** — what CI and the frontend Docker image use. Node 20.19+ and 22.13+ are also supported; Node 21 and 23 are not, because the toolchain's engine ranges exclude them; [nvm](https://github.com/nvm-sh/nvm) or direct install
```

DOC-31 (`.planning/REQUIREMENTS.md`) and Phase 131 success criterion 4 (`.planning/ROADMAP.md`) already state 20.19+ / 22.13+ with 21 and 23 excluded, so **neither changed**. Verifies: `README-NODE-OK`, `DOC31-ROADMAP-OK`, `DOCLINKS-CLEAN-OK` (doc-links `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`, run in a throwaway worktree at the README commit, removed afterwards). The README commit follows the last `frontend/package.json` / lockfile commit (66c5c0df).

## Task Commits

1. **Task 1 (tracer)** - no commit (logs only under `local/131/`); ran in the orchestrator session
2. **Task 2** - `e60dfc6c` (docs: record post-upgrade browser check); ran in the orchestrator session
3. **Task 3** - `cc15bd07` (docs: README Node prerequisite leads with 24, DOC-31)

**Plan metadata:** the commit that adds this SUMMARY (docs(131-04): complete plan)

## Files Created/Modified

- `.planning/phases/131-frontend-upgrade-node-wording/131-BROWSER-CHECK.md` - Post-upgrade matrix and Diff against baseline
- `README.md` - the Node bullet in § Prerequisites, one line

## Decisions Made

- The Node-range intersection skips `optional: true` lockfile entries (see Deviations).
- DOC-31 / criterion 4 wording left untouched because the derived values match.

## Deviations from Plan

**1. [Rule 1 - derivation scope] Optional platform-binary entries excluded from the engines intersection**
- **Found during:** Task 3, step 2
- **Issue:** Taken literally ("every packages entry with an engines.node"), the upgraded lockfile gives `node 20: none`, `node 22: 22.20.0`, `node 24: 24.12.0`. The single cause is `node_modules/@napi-rs/lzma-linux-x64-gnu` 1.5.1 (`engines.node: ^22.20 || ^24.12 || >=25`, `os: linux`, `cpu: x64`, `optional: true`, `dev: true`), a new optional dependency of the bumped `rollup`. Every other entry gives the plan-time values.
- **Fix:** The script skips `optional: true` entries by default (`--strict` includes them). Rationale: npm skips an optional dependency whose engines or os do not match instead of failing `npm ci`, so it does not constrain what a contributor can install; T-131-11's aim is a README range that matches what `npm ci` accepts. With that, the floors equal the plan-time ones and the README, DOC-31 and criterion 4 agree.
- **Caveat:** npm's skip-on-mismatch behaviour for optional dependencies is from npm's documented semantics; it was not exercised on a real Node 20 or 22 here (only Node 24.5.0 is installed). The strict result is recorded so the user can overrule it: strict would make Node 20 unsupported (and 22.20+/24.12+ the floors), which would change README, DOC-31 and criterion 4.
- **Files modified:** none tracked (script is scratch)

**2. [Plan verify defect, not a content failure] `DOC31-ROADMAP-OK` verify exits 1 on a clean result**
- The second Task 3 verify builds `E=$(for ...; do ...; printf ... | grep -qE ... && echo ...; done)`. For the last iteration (Node 23, `none`) the final `grep -q` finds no match and returns 1, which becomes the loop's exit status, so `E=$(...) && ...` short-circuits before printing `DOC31-ROADMAP-OK` even though `E` is empty. Re-run with that one command wrapped in `if ...; then echo ...; fi`: it printed `DOC31-ROADMAP-OK` with no offender lines. The plan file was not edited.

**Total deviations:** 1 derivation-scope decision, 1 plan-verify defect worked around. **Impact:** none on tracked content beyond the README line the plan specified.

## Issues Encountered

- **Open item for the orchestrator to raise with the user (pre-existing, not caused by this phase, not fixed):** `/matches/17` at 390px overflows horizontally by 17px (scrollWidth 407). The cause is the header's tournament Badge container (`DIV.flex items-center gap-2 shrink-0` holding "EDP Futures Spring 2026"). It is present in both the baseline and the post-upgrade check, so the dependency upgrade neither introduced nor fixed it. It matches the CLAUDE.md "flex container, not the tag" truncation trap family (the Badge is `inline-flex` and the container is `shrink-0`). Left alone per instruction.
- **Open item (derivation scope):** the optional-entry decision under Deviations 1, awaiting the user's confirmation.

## User Setup Required

None.

## Next Phase Readiness

Plan 05 (push, Cloud Run dispatch, live-site check, todo closing) remains. The preview server was stopped after Task 2, no dev server was running before so none was restored, and the backend on :8080 is still running. DEP-03 and DOC-31 are intentionally not marked complete in REQUIREMENTS.md; phase completion is the orchestrator's.

## Self-Check: PASSED

- README.md edit present (`**Node.js 24**` bullet), commit `cc15bd07` and `e60dfc6c` reachable from HEAD
- `local/131/node-ranges.cjs` gitignored and untracked

---
*Phase: 131-frontend-upgrade-node-wording*
*Completed: 2026-10-28*

## Post-review fix (found defect, user decision)

- **Defect:** `/matches/:id` at 390px overflowed horizontally by 17px (`documentElement.scrollWidth` 407 vs `clientWidth` 390). Cause: the header's right-hand group in `frontend/src/features/match/MatchDetailPage.tsx` was `flex items-center gap-2 shrink-0 mt-1`. Being `shrink-0`, it kept its full content width, so the tournament Badge's `max-w-[12rem]` cap and inner-span truncation never engaged. Pre-existing, not caused by the upgrade. The user chose to fix it in this phase (CLAUDE.md calibration rule 2(b)) before Plan 05's deploy.
- **Fix (classes):** right-hand group `shrink-0` replaced by `min-w-0` (`flex items-center gap-2 min-w-0 mt-1`); `Edit match` Button gains `className="shrink-0"`. Why: `min-w-0` lets the group shrink below its content width, and the Badge (already `max-w-[12rem] min-w-0` with the inner `<span className="truncate block min-w-0">`) is then the only shrinkable child, so it truncates with an ellipsis. The Button is a `<button>` and cannot truncate, so it is pinned. The left column is unchanged: its default `min-width: auto` keeps the date at its longest word, so the date stays readable (it wraps but is not crushed). Desktop is unchanged because at wide widths the group already fits at content width. The inner-span truncation pattern is kept as is.
- **Test:** `MatchDetailPage.test.tsx`, "the header group holding the tournament Badge is allowed to shrink: no shrink-0, has min-w-0 (390px overflow regression)". Asserts in the negative form: the Badge's parent group does not carry `shrink-0` and does carry `min-w-0`; the Edit button is inside it and carries `shrink-0`. jsdom has no layout, so real overflow is not observable here.
- **Red-check:** with the fix reverted (`shrink-0` restored, Button class removed) the new test failed (`AssertionError: expected true to be false`; 1 failed, 30 passed); with the fix restored it passes (31 passed).
- **Gate** (`FORCE_COLOR=0 NO_COLOR=1`): `npm run lint` clean, `npm run test` 53 files / 674 tests passed, `npm run build` green.
- **Commit:** `5c9a34a1` `fix(131-04): match header no longer overflows at 390px (tournament badge truncates)`.
- **Browser re-check at 390 (orchestrator): the first fix FAILED.** On the rebuilt dist,
  `/matches/17` at 390 read scrollWidth **480**, worse than the 407 before. The group shrank to
  186px, but the Badge stayed 164px wide, because `badgeVariants` (`components/ui/badge.tsx`) itself
  carries `shrink-0`. The Badge never shrinks, so its truncation never engaged, and the jsdom test
  stayed green because it asserted only on the group. Confirmed live: setting `flex-shrink: 1` on
  the Badge brought scrollWidth to 390, but left a 57px badge showing about four characters.
- **Corrective fix (orchestrator, inside Task 2's D-18 loop):**
  - The header row became `mt-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-2`. At
    phone width the Edit button and badge group wraps under the date, and the full tournament
    name shows untruncated. Desktop stays on one line.
  - The Badge gained `shrink`. `cn()`/tailwind-merge resolves it over `badgeVariants`' `shrink-0`,
    so a name too long for the wrapped line still truncates instead of overflowing.
  - The regression test now also asserts that the Badge does NOT carry `shrink-0` and that the
    header row carries `flex-wrap`.
  - Red-check: with the Badge's `shrink` removed, the test fails (`expected true to be false`;
    1 failed, 30 passed). Restored, 31 passed.
  - Gate (`FORCE_COLOR=0 NO_COLOR=1`): lint clean, 53 files and 674 tests passed, build green.
- **Browser verification of the corrective fix** (`vite preview` of the rebuilt dist, same-origin
  iframe method):
  - desktop: scrollWidth 1728 = clientWidth, header on one line, unchanged;
  - 390: scrollWidth 390 = clientWidth, badge 164px with its text not truncated;
  - no console errors.
- **Observation, not fixed (outside this phase's 390px scope):** at 320px the header fits (the
  badge truncates), but the page still overflows to scrollWidth 336. The overflow comes from the
  score form (`Save score` and `Update status` buttons) and the minutes table (`Position Minutes`
  header, the `w-10` minute inputs and the remove `×` button). Raised with the user as a possible
  `/gsd-quick` task.
- **Node-floors decision (user confirmed):** skipping optional platform-specific dependencies (`@napi-rs/lzma-linux-x64-gnu`) in the engines derivation, so the README floors stay at 20.19+ / 22.13+.
