---
phase: 106-match-timeline-substitution-accessibility-refactor
verified: 2026-09-25T03:48:54Z
status: passed
score: 15/16 must-haves verified
covered_files:
  - .planning/milestones/v5.4-phases/106-match-timeline-substitution-accessibility-refactor/106-01-PLAN.md
  - .planning/milestones/v5.4-phases/106-match-timeline-substitution-accessibility-refactor/106-01-SUMMARY.md
  - .planning/milestones/v5.4-phases/106-match-timeline-substitution-accessibility-refactor/106-02-PLAN.md
  - .planning/milestones/v5.4-phases/106-match-timeline-substitution-accessibility-refactor/106-02-SUMMARY.md
  - .planning/milestones/v5.4-phases/106-match-timeline-substitution-accessibility-refactor/106-CONTEXT.md
  - .planning/milestones/v5.4-phases/106-match-timeline-substitution-accessibility-refactor/106-REVIEW.md
  - frontend/src/features/match/MatchEventTimeline.test.tsx
  - frontend/src/features/match/MatchEventTimeline.tsx

covered_digest: "v4:sha256:d22f53e37eda02e279c488c53e3be4e51cb19edf99ddb7a4b0b73336f0c64643"
covered_files_note: "Re-fingerprinted 2026-09-26 at the v5.4 close with `gsd_run query verification.fingerprint` after commit e1c4a147 (todo 2026-09-25-match-event-timeline-comment-fixes: REVIEW IN-01/IN-02). Re-verified, not just re-stamped: the diff is comments plus a two-line move of the TimelineMessageState alias, no runtime change; frontend lint, build and full vitest 528/528 green. See the Post-close re-verification section. On 2026-11-20, quick task 261120-om4 repointed covered_files from `.planning/phases/` to the archive path after the milestone archive move, which does not rewrite them. The byte-identity proof against the digest commit (3adcf76c) passed, and the only content differences were DOC-33 SHA repoints (Phase 134 D-16 carve-out (b)). The digest was recomputed with verification.fingerprint and never hand-written."
behavior_unverified: 0
overrides_applied: 0
human_verification:

  - test: "Resolve the three judgment-tier prohibitions of 106-02-PLAN (no other match touched; no screenshot or minor's name committed; no width recorded without a measured innerWidth)"
    expected: "Accept each one. The verifier's verdict (not authoritative) is SATISFIED for all three, with the deterministic evidence listed under Prohibitions below"
    why_human: "Judgment-tier prohibitions need explicit human resolution in interactive mode (ADR-550 D4). The browser session cannot be re-observed: match 36 is deleted"
  - test: "Read MatchEventTimeline.tsx lines 326 and 365-376 and confirm the MATCH-15 null edge: an undefined `events` after the guards goes through `events ?? []` and renders 'No events recorded yet.'"
    expected: "allEvents = events ?? [] leads to allEvents.length === 0, then messageState 'empty', then TimelineMessage. This is the same observable result as the old `!events || events.length === 0` early return"
    why_human: "Backstop truth (verification: backstop). No test can reach it, because a TanStack Query v5 success state always carries data. Reading the code is not the explicit evidence a backstop truth needs, so it is recorded as insufficient_spec"
  - test: "Optional: on /matches/:id of a match that has substitutions, turn on VoiceOver (Cmd+F5) and uncheck 'Show substitutions'"
    expected: "VoiceOver says 'N substitutions hidden' (or '1 substitution hidden') once, and says nothing about the region when you re-check the box"
    why_human: "The tests and the real-browser check prove the DOM contract (polite role=status region, present-but-empty, text set on toggle). No assistive technology was run, so the spoken announcement itself was never observed"
---

# Phase 106: Match Timeline Substitution Accessibility & Refactor Verification Report

**Phase Goal:** The "Show substitutions" toggle communicates its effect to screen-reader users, the
hidden-only timeline state is confirmed in a real browser, and the timeline's message logic is
structurally unified with no behavior change.
**Verified:** 2026-09-25T03:48:54Z
**Status:** human_needed
**Re-verification:** No. This is the initial verification.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC-1 / MATCH-15: the empty and hidden-only messages come from one sub-component on one render path, and the existing tests stay green with no edits to their assertions | ✓ VERIFIED | `git diff 991f9128 HEAD` removes both early returns (`!events \|\| events.length === 0` and the D-08 `!showSubstitutions && visibleEvents.length === 0` branch). They are replaced by `messageState` feeding `<TimelineMessage>` inside one wrapper `<div>` (MatchEventTimeline.tsx:365-399). The test file diff has **0 removed lines**. `MatchEventsSection.tsx` and its test are unchanged. 49/49 pass in the two files |
| 2 | SC-2 / MATCH-13: when unchecked, a visually hidden `aria-live="polite"` region announces "N substitutions hidden". It is silent while substitutions are shown | ✓ VERIFIED | `<span role="status" aria-live="polite" className="sr-only">{hiddenAnnouncement}</span>` at :358. `hiddenAnnouncement` is `''` while shown (:340-342). This is a behavior-dependent truth, and the named test "keeps the checkbox row and its live region as the same nodes across the toggle…" exercises the transition in both directions ('' → '2 substitutions hidden' → ''). It was re-run and passes |
| 3 | SC-3 / MATCH-14: on a throwaway substitutions-only match, the toggle-off state was confirmed in a real browser at 1280px and 390px, and the throwaway was then removed | ✓ VERIFIED | 106-02-SUMMARY records measured innerWidth 1280/390, matchMedia false/true, exact-text matches, 0px left delta, no clipping and no overflow. I independently viewed `local/106-evidence/{1280,390}-toggle-off.jpg`: both show "Show substitutions (2)" with "Only substitutions recorded — they're hidden." directly below and left-aligned, desktop nav at 1280 and the hamburger at 390. Cleanup re-checked: psql `count(*) where opponent='ZZ throwaway 106'` = **0**, `matches where id=36` = **0**, `match_events where match_id=36 or id in (643,644)` = **0**, and `git status --porcelain -- frontend backend` is empty |
| 4 | SC-4: `npm run lint && npm run test && npm run build` is green | ✓ VERIFIED | Re-run by the verifier: lint exit 0; full vitest **44 files / 528 tests passed**; `tsc -b && vite build` built in 1.93s. The only output was the chunk-size advisory, which predates this phase |
| 5 | TimelineMessage is local and non-exported, with the copy and classes byte-identical to before (D-02) | ✓ VERIFIED | `function TimelineMessage` (:271) has no export. Its single `<p className="text-sm text-muted-foreground">` holds the same two strings. `od -c` of the old and new lines shows the same U+2014 em dash bytes and an ASCII apostrophe |
| 6 | The isError and isPending guards are byte-identical, and loading still comes before empty (D-01) | ✓ VERIFIED | The diff shows no hunk touching :309-322. `allEvents` is derived after the `isPending` return |
| 7 | The checkbox row and live region stay the SAME DOM nodes across the toggle, in both directions (D-03) | ✓ VERIFIED | The same named test (truth 2) asserts `.closest('div')` `.toBe(row)` and `getByRole('status')` `.toBe(region)` after each toggle, through the real `MatchEventsSection` state. The SUMMARY records a red-check against a `key` mutation. Caveat (REVIEW IN-01): the old code also reconciled to the same node, so this test guards against regression. It would not have failed on the pre-refactor code |
| 8 | The region sits outside the Label, and the accessible name stays 'Show substitutions' / 'Show substitutions (N)' (D-07) | ✓ VERIFIED | The span is a sibling after `</Label>` (:355-358). The tests query `name: 'Show substitutions (2)'` and `'Show substitutions (3)'` exactly |
| 9 | The same count-only text appears in every hidden state, with no 'no other events' variant (D-06) | ✓ VERIFIED | One template (:342). The mixed-match test and the subs-only test both assert '2 substitutions hidden' |
| 10 | No effect, ref or timer code is added (D-08) | ✓ VERIFIED | `useEffect` count is 2 (the import plus the existing error effect). grep finds no `useRef`, `setTimeout`, `setInterval` or `requestAnimationFrame` |
| 11 | Zero substitutions or zero events means no checkbox row and no live region | ✓ VERIFIED | `checkboxRow = substitutionCount > 0 && …`. The test "renders no live region for a match with no substitutions or no events" passes |
| 12 | Refetch edge: a substitution added while hidden gives '3 substitutions hidden' together with '(3)' | ✓ VERIFIED | The test "announces the pluralized count on a mixed match and follows a refetch while hidden" passes |
| 13 | Empty/singular edges: an empty array gives the empty message and no row; 1 hidden gives the hidden-only message, '(1)' and '1 substitution hidden' | ✓ VERIFIED | The singular test and the no-region test pass. The pre-existing D-05 empty-array test also passes, unedited |
| 14 | MATCH-15 null edge: undefined events after the guards fall back through `events ?? []` to the empty message (`verification: backstop`) | ⚠️ insufficient_spec | Reading the code agrees (:326 → :366 → 'empty'), but a backstop truth cannot be marked VERIFIED on code reading alone. It is routed to human verification item 2 |
| 15 | Encoding edge: both strings are compared as exact code points | ✓ VERIFIED | The tests use exact `findByText("Only substitutions recorded — they're hidden.")`. The byte check is in truth 5. Plan 02 recorded exact equality in the browser |
| 16 | Scope: only MatchEventTimeline.tsx and its test changed; Plan 02 changed no tracked frontend/backend file and added no image | ✓ VERIFIED | `git diff --stat 991f9128 HEAD -- frontend backend` lists exactly those two files. The porcelain status is empty. `git ls-files` has no phase-106 image |

**Score:** 15/16 truths verified (0 present-but-behavior-unverified; 1 backstop truth insufficient_spec, sent to a human)

### Prohibitions

| Prohibition | Tier | Disposition | Evidence |
|---|---|---|---|
| 106-01: MUST NOT let the announced count disagree with the visible label | test | ✓ VERIFIED (enforcement is wired) | Both read the single `substitutionCount`. The refetch test asserts '(2)' with '2 substitutions hidden', then '(3)' with '3 substitutions hidden'. The SUMMARY red-checked it with mutations |
| 106-02: MUST NOT modify or delete any match other than the throwaway | judgment | Flagged for human review. Verifier verdict (not authoritative): SATISFIED | `max(match_events.id)` = 642, below the throwaway's 643/644, so no `bulkReplaceEvents` has run on any match since the seed. The matches count is 8, the same as the recorded baseline |
| 106-02: MUST NOT commit a screenshot or write a minor's name into a tracked file | judgment | Flagged for human review. Verifier verdict (not authoritative): SATISFIED | The screenshots are only under the gitignored `local/106-evidence/` (`git check-ignore` confirms). A grep of the phase dir for the roster surnames visible in the screenshots finds nothing. No image is tracked |
| 106-02: MUST NOT record a width unless innerWidth was measured at exactly that width | judgment | Flagged for human review. Verifier verdict (not authoritative): SATISFIED | The SUMMARY records innerWidth 1280/390 and the matchMedia values. The screenshots corroborate them: desktop nav at 1280, hamburger at 390 |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `frontend/src/features/match/MatchEventTimeline.tsx` | Unified render path, TimelineMessage, live region | ✓ VERIFIED | Substantive (+101/-37). Mounted by MatchEventsSection.tsx:95 on /matches/:id |
| `frontend/src/features/match/MatchEventTimeline.test.tsx` | 4 additive tests driving the real toggle | ✓ VERIFIED | +147 lines, 0 removed. Uses `renderSectionWithEvents` for the toggle tests |
| `106-02-SUMMARY.md` | Per-width and cleanup evidence | ✓ VERIFIED | Contains 'ZZ throwaway 106', the rect/innerWidth tables, and the cleanup steps |

### Key Link Verification

| From | To | Via | Status |
|---|---|---|---|
| `substitutionCount` | visible '(N)' label and live-region text | the same const read at :354 and :342 | ✓ WIRED |
| `showSubstitutions` state (MatchEventsSection) | `hiddenAnnouncement` / `messageState` | props passed at MatchEventsSection.tsx:95-98 | ✓ WIRED |
| `messageState` | `<TimelineMessage>` | ternary at :375 | ✓ WIRED |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| MatchEventTimeline live region | `hiddenAnnouncement` | `useQuery → matchesApi.getEvents(matchId)` → `allEvents.filter(isSubstitution).length` | Yes. The real browser showed '2 substitutions hidden' from the seeded DB rows | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Timeline and section tests | `npx vitest run src/features/match/MatchEventTimeline.test.tsx src/features/match/MatchEventsSection.test.tsx` | 2 files, 49 passed | ✓ PASS |
| Full frontend gate | `npm run lint; npm run test; npm run build` | lint 0; 44/528 passed; built | ✓ PASS |
| Throwaway removed | `psql … count(*) where opponent='ZZ throwaway 106'` | 0 | ✓ PASS |
| No source drift | `git status --porcelain -- frontend backend` | empty | ✓ PASS |

### Probe Execution

Not applicable. No probes are declared, and this is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| MATCH-13 | 106-01 | Polite visually hidden region announces "N substitutions hidden", silent while shown | ✓ SATISFIED | Truths 2, 7-9, 11-13 |
| MATCH-14 | 106-02 | Real-browser check at 1280/390 of the subs-only, toggle-off state; throwaway removed | ✓ SATISFIED | Truth 3 (SUMMARY, screenshots I viewed, psql 0) |
| MATCH-15 | 106-01 | One state-to-message sub-component, no visible change, existing tests unedited | ✓ SATISFIED | Truths 1, 5, 6, 15 (null edge sent to a human, truth 14) |

No requirements are orphaned: REQUIREMENTS.md maps exactly MATCH-13/14/15 to Phase 106, and every one is claimed by a plan.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| MatchEventTimeline.tsx | 344-345 | The comment implies the old code remounted the row (REVIEW IN-01) | ℹ️ Info | Misleading comment only |
| MatchEventTimeline.tsx | 263-269 | JSDoc is attached to the type alias, not `TimelineMessage` (REVIEW IN-02) | ℹ️ Info | Editor hover only |
| MatchEventTimeline.tsx | 373-376 | The empty state is now wrapped in an extra `<div>` (it used to be a bare `<p>`) | ℹ️ Info | A block wrapper with no classes. The parent is a Fragment in normal flow, so nothing visible changes |

There are no TBD, FIXME, XXX, TODO or HACK markers in either modified file, and no stubs.

### Human Verification Required

1. **Resolve the three Plan 02 judgment-tier prohibitions.** See the Prohibitions table. The verifier found deterministic corroboration for all three (event max id 642, no tracked images or names, and screenshots matching the measured widths). They still need a human to accept them.
2. **Confirm the MATCH-15 null edge by reading the code.** At MatchEventTimeline.tsx:326, `events ?? []`, and at :366, `allEvents.length === 0 ? 'empty'`, together produce "No events recorded yet.". No test can reach this path.
3. **Optional VoiceOver spot-check.** Uncheck "Show substitutions" on a match that has substitutions and listen for "N substitutions hidden". The DOM contract is proven, but the spoken announcement itself was never observed.

### Gaps Summary

There are no gaps. All four roadmap success criteria and all three requirement IDs are achieved in the codebase:

- The two early returns are gone, and one `TimelineMessage` sub-component now produces both messages.
- The polite `sr-only` status region is wired to the same `substitutionCount` as the visible label, and a test drives the real toggle to exercise it.
- The real-browser check is recorded, and its cleanup is confirmed against the database.
- The full frontend gate is green on the verifier's own re-run.

The status is `human_needed` for two reasons only. The interactive-mode rules require a human to accept the judgment-tier prohibitions, and the backstop null-edge truth cannot be passed on code reading alone.

Housekeeping note, not a gap: three pending todos carry `resolves_phase: 106` (`2026-09-24-hidden-only-substitutions-branch-browser-check.md`, `-match-event-timeline-return-paths.md`, `-show-substitutions-aria-live-count.md`). Under CLAUDE.md, a phase that goes through human verification does not close its own todos, so they must be closed by hand after UAT.

---

_Verified: 2026-09-25T03:48:54Z_
_Verifier: Claude (gsd-verifier)_

## Post-close re-verification (2026-09-26, v5.4 close)

Commit `e1c4a147` changed `MatchEventTimeline.tsx`, a covered file, so the digest went stale. Re-verified:

- Every changed line outside comments is the `type TimelineMessageState = 'empty' | 'hidden-only';` line moving two lines up to sit above the doc block (IN-02). Nothing else changes, and no runtime code is touched.
- The IN-01 comment now says the pre-106 code did not remount the checkbox row, which matches REVIEW IN-01 and truth 7's caveat above.
- `npm run lint` is clean, `npm run build` is clean, and `vitest run --no-file-parallelism` passes 528/528 across 44 files.
- The truths, requirements verdicts and status above are unchanged.

