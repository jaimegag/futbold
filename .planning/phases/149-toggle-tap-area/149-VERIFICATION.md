---
phase: 149-toggle-tap-area
verified: 2026-12-16T19:07:27Z
status: human_needed
score: 14/14 must-haves verified
covered_files:
  - .planning/phases/149-toggle-tap-area/149-01-PLAN.md
  - .planning/phases/149-toggle-tap-area/149-01-SUMMARY.md
  - .planning/phases/149-toggle-tap-area/149-BROWSER-CHECK.md
  - .planning/phases/149-toggle-tap-area/149-CONTEXT.md
  - .planning/phases/149-toggle-tap-area/149-REVIEW-DISPOSITION.md
  - .planning/phases/149-toggle-tap-area/149-REVIEW.md
  - frontend/src/features/stats/StatsPage.tsx
  - frontend/src/features/stats/TopPerformersTable.test.tsx
  - frontend/src/features/stats/TopPerformersTable.tsx
  - frontend/src/features/tournament/TournamentDetailPage.test.tsx
  - frontend/src/features/tournament/TournamentDetailPage.tsx
covered_digest: "v4:sha256:e8671515590925c0d84cf7f032a087a0905a6901e368e0186bcefbab63e59538"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Prohibition P1 (judgment tier, flagged): confirm the 24px was not reached by changing the accessible name. Look at the toggle button in frontend/src/features/stats/TopPerformersTable.tsx (around line 182)."
    expected: "No aria-label or aria-labelledby on the button; visible text still '+N more' / 'Show less'; the hidden span with id={toggleContextId} is still a sibling outside the button. LLM-judge verdict (non-authoritative): HOLDS. grep finds aria-label only in a comment, and the name and description assertions in both test files pass unedited."
    why_human: "unverified-prohibition, human review recommended: judgment-tier prohibition, autonomous verification cannot be authoritative (ADR-550 D4)"
  - test: "Prohibition P2 (judgment tier, flagged): confirm no blank row space or neighbouring row became tappable and the toggle was not restyled."
    expected: "Class list is exactly 'col-start-3 justify-self-start py-1 -my-1 text-xs text-muted-foreground hover:text-foreground' (no px-*, w-*, bg-*, border-*, focus utility). LLM-judge verdict (non-authoritative): HOLDS. 149-BROWSER-CHECK.md records dW 0, dCardH 0, dTextY 0 and a hit test 1px inside both edges; the 4px overhangs land in gap-y-1 (4px) above and gap-2 / p-4 below, so the box touches but does not overlap the name row. IN-01 (focus ring grazes the avatar by about 1px on keyboard focus) was looked at and accepted under D-04."
    why_human: "unverified-prohibition, human review recommended: judgment-tier prohibition"
  - test: "Prohibition P3 (judgment tier, flagged): confirm no real player's name is in a test fixture, test title, comment, record, SUMMARY, commit message or saved screenshot, and that the browser check ran only against futbold_demo."
    expected: "New test fixtures use Ada/Ben/Cleo/Dev/Esme; 149-BROWSER-CHECK.md names ids and counts only and records DEMO-STACK-OK before any page opened; no image files in the phase diff. LLM-judge verdict (non-authoritative): HOLDS."
    why_human: "unverified-prohibition, human review recommended: judgment-tier prohibition; only the operator knows the real roster names"
  - test: "Prohibition P4 (judgment tier, flagged): confirm the tie tweak never reached a committed file."
    expected: "`git diff --quiet c822abae HEAD -- scripts/seed-demo.sql scripts/seed-demo.sh` exits 0 (verifier ran it: exit 0). futbold_demo no longer exists (verifier: `psql -l` lists only futbold). LLM-judge verdict (non-authoritative): HOLDS."
    why_human: "unverified-prohibition, human review recommended: judgment-tier prohibition"
  - test: "WHERE: http://localhost:5173/stats and http://localhost:5173/tournaments/2, Chrome DevTools device mode at 390px (or a real phone), Top Scorers card, '+N more' link under a rank with 4+ tied players (needs synthetic data with a 4-way tie, never real names on screen). Tap just above the top of the '+N more' text, then just below its bottom."
    expected: "Each tap expands the rank (text becomes 'Show less'); nothing else on the card moves compared with before the change."
    why_human: "The goal sentence is about a manager hitting it on a phone. The committed browser record was taken by an agent with elementFromPoint, not by a human touch; touch behaviour on a device is not observable from the repo."
---

# Phase 149: Toggle Tap Area Verification Report

**Phase Goal:** A manager on a phone can hit the "+N more" / "Show less" toggle without aiming at its single line of text, and a voice-control user still triggers it by saying what it shows.
**Verified:** 2026-12-16T19:07:27Z
**Status:** human_needed
**Re-verification:** No, initial verification

All 14 truths are verified from code, the frontend gate re-run here, and the committed real-browser record. The status is `human_needed` only because the plan declares four judgment-tier prohibitions, which an autonomous verifier may judge but not close (each judged HOLDS below), plus one optional real-touch check of the goal sentence.

## Goal Achievement

### Observable Truths

Roadmap SC1–SC3 are restated, in more detail, as plan truths 1–3; the roadmap wording is the contract and the plan wording adds the measurement method.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: on /stats at 390 and 360, both toggles are 24px or taller, collapsed and expanded, and hit-testable 1px inside the top and bottom edges | ✓ VERIFIED | 149-BROWSER-CHECK.md rows 1–4: h `24 / 24` (HEAD class list `16 / 16`), Hit `yes`; method line 26 names the points (horizontal centre, 1px inside each edge), which matches the plan's harness definition (PLAN line 261). Width proven by measured `contentWindow.innerWidth`. |
| 2 | SC2: same on /tournaments/2, and each toggle still expands and collapses | ✓ VERIFIED | Browser rows 5–8: h 24, Hit yes, Names 3 → 5. Collapse is pinned by `TournamentDetailPage.test.tsx:704` (STAT-29 / G-143-2 ... still expand and collapse), unedited and green in the gate run here. |
| 3 | SC3 / D-05: accessible name exactly the visible text, context in the hidden aria-describedby span outside the button, no aria-label/labelledby | ✓ VERIFIED | `TopPerformersTable.tsx:182-193`: button has `aria-describedby={toggleContextId}`, no aria-label; `<span id={toggleContextId} hidden>` is a sibling. The new test queries `getByRole('button', { name: '+2 more', description: 'top scorers tied at 5 goals' })` and `name: 'Show less'`; the existing name/description tests (`TopPerformersTable.test.tsx:584`, `TournamentDetailPage.test.tsx:704`) are unedited and pass. Voice Control matches the accessible name (Phase 143 decision), which is unchanged. |
| 4 | D-01: layout pixel-identical (card height and text offset within 0.5px of the HEAD class list) | ✓ VERIFIED | Browser record: dCardH 0, dTextY 0, dW 0 in all eight rows, measured by swapping each toggle's class list in place to the HEAD list. Consistent with the CSS: py-1 adds 8px to the border box, -my-1 removes 8px from the margin box. |
| 5 | D-02, D-04: class list exactly `col-start-3 justify-self-start py-1 -my-1 text-xs text-muted-foreground hover:text-foreground` | ✓ VERIFIED | `TopPerformersTable.tsx:187` is that literal; diff vs base `c822abae` changes only this attribute plus a 6-line comment. |
| 6 | D-03: target is the 24px floor, not 44px | ✓ VERIFIED | Measured h is 24, not 44; class adds only py-1. |
| 7 | D-06: no UI-SPEC written | ✓ VERIFIED | No `*UI-SPEC*` file in the phase directory. |
| 8 | D-07: one it.each regression test over 'stats' and 'section', pinning the class list collapsed and expanded plus name and description; red before the fix | ✓ VERIFIED | `TopPerformersTable.test.tsx:652-684` (34 insertions, 0 deletions). Red check: the test asserts exact equality with a string containing `py-1 -my-1`, and base `c822abae` line 181 reads `col-start-3 justify-self-start text-xs text-muted-foreground hover:text-foreground`, so the RED commit `07051c94` could not pass against it (SUMMARY records 2 failed / 65 passed). |
| 9 | D-07 record: eight rows, Verdict PASS, layout facts only; futbold_demo dropped, local/149 removed, :8080 restored | ✓ VERIFIED | Record has 8 rows and `Verdict: PASS`. Checked live: `psql -l` lists `futbold` and no `futbold_demo`; `local/149` does not exist; :8080 listener pid 59247 (matches the record) runs with `SPRING_PROFILES_ACTIVE=local` and no `SPRING_DATASOURCE_URL` override. |
| 10 | D-08: `npm run lint && npm run test && npm run build` exits 0 | ✓ VERIFIED | Re-run by the verifier on HEAD `d8a4c2a3`: LINT=0, TEST=0 (53 files, 732 tests passed), BUILD=0. No frontend change after `3978fc3b`. |
| 11 | Edge (empty): three or fewer tied players render no toggle; empty data renders nothing | ✓ VERIFIED | Existing tests `TopPerformersTable.test.tsx:375` and `:181` unedited and green; the change adds no element (`hiddenCount > 0` guard unchanged). |
| 12 | Edge (encoding): CSS px from getBoundingClientRect in an iframe whose innerWidth reads 390/360; name equality exact | ✓ VERIFIED | Record Method line states measured innerWidth 390 and 360; tests use exact `name:` strings. |
| 13 | Edge (idempotency): expand/collapse changes neither class list nor box | ✓ VERIFIED | New test asserts the exact class list collapsed and expanded; browser rows read h 24 in both states. |
| 14 | Edge (concurrency): toggles independent | ✓ VERIFIED | `TopPerformersTable.test.tsx:441` (expands only the clicked rank) unedited and green; browser measured each toggle separately. |

**Score:** 14/14 truths verified (0 present, behavior-unverified)

### Prohibitions (judgment tier, autonomous: non-authoritative verdicts, flagged)

| # | Prohibition | LLM-judge verdict | Evidence | Flag |
|---|-------------|-------------------|----------|------|
| P1 | No 24px via accessible-name change | HOLDS | No aria-label/labelledby on the button; name tests unedited and green | unverified-prohibition, human review recommended |
| P2 | No blank/neighbour space tappable, no restyle, no overlap | HOLDS | Exact class list; dW/dCardH/dTextY 0; overhang fits the 4px gap exactly; IN-01 focus-ring note accepted under D-04 | unverified-prohibition, human review recommended |
| P3 | No real player names anywhere; browser check only on futbold_demo | HOLDS | Synthetic fixture names; record names ids only; DEMO-STACK-OK recorded; no images in diff | unverified-prohibition, human review recommended |
| P4 | Tie tweak never committed | HOLDS | `git diff --quiet c822abae HEAD -- scripts/seed-demo.sql scripts/seed-demo.sh` exit 0; futbold_demo gone | unverified-prohibition, human review recommended |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/stats/TopPerformersTable.tsx` | toggle with `py-1 -my-1` and a why-comment | ✓ VERIFIED | verify.artifacts passed; comment at lines 175-180; rendered by both pages |
| `frontend/src/features/stats/TopPerformersTable.test.tsx` | A11Y-02 regression test | ✓ VERIFIED | it.each over both variants, runs in the suite |
| `.planning/phases/149-toggle-tap-area/149-BROWSER-CHECK.md` | real-browser measurement, Verdict: PASS | ✓ VERIFIED | 8 rows, Verdict PASS (WR-01 truncated Verdict sentence fixed, see below) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `StatsPage.tsx` | `TopPerformersTable.tsx` | `<TopPerformersTable data={aggregateStats} />` (line 170) | ✓ WIRED | verify.key-links: pattern found; file unchanged in phase |
| `TournamentDetailPage.tsx` | `TopPerformersTable.tsx` | `variant="section"` (line 299) | ✓ WIRED | pattern found; file unchanged in phase |
| button `aria-describedby` | hidden span `id={toggleContextId}` | sibling outside the button | ✓ WIRED | lines 185 and 191 |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| TopPerformersTable toggle | `toggleText`, `toggleContext` | `rank.players` from `aggregateStats` / `topPerformersQuery.data` | Yes; browser check showed `+2 more` → `Show less` and 3 → 5 names on seeded data | ✓ FLOWING (unchanged by this phase) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Frontend gate (includes the A11Y-02 test, TournamentDetailPage expand/collapse test, name/description tests) | `cd frontend && npm run lint && npm run test && npm run build` | 0 / 0 (732 passed) / 0 | ✓ PASS |
| Base class list lacks the pair (red-check precondition) | `git show c822abae:frontend/src/features/stats/TopPerformersTable.tsx \| grep className="col-start-3` | `col-start-3 justify-self-start text-xs ...` | ✓ PASS |
| Phase commits exist | `verify.commits 07051c94 3978fc3b e956ab64` | all valid | ✓ PASS |
| Teardown state | `psql -l`; `ls local/149`; `ps eww` on :8080 | no futbold_demo; no local/149; local profile, no datasource override | ✓ PASS |

### Probe Execution

Not applicable: no probes declared and this is not a migration/tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| A11Y-02 | 149-01 | Toggle tap area at least 24px tall, verified in a browser at 390 and 360, accessible name unchanged (closes R-143-01) | ✓ SATISFIED | Truths 1–3, 8, 10. REQUIREMENTS.md maps only A11Y-02 to Phase 149; no orphaned IDs. (The traceability row still reads Pending; the orchestrator owns that write.) |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `.planning/phases/149-toggle-tap-area/149-BROWSER-CHECK.md` | 28 | Verdict sentence was cut off: "...and each toggle expands its rank" ended with no object and no full stop (present since `e956ab64`) | ✓ Resolved (WR-01) | Fixed under CLAUDE.md rule 2(b) as a prose-only change: line 28 now ends "...and each toggle expands its rank from 3 to 5 names.", matching the Names column (3 → 5). The verifier re-checked `git diff` on the file: that one line is the only change. `covered_digest` was recomputed over the same covered_files after the fix. |

No TBD/FIXME/XXX/TODO markers in the two changed source files. No stubs.

### Human Verification Required

### 1. Prohibition P1: name not changed to reach 24px
**Test:** Read the toggle button in `frontend/src/features/stats/TopPerformersTable.tsx` (around line 182).
**Expected:** No aria-label/aria-labelledby; visible text unchanged; context span outside the button. Verifier judged HOLDS.
**Why human:** Judgment-tier prohibition; autonomous verdict is non-authoritative.

### 2. Prohibition P2: no new tappable blank space, no restyle, no overlap
**Test:** Check the class list and the browser record's deltas.
**Expected:** Exact class list; dW/dCardH/dTextY 0; IN-01 focus ring accepted. Verifier judged HOLDS.
**Why human:** Judgment-tier prohibition.

### 3. Prohibition P3: no real names, demo database only
**Test:** Skim the new test fixtures, 149-BROWSER-CHECK.md and the phase commit messages.
**Expected:** Synthetic names only, ids only in the record. Verifier judged HOLDS.
**Why human:** Judgment-tier prohibition; only the operator knows the real roster.

### 4. Prohibition P4: tie tweak never committed
**Test:** `git diff --quiet c822abae HEAD -- scripts/seed-demo.sql scripts/seed-demo.sh`
**Expected:** Exit 0 (verifier got 0). Verifier judged HOLDS.
**Why human:** Judgment-tier prohibition.

### 5. Real-touch tap at the toggle's edges
**Test:** WHERE: http://localhost:5173/stats and /tournaments/2, DevTools device mode 390px or a real phone, Top Scorers card, `+N more` under a 4+-way tie (synthetic data). Tap just above, then just below, the text.
**Expected:** Each tap expands the rank; nothing else on the card moves.
**Why human:** The committed record is an agent's elementFromPoint measurement, not a human touch.

### Gaps Summary

No gaps. The change is one class-attribute edit (`py-1 -my-1`) plus a comment and one regression test, wired to both render sites through the shared component. The 24px, the edge hit test and the zero layout delta are proven by the committed eight-row Chrome record (jsdom cannot measure them), and the unchanged name and description are proven by tests that pass unedited. The one warning, the record's truncated Verdict sentence (WR-01), is fixed: a prose-only completion of line 28, checked by diff, then re-fingerprinted. Phase 149 is the milestone's last, so no deferral applies.

---

_Verified: 2026-12-16T19:07:27Z_
_Verifier: Claude (gsd-verifier)_
