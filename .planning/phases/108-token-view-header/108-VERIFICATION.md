---
phase: 108-token-view-header
verified: 2026-09-26T18:37:10Z
status: human_needed
score: 13/14 must-haves verified
covered_files:
  - .planning/phases/108-token-view-header/108-01-PLAN.md
  - .planning/phases/108-token-view-header/108-01-SUMMARY.md
  - .planning/phases/108-token-view-header/108-CONTEXT.md
  - .planning/phases/108-token-view-header/108-REVIEW.md
  - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.tsx
  - frontend/src/features/player-view/PlayerViewHeader.test.tsx
  - frontend/src/features/player-view/PlayerViewHeader.tsx
covered_digest: "v1:sha256:6aae86448862d17f61f8a56f9edd194b5255fb29904aead94abb8534ca0854d3"
covered_files_note: "REQUIREMENTS.md, ROADMAP.md and STATE.md are deliberately excluded per the CLAUDE.md fingerprint rule; requirement evidence is in the report body."
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "D-10 pass 1: the configured team name at 360px and 390px on all three token pages. WHERE: http://localhost:5173/players/{id}?token={token} (get the link as the manager from http://localhost:5173/players/{id} with the Get Link button), then http://localhost:5173/tournaments?token={token}, then http://localhost:5173/tournaments/{tournamentId}?token={token}. Use the Chrome DevTools device toolbar in Responsive mode at width 360, then 390. Launch the dev server plainly and confirm with `ps eww -p $(lsof -ti :5173) | tr ' ' '\\n' | grep VITE_` that there is no VITE_TEAM_NAME override."
    expected: "Top row: the team name shows in full, wrapping onto a second line if needed, with no ellipsis, and only the logo beside it. Player row: photo (if set), then the bold name with a muted #N beneath, then the nav control on the right ('Tournaments' on the token view, '← My Card' on both tournament pages). In the console, document.querySelectorAll('h1').length === 1 on every page: the player name on the token view, 'Tournaments' on the list, the tournament name on the detail page. document.documentElement.scrollWidth <= window.innerWidth, so there is no horizontal scroll."
    why_human: "jsdom has no layout engine. Wrapping, clipping and horizontal overflow can only be seen in a real browser (SC-3, the backstop truth)."
  - test: "D-10 pass 2: the stress team name. WHERE: stop :5173 and relaunch it in place from frontend/ with the one-shot prefix `VITE_TEAM_NAME='Riverbend Football Club U10 Boys Premier Red Squad' npm run dev` (never edit .env.local, never export). Check http://localhost:5173/players/{id}?token={token} and http://localhost:5173/tournaments?token={token} at 360 and at 390. Optionally, to settle review warning WR-01, repeat once with `VITE_TEAM_NAME='Supercalifragilisticexpialidocious FC'`."
    expected: "The 50-character name wraps onto two or more lines, with no ellipsis and scrollWidth <= innerWidth. With the optional unbroken name, expect it to overflow: the team-name span has no min-w-0/break-words. That is the flagged residual, not a failure of SC-3, which covers the configured name only."
    why_human: "Real-browser layout. jsdom cannot observe it."
  - test: "D-10 pass 3: a long player name. WHERE: http://localhost:5173/players/{id}?token={token} at width 360. In the console run document.querySelector('header h1').textContent = 'Maximilian Alexander Oppenheimer-Castellanos'."
    expected: "The name wraps onto several lines inside the player row. The Tournaments button keeps its full width on the right, the photo stays a round 48px circle, and no ellipsis appears."
    why_human: "Real-browser layout (D-05/D-07 wrap and the shrink-0 behaviour)."
  - test: "D-10 pass 4 (SC-4 visual sanity) and restore. First relaunch :5173 plainly and confirm the ps check shows no override. Then, signed in as the manager, open http://localhost:5173/players/{id} (no token) at 360 and at 390. If a viewer account is configured, repeat signed in as the viewer."
    expected: "AppNav on top, then the photo, the name heading, #N, and Edit/Get Link (manager only), exactly as before the phase. The shasum of frontend/.env.local is unchanged from setup."
    why_human: "A visual confirmation. Code-level evidence already shows this branch is untouched."
  - test: "Judgment-tier prohibition: no capture of a real player's token view gets committed during the D-10 pass."
    expected: "Findings are recorded as text in 108-UAT.md. Any screenshot stays in the session scratchpad and is deleted afterwards. `git status` shows no image or DOM-dump file."
    why_human: "Judgment-tier prohibition (ADR-550 D4). It needs human resolution in interactive verify."
---

# Phase 108: Token View Header Verification Report

**Phase Goal:** A token viewer sees a clear, prominent player identity in the header, and the Tournaments button no longer forces the team name to truncate.
**Verified:** 2026-09-26T18:37:10Z
**Status:** human_needed
**Re-verification:** No. This is the initial verification.

## Goal Achievement

Everything that can be checked in code is achieved. The only remaining item is the real-browser 360/390px layout proof (SC-3 / D-10). Both the ROADMAP and the plan mark it as unprovable in jsdom, so it goes to UAT.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC-1: on `/players/{id}?token=` the name is an `<h1>` at the manager weight, with the jersey beneath, replacing `#N — Name` | ✓ VERIFIED | `PlayerViewHeader.tsx:34,56-57`: `NameTag` is `h1` when `asPageHeading`, class `text-lg font-semibold break-words`, and `#N` sits in a `text-sm text-muted-foreground` `<p>`. The manager heading at `PlayerDetailPage.tsx:180` is `text-lg font-semibold`, so the weights match. `PlayerDetailPage.tsx:248` passes `asPageHeading`. The dash-joined line is gone (base vs HEAD diff). Page-level test "token layout: the player name is the page's only h1" passes. |
| 2 | SC-2: the Tournaments button is on the player row (right side), not the team row. The team row spans the full width | ✓ VERIFIED | `PlayerViewHeader.tsx:59-72`: the nav branch is the last child of the second row. The first row (`:37-47`) holds only the logo and the team span, with no `justify-between` and no sibling nav. Tests T2 and T3 assert containment and no link/button in the team row. |
| 3 | SC-3 (backstop): at 360/390px in a real browser the configured team name shows in full, wraps, and is never clipped | ? UNCERTAIN (insufficient_spec) | `truncate block min-w-0` was removed from the team span (`:46`), and T3 asserts that no truncation class appears in the team row. Presence alone is not proof for this backstop truth, so it goes to human verification (items 1-3). |
| 4 | SC-4: the manager and session-viewer layouts are visually unchanged | ✓ VERIFIED | The only production diff in `PlayerDetailPage.tsx` is the one `asPageHeading` line in the token branch (`:248`). The manager/session branch (`isManager = !!user`, `:29`; layout `:165-230`) is untouched and never renders `PlayerViewHeader`. `git diff --stat 46d29300 HEAD -- frontend backend` lists only the 4 planned files, and `05475b69..46d29300` has no frontend changes. A visual sanity check is still included in UAT item 4. |
| 5 | All three token pages use the one shared component with no old variant. The tournament pages render the name as a `<p>` with the identical class string, and each keeps exactly one h1 | ✓ VERIFIED | `TournamentPage.tsx:187` and `TournamentDetailPage.tsx:165` call `PlayerViewHeader` without `asPageHeading` (default false, `:32`). Their own h1s are `PageShell title="Tournaments"` and `TournamentDetailPage.tsx:181`. T5 asserts no heading and a `<p>` whose class equals the h1 class. |
| 6 | The player row runs photo, then name block (`min-w-0 flex-1`), then nav. It uses `items-center`, the photo is `h-12 w-12 rounded-full` and appears only when set, and the name wraps and is never truncated | ✓ VERIFIED | `:48-58`. T2 asserts the order of the 3 children, `items-center` and `rounded-full`. T1 asserts `min-w-0 flex-1`. T8 asserts `break-words` and that no truncate, text-ellipsis or line-clamp class appears in the header. Actual wrapping is covered by UAT item 3. |
| 7 | The team row holds the logo (when set) and the name at `font-semibold text-lg`, with `items-center`, and nothing carries a truncation class | ✓ VERIFIED | `:37-47` and test T3. |
| 8 | The D-11 negative and role assertions exist, and each was proven red | ✓ VERIFIED | I re-ran the red checks myself in a throwaway worktree, not trusting the SUMMARY. With the base `PlayerViewHeader.tsx` restored the file gives **7 failed / 7**. With a forced-h1 mutation (`const NameTag = 'h1'`) it gives **1 failed / 6 passed**, and the failure is the D-02 no-heading test. Both match the SUMMARY's quoted runs. The worktree was removed and the main tree is clean. |
| 9 | No UI-SPEC (D-12). The frontend gate is green and only the 4 planned files changed | ✓ VERIFIED | No `108-UI-SPEC.md` exists (reverted in `05475b69`). `eslint` on the 4 files is clean. The affected suites (player-view, player-detail, tournament) give 9 files / 88 tests passed. The orchestrator's full gate reported lint clean, 45 files / 536 tests, and a clean build. The scope diff shows 4 files. |
| 10 | VIEW-10 boundary edge: #1/#99 and 2-char/100-char names render exactly | ✓ VERIFIED | T8 (`'Al'`/#1, a 100-char NFC name/#99, exact `textContent`). |
| 11 | VIEW-10 empty edge: no photo leaves name + nav, no navLink leaves the name only, and `#N` is unconditional | ✓ VERIFIED | T7. In the source, `:57` renders `#{jerseyNumber}` with no guard. |
| 12 | VIEW-10 encoding edge: no measuring or slicing of the name, and no U+2026 | ✓ VERIFIED | The component renders `{playerName}` raw. T8 asserts no `…` and that the length is 100. |
| 13 | VIEW-10 precision edge: `#` plus the integer exactly as received | ✓ VERIFIED | `:57`. T1 checks `#7` and T8 checks `#1`/`#99`. |
| 14 | VIEW-11 empty edge: the team name source is unchanged (`VITE_TEAM_NAME ?? 'My Team'`), the logo renders only when set, and the tests are environment-agnostic | ✓ VERIFIED | `:24-25` match the base. The test derives `TEAM_NAME` the same way (`test.tsx:7`). |

**Score:** 13/14 truths verified. The remaining one (the SC-3 backstop) is routed to human verification. None are present-but-behavior-unverified.

### Prohibitions

| Prohibition | Tier | Status | Evidence |
|---|---|---|---|
| No player data beyond name, jersey and photo, and no visible token | test | ✓ VERIFIED (wired) | T1 pins the full header `textContent` to `${TEAM_NAME}Test Player#7Tournaments`. The token appears only in the link `href`. |
| The nav is never hidden, collapsed or shrunk on narrow screens | test | ✓ VERIFIED (wired) | T2 and T6 assert `shrink-0` and that there is no `hidden` class on both emphases. Real-width behaviour is covered by UAT item 3. |
| No committed capture of a real player's token view | judgment | Flagged for human review | Nothing like that is in the phase diff. The D-10 pass has not run yet, so this is resolved at UAT (item 5). |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `frontend/src/features/player-view/PlayerViewHeader.tsx` | Two-row header with `asPageHeading` | ✓ VERIFIED | 76 lines, substantive. Used by 3 call sites. |
| `frontend/src/features/player-view/PlayerViewHeader.test.tsx` | 7 tests | ✓ VERIFIED | 190 lines, 7 tests. All pass, all red against the base. |
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` | Token call site passes `asPageHeading` | ✓ VERIFIED | `:248` |
| `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` | Page-level test for exactly one h1 | ✓ VERIFIED | `:186-190`, passes |

### Key Link Verification

| From | To | Via | Status |
|---|---|---|---|
| Token-branch `<PlayerViewHeader>` in `PlayerDetailPage.tsx` | the `h1` name element | `asPageHeading` | ✓ WIRED (`:248` → `:34`) |
| Tournament pages' `<PlayerViewHeader>` | the `p` name element | prop omitted, `asPageHeading = false` default | ✓ WIRED (`TournamentPage.tsx:187`, `TournamentDetailPage.tsx:165`, `:32`) |
| `navLink` render branch | the player row | rendered after the name block in row 2 | ✓ WIRED (`:59-72`) |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real Data | Status |
|---|---|---|---|---|
| PlayerViewHeader (token view) | `playerName` / `jerseyNumber` / `photoUrl` | `statsQuery.data.player` (`PlayerDetailPage.tsx:239-247`) | yes, from the API | ✓ FLOWING |
| PlayerViewHeader (tournament pages) | same props | `tokenPlayer` (existing, unchanged) | yes | ✓ FLOWING |
| Team name | `teamName` | `import.meta.env.VITE_TEAM_NAME ?? 'My Team'` | configuration by design | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Affected suites pass | `npx vitest run PlayerViewHeader.test.tsx PlayerDetailPage.test.tsx src/features/tournament` | 9 files, 88 passed | ✓ PASS |
| New tests are red against the pre-change header | base header restored in a scratch worktree, then vitest on the file | 7 failed / 7 | ✓ PASS (red confirmed) |
| The no-heading negative is isolated | forced `NameTag = 'h1'` in the scratch worktree | 1 failed (D-02) / 6 passed | ✓ PASS (red confirmed) |
| Lint on the changed files | `npx eslint <4 files>` | clean | ✓ PASS |

### Probe Execution

Not applicable. This is a frontend UI phase, and no probes are declared.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| VIEW-10 | 108-01 | Token viewer sees the name as the page `<h1>` at the manager weight with the jersey beneath | ✓ SATISFIED | Truths 1, 5, 10-13 |
| VIEW-11 | 108-01 | Tournaments button on the player row, team row full width, team name shown in full at 360/390, verified in a real browser | ? NEEDS HUMAN | The structure is verified (truths 2, 7, 14). The "verified in a real browser, not jsdom" clause is by definition UAT (items 1-3). |

No orphaned requirements: REQUIREMENTS.md maps only VIEW-10 and VIEW-11 to Phase 108, and both are claimed by 108-01. Note: the executor already flipped both rows to `[x]` / `Complete` in REQUIREMENTS.md before UAT. VIEW-11's own text requires the real-browser check, so its Complete status is premature until UAT passes. I have not modified REQUIREMENTS.md.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| `PlayerViewHeader.tsx` | 46 | Team-name `<span>` has no `min-w-0` or `break-words` (review WR-01) | ⚠️ Warning (named residual) | An unbroken team-name token wider than the row would overflow and cause horizontal scroll. It would not ellipsis-clip. This does **not** undermine SC-3 as written: SC-3 and D-10 cover the configured name, which is space-separated with short words, and a 50-char spaced stress name. The planner flagged this as `must_haves.assumptions[0]`, and D-08 locked the change to "only remove truncate". The one-line fix is the `break-words` class that `MatchScoreboard.tsx` already uses on the same variable. It is recommended but not required to close the phase. |
| — | — | Debt markers (TBD/FIXME/XXX/TODO/HACK) | none | — |

### Human Verification Required

Full WHERE, expected and why for each item is in the frontmatter `human_verification` list. In short:

1. **Configured team name at 360/390** on `http://localhost:5173/players/{id}?token=…`, `/tournaments?token=…` and `/tournaments/{tid}?token=…`: the name is shown in full, no ellipsis, exactly one h1 per page, and no horizontal scroll.
2. **Stress team name** (one-shot `VITE_TEAM_NAME='Riverbend Football Club U10 Boys Premier Red Squad'`): it wraps with no ellipsis or scroll. Optionally, an unbroken name to settle WR-01.
3. **Long player name** at 360 (console DOM edit): it wraps in the player row, and the Tournaments button keeps its width.
4. **Manager/viewer layout** at `http://localhost:5173/players/{id}` (no token) is unchanged. Then restore the plain dev server and check that the `.env.local` shasum is unchanged.
5. **No real-player capture committed.**

### Gaps Summary

There are no gaps. Every code-verifiable must-have holds, and I re-proved the red-check claims independently rather than relying on the SUMMARY. The phase is blocked only on the D-10 real-browser pass, which the ROADMAP (SC-3) and VIEW-11 both require to happen outside jsdom.

WR-01 is recorded as a named residual rather than a gap. The goal says "the configured team name", and that name has only short, space-separated words. Adding `min-w-0 break-words` is a one-line hardening the user may choose to take before UAT.

---

_Verified: 2026-09-26T18:37:10Z_
_Verifier: Claude (gsd-verifier)_
