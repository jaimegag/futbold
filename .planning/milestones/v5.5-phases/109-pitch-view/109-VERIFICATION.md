---
phase: 109-pitch-view
verified: 2026-09-27T04:36:48Z
status: passed
score: 5/5 roadmap success criteria verified in code and jsdom tests; layout half confirmed by the D-15 browser pass (109-UAT.md, 6/6 pass)
covered_files:

  - .planning/phases/109-pitch-view/109-01-PLAN.md
  - .planning/phases/109-pitch-view/109-01-SUMMARY.md
  - .planning/phases/109-pitch-view/109-02-PLAN.md
  - .planning/phases/109-pitch-view/109-02-SUMMARY.md
  - .planning/phases/109-pitch-view/109-CONTEXT.md
  - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.tsx
  - frontend/src/features/player-detail/PlayerPitchView.test.tsx
  - frontend/src/features/player-detail/PlayerPitchView.tsx
  - frontend/src/features/player-detail/usePlayerStatsFilter.ts
  - frontend/src/features/player-view/StatsTab.test.tsx
  - frontend/src/features/player-view/StatsTab.tsx
  - frontend/src/features/stats/PositionBreakdownTable.tsx

covered_digest: "v1:sha256:30a0908d305c4be8bec4aa5561f306b8ca565e409098405a1d721be80ce12338"
covered_files_note: "Per CLAUDE.md, REQUIREMENTS.md, ROADMAP.md, STATE.md and WINDOWS.md (all milestone-wide) are deliberately excluded. Requirement evidence is in the report body. Same covered_files list as the 2026-09-27T04:05:00Z report; digest recomputed via `query verification.fingerprint` after commit 1f672d6e changed usePlayerStatsFilter.ts and PlayerDetailPage.test.tsx."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_verified: 2026-09-27T04:05:00Z
  reason: "Report went stale: commit 1f672d6e (code-review WR-01..03 fixes) changed two covered files after it was written."
  gaps_closed:
    - "WR-01: refreshing follows isPlaceholderData, not isFetching (test W1)"
    - "WR-02: existing data preferred over isError on a background refetch (test W2)"
    - "WR-03: options-query error gives kind error; empty option list gives new kind no-options (test W3; P6/S2 updated)"
  gaps_remaining: []
  regressions: []
human_verification_resolved: "All six items below passed in 109-UAT.md (status complete, 6/6, updated 2026-09-27T04:24:02Z). Not re-opened: 1f672d6e changes only the hook's state derivation and message text inside the existing message container, not layout."
human_verification:

  - test: "D-15 real-browser pass, Pitch view, token layout at 360px, 390px and desktop"
    expected: "WHERE: http://localhost:5173/players/{id}?token={token} (get the link from http://localhost:5173/roster, open a player, click Get Link), logged OUT, Pitch tab, DevTools device width 360px, then 390px, then desktop (1280px or wider). Toggle and filter rows fit with no horizontal scroll. The pitch fits the 357px column and shrinks below it. Every dot is labelled and legible. Adjacent dots on the y=31 band (LCM/CAM/RCM) and the y=24 band (LW/ST/RW) stay separately readable. Switching Card and Pitch does not move the column sideways. Changing the filter (By Tournament, By Season, All Time) never redirects to /login, and the Network tab shows only /api/player/{token}/... requests (no /api/players/{id}/view/* or /api/stats/seasons)."
    why_human: "jsdom has no layout engine. Overflow, dot legibility, adjacency and the column footprint can only be seen in a real browser (CLAUDE.md UI Components; D-15)."
    result: "pass (109-UAT.md test 1)"
  - test: "D-15 real-browser pass, manager layout at 360px, 390px and desktop"
    expected: "WHERE: http://localhost:5173/players/{id}, logged in as a MANAGER, Pitch tab then Stats tab then Card tab, at 360px, 390px and desktop. Same layout checks as the token pass. The filter opens on the manager-flagged active tournament. Stats totals change when the tournament changes. The pick survives Stats to Card to Pitch."
    why_human: "Layout and visual match can only be judged in a real browser."
    result: "pass (109-UAT.md test 2)"
  - test: "D-15 real-browser pass, session-viewer layout (role VIEWER)"
    expected: "WHERE: http://localhost:5173/players/{id}, logged in as a VIEWER-role user (useCanWrite() false, so no Edit or Get Link buttons), Pitch tab at 390px and desktop. It shows the same toggle, filter row and pitch as the manager layout, and changing the filter uses the session endpoints with no redirect."
    why_human: "The layout is a real-browser property. The role branch shares the manager code path but has no dedicated test."
    result: "pass (109-UAT.md test 3)"
  - test: "SC-1 visual match against /stats"
    expected: "WHERE: http://localhost:5173/stats (Positions section, Pitch mode) next to http://localhost:5173/players/{id} (Pitch tab), desktop and 390px. The player page's pitch card looks like that player's card on /stats (same pitch lines, group colours, dot sizing and summary line) but without the player-name line. The %/% + min switch behaves the same way."
    why_human: "Visual equivalence is a judgement call. The code reuses one component, but only a person can confirm it reads the same at card width."
    result: "pass (109-UAT.md test 4)"
  - test: "/stats and /cards unchanged"
    expected: "WHERE: http://localhost:5173/stats and http://localhost:5173/cards, desktop and 390px. The /stats Positions pitch grid and matrix, and the /cards grid and filter, look and behave as before the phase."
    why_human: "The tests are green and /cards files are byte-identical, but PositionBreakdownTable was refactored. IN-06 notes a per-card phone-viewport hook that may flash desktop sizing for one frame on newly-mounted cards on a phone."
    result: "pass (109-UAT.md test 5)"
  - test: "Prohibition (judgment tier): no real-player capture committed from the D-15 pass"
    expected: "No screenshot, screen capture or DOM dump of a real player's page (these are minors' names, photos and minutes) is committed. Findings are recorded as text, and any capture stays in the session scratchpad and is deleted afterwards."
    why_human: "This is a judgment-tier prohibition on work that has not happened yet. Right now it holds: the phase diff has no image or capture files. It must be re-checked after the browser pass."
    result: "pass (109-UAT.md test 6)"
---

# Phase 109: Pitch View Verification Report

**Phase Goal:** Every player page (manager, session viewer and token) offers a filterable Pitch view that shows that one player's position minutes on the same pitch graphic `/stats` uses.
**Verified:** 2026-09-27T04:36:48Z
**Status:** passed
**Re-verification:** Yes. The previous report (2026-09-27T04:05:00Z, `passed` after UAT) went stale because commit `1f672d6e` (code-review WR-01..03 fixes) changed `usePlayerStatsFilter.ts` and `PlayerDetailPage.test.tsx`.

## Re-verification (2026-09-27T04:36:48Z, after commit 1f672d6e)

**Verdict: still passed.** All five roadmap success criteria and the plan must-haves still hold after the WR-01..03 fixes. No regression was found. The three review warnings recorded below as open are now closed.

What changed (`git diff 684a1827 HEAD -- frontend backend` shows exactly those two files, +107/-14, and nothing under `backend/`):

- `usePlayerStatsFilter.ts:132-153`. The state derivation now runs in this order when nothing is selected: options query failed → `error`, options not fetched → `loading`, options loaded empty → the new `no-options` kind, otherwise → `empty-selection`. When a selection exists, existing `data` wins over `isError` (WR-02), and `refreshing` is `isPlaceholderData` (WR-01, `:149`). The `enabled: enabled && !isEmptySelection` gate (`:115`) and the cross-player placeholder guard (`:122`) are unchanged.
- `filteredStateMessage` gained a `no-options` case ("No seasons yet." / "No tournaments yet."). Both consumers, `PlayerPitchView.tsx:19` and `PlayerDetailPage.tsx:182` (`statsView`), render through it, so the new kind cannot reach a blank branch. The switch is exhaustive, and `npm run build` (tsc) is clean.
- `PlayerDetailPage.test.tsx`: W1–W3 added. P6/S2 now assert "No seasons yet." and the absence of "Select a season to see positions.", because their fixture uses an empty season list.

### The two points the orchestrator asked about

**D-11 ("nothing selected" is distinct from "no data" and fires no request) is still pinned, but now in pieces. One hook branch lost its only in-repo test.**

- *Distinct message:* `PlayerPitchView.test.tsx` C5 renders `{kind:'empty-selection'}` for both tabs, asserts "Select a tournament/season to see positions.", and asserts the message differs from the no-minutes one. It passes.
- *Fires no request:* P6 and S2 still drive an empty selection (the season list is empty, so `isEmptySelection` is true) and still assert that no season-filtered `getStats` call is made. The `enabled` gate they exercise is the same one a user-cleared selection hits.
- *Coverage lost:* the hook's final `else → empty-selection` branch (`:142`) covers a NON-empty option list with everything deselected. Before 1f672d6e, P6/S2 reached it. Now no committed test drives the hook into it. The branch is trivially correct on read, and I confirmed it at runtime with a throwaway `renderHook` test run from the session scratchpad, outside the repo, with nothing committed. Seasons `['2025','2024']`, By Season, deselect all → `{kind:'empty-selection', tab:'by-season'}` and no additional `getStats` call. Tournaments `[5]`, deselect all → `{kind:'empty-selection', tab:'by-tournament'}` and no additional call. A mutated copy that expected `no-options` went red, so the check is not vacuous. **Classification: Info.** D-11 holds. Under CLAUDE.md calibration rule 2, this is recorded as a named residual, not a new round. The cheapest fix is one page test that deselects all of a non-empty season list and asserts "Select a season to see positions.".

**D-12 (dimming on a filter change) still holds.** P5 (Pitch) and S4 (Stats) pass. Both assert `.opacity-50` on the previous content while the new selection is pending. A filter change makes the new query key serve `placeholderData`, so `isPlaceholderData` is true, which is exactly the WR-01 signal. W1 pins the other direction: a background refetch of the current selection does NOT dim. My scratch hook check also confirmed `{kind:'ready', refreshing:true}` after a tab change while the new request is pending.

**WR-02 does not swallow errors on a new selection.** Scratch check: after a filter change whose request rejects, the placeholder is dropped and the state is `{kind:'error'}`. "Data wins over error" applies only to a background refetch of data already loaded for the current key.

### Re-run evidence (this verifier's own process, at HEAD baa3597a)

| Check | Command | Result |
|-------|---------|--------|
| Phase and unchanged-surface suites | `cd frontend && npx vitest run src/features/player-detail src/features/player-view src/features/stats src/features/cards src/lib/statsFilterOptions.test.ts` | 15 files, 167 tests passed (PlayerDetailPage.test.tsx 20, PlayerTradingCard.test.tsx 26) |
| Lint | `npm run lint` | clean |
| Type-check and build | `npm run build` | `✓ built in 2.07s`, no errors (only the pre-existing chunk-size notice) |
| Full unit suite | Not re-run, as instructed. The orchestrator ran it at 1f672d6e: 46 files, 561 tests. | — |
| D-11 hook branch and D-12 hook signal (scratch, not committed) | `renderHook(usePlayerStatsFilter)` with a scratch vitest config in the session scratchpad | 4/4 pass, and the mutated negative copy went red |
| Debt markers in the two changed files | `grep -nE "TBD\|FIXME\|XXX\|TODO\|HACK"` | none |

UAT is not re-opened. 109-UAT.md is 6/6 pass. The fixes change message text inside the existing `max-w-[357px]` message container and the dim/no-dim decision, not layout.

---

## Goal Achievement

### Observable Truths (roadmap success criteria, the contract)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC-1 | Every player page's toggle is Stats/Card/Pitch, and Pitch renders that player's position minutes on the per-player `/stats` pitch card | ✓ VERIFIED (logic in tests; visual match passed in UAT test 4) | `PlayerDetailPage.tsx:152-170`: one `viewControls` block with Stats/Card/Pitch triggers, used by both the manager layout (`:288`) and the token layout (`:336`). A session viewer takes the manager branch (`isManager = !!user`), and `canWrite` only hides Edit and Get Link. The Pitch branch is `:299-300` and `:347-348` → `PlayerPitchView` → `PositionPitchCard` with `showName={false}`. That component is the extracted `/stats` per-player card. P1 (token) and P2 (manager) pass and assert the tab order, the summary `CM · 60%`, and the dot titles. Unaffected by 1f672d6e. |
| SC-2 | The filter (By Tournament / By Season / All Time) opens on the Card's default: the flagged active tournament, else All Time when the list is empty | ✓ VERIFIED | `usePlayerStatsFilter.ts:88` calls the shared `useStatsFilterDefaults` with `tournamentsSuccess: tournamentsQuery.isSuccess` and resetKey `${token ?? 'manager'}:${playerId}`, the same as the card. P1 and P2 assert that the flagged tournament (id 5) is preselected and requested. The empty-list fallback to All Time is the shared hook's `D-100-05` effect, which `statsFilterOptions.test.ts` exercises (passes in my run). With zero tournaments the fallback fires first, so WR-03's `no-options` "No tournaments yet." is reachable only when the user deliberately picks By Tournament. Unaffected by 1f672d6e. |
| SC-3 | A token viewer can change the Pitch filter with no login bounce and no backend change | ✓ VERIFIED | `effectiveToken = isManager ? undefined : token` (`PlayerDetailPage.tsx:89`). Every query in the hook branches on it. `shouldRedirectOn401` (`lib/queryClient.ts:27-28`) exempts `/api/player/{token}/…`. P3 asserts that no session or squad-wide endpoint is ever called, and it passes. No files under `backend/` changed. |
| SC-4 | Zero position minutes gives an explicit empty-state message, not a blank or dot-less pitch | ✓ VERIFIED | `PlayerPitchView.tsx:25-36`: `totalMinutes === 0` renders "No position minutes for this selection.". C3 and C4 pass. The nothing-selected prompt (C5), the new no-options message and the error message are separate texts. Every non-ready kind renders a message through `filteredStateMessage`. |
| SC-5 | One shared filter drives Stats, Card and Pitch. Switching views keeps the pick, and Stats shows the filtered totals | ✓ VERIFIED | `statsView` (`PlayerDetailPage.tsx:177-183`) renders `StatsTab` from `filter.filteredState.stats`. S1, S3 and S4 pass. WR-02 strengthens this: W2 asserts that a failed background refetch keeps the Pitch and Stats totals, so they keep agreeing with the Card's cached data. |

**Score:** 5/5 roadmap truths verified (0 present-but-behavior-unverified).

### Plan must-have truths

| Truth | Status | Evidence |
|-------|--------|----------|
| Card is active on load, and the view is plain `useState` (D-13) | ✓ | `PlayerDetailPage.tsx:43`. Pre-existing tests and P1 pass. |
| The filter row renders once, under the toggle, in both layouts (D-02/D-03) | ✓ | `filterRow` (`:189-226`), rendered at `:289` and `:337`. P1 asserts exactly 1 combobox. |
| The card and the filter share one cache entry (idempotency edge) | ✓ | `queryKeys.players.cardStats(playerId, token, tab, ids, seasons)` is unchanged by 1f672d6e. |
| Keep-previous dimming on a filter change, with no spinner (D-12) | ✓ | `refreshing: statsQuery.isPlaceholderData` (`:149`). P5 and S4 pass. W1 pins no dimming on a background refetch. The scratch hook check confirms `refreshing:true` during a pending filter change. |
| The keep-previous placeholder never shows another player's data (prohibition) | ✓ | Guard unchanged at `usePlayerStatsFilter.ts:122`. P7 passes. |
| Nothing selected is distinct from no data, and fires no request (D-11) | ✓ (see Info residual) | `enabled: enabled && !isEmptySelection` (`:115`). C5 pins the distinct prompt. P6/S2 pin "no request" on an empty selection. The non-empty-list `empty-selection` branch (`:142`) is pinned by page test D11 (`48e7dfe8`, R-109-1 closed). |
| Empty or failed options list gives no dead-end prompt (WR-03) | ✓ | `:135-140`. W3 (tournament list rejects → error message, no prompt). P6/S2 (empty season list → "No seasons yet."). |
| %/% + min switch (D-08) | ✓ | C2 passes. |
| `/stats` is unchanged (D-09) | ✓ | `PositionBreakdownTable.test.tsx` and `StatsPage.test.tsx` pass. UAT test 5 passed. |
| `/cards` is unchanged | ✓ | `CardsPage.test.tsx` and `PlayerTradingCard.test.tsx` (26) pass. 1f672d6e touches neither. |
| Frontend only, no backend or V16 change | ✓ | The phase diff and 1f672d6e touch nothing under `backend/`. |
| D-15 real-browser pass (`verification: backstop`) | ✓ | Performed. 109-UAT.md tests 1–5 passed. |

### Prohibitions

| Prohibition | Tier | Disposition |
|-------------|------|-------------|
| MUST NOT route a token viewer's options or stats to a session endpoint | test | ✓ Enforced. P1 and P3 pass. |
| MUST NOT show another player's data (squad-wide breakdown, or a cross-player placeholder) | test | ✓ Enforced. P3 and P7 pass. The WR-02 "data wins" branch reads only `statsQuery.data`, whose placeholder is still player-guarded. |
| MUST NOT commit a real player's screenshot or DOM dump from the D-15 pass | judgment | ✓ Human-resolved. 109-UAT.md test 6 passed. 1f672d6e and baa3597a add no image or capture files. |

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | ✓ VERIFIED | Unchanged since the previous report. |
| `frontend/src/features/player-detail/usePlayerStatsFilter.ts` | ✓ VERIFIED | 167 lines. Real queries, and the state derivation is now five-way. |
| `frontend/src/features/player-detail/PlayerPitchView.tsx` | ✓ VERIFIED | Unchanged. It handles `no-options` through `filteredStateMessage`. |
| `frontend/src/features/player-detail/PlayerPitchView.test.tsx` | ✓ VERIFIED | C1–C9 pass. |
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` | ✓ VERIFIED | Unchanged. |
| `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` | ✓ VERIFIED | P1–P7, S1–S4 and W1–W3 pass, 20 tests in the file. |
| `frontend/src/features/player-view/StatsTab.tsx` / `StatsTab.test.tsx` | ✓ VERIFIED | Unchanged. The tests pass. |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| The `usePlayerStatsFilter` call | The card's controlled props | `controlledTab={filter.tab}` and the tab-gated lists | ✓ WIRED |
| The hook's stats query | The card's `cardStats` cache entry | The same `queryKeys.players.cardStats` key | ✓ WIRED |
| `PlayerPitchView` | `PositionPitchCard` | `showName={false}` | ✓ WIRED |
| The page's token argument | The endpoint choice | `isManager ? undefined : (token ?? undefined)` | ✓ WIRED |
| `statsView` / `PlayerPitchView` | `filteredStateMessage` (including the new `no-options` kind) | `:182` / `PlayerPitchView.tsx:19` | ✓ WIRED |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| PlayerPitchView | `state.stats.positionBreakdown` | `playerViewApi.getStats` / `getManagerStats` via the hook's `useQuery` | Yes | ✓ FLOWING |
| StatsTab (via `statsView`) | `filteredState.stats` totals | The same query | Yes | ✓ FLOWING |
| Filter row | `tournaments`, `sortedSeasons` | Token or session option queries | Yes | ✓ FLOWING |

### Probe Execution

Not applicable. The phase declares no probes.

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
|-------------|-------------|--------|----------|
| VIEW-12 | 109-01, 109-02 | ✓ SATISFIED | SC-1 row, plus UAT tests 1–4 |
| VIEW-13 | 109-01, 109-02 | ✓ SATISFIED | SC-2 and SC-3 rows. WR-03 improves the empty-edge messaging. |
| VIEW-14 | 109-01, 109-02 | ✓ SATISFIED | SC-4 row |
| VIEW-15 | 109-02 | ✓ SATISFIED | SC-5 row, plus W2 |

No orphaned requirements. REQUIREMENTS.md maps exactly VIEW-12..15 to Phase 109.

### Code Review Warnings

All three are now **fixed** in `1f672d6e` (see `109-REVIEW.md` "Fix Status"), and the fixes are confirmed above:

- **WR-01** (over-dimming on background refetch): fixed, `isPlaceholderData`. W1 passes, and P5/S4 still pass.
- **WR-02** (error replacing valid data on a failed refetch): fixed, and W2 passes. It does not mask errors on a new selection (scratch check).
- **WR-03** (unactionable prompt on failed or empty options): fixed with `error` and `no-options`. W3, P6 and S2 pass.

IN-06 (per-card phone-viewport hook on `/stats`) was covered by UAT test 5 (pass).

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (all phase files, and both files changed by 1f672d6e) | — | TBD/FIXME/XXX/TODO/HACK scan | — | None found |
| `PlayerDetailPage.test.tsx` | 436-533 | P6/S2 moved to the empty-list case, which leaves the hook's non-empty-list `empty-selection` branch (`usePlayerStatsFilter.ts:142`) without a committed test | ℹ️ Info | R-109-1 — CLOSED by page test D11 (`48e7dfe8`). |

### Named Residuals

- **R-109-1:** no committed page or hook test drives "non-empty option list, everything deselected → 'Select a season/tournament to see positions.'". C5 covers the component rendering and P6/S2 cover "no request". Behavior was confirmed here by an uncommitted scratch test. **CLOSED 2026-09-27 by `48e7dfe8`:** page test D11 clears every season from a non-empty list and asserts the prompt and no extra stats request. It was red-checked against two hook mutations (gate dropped: an extra request fires; `no-options` reported: the prompt is missing). The frontend gate is green: lint, 562/562 tests, build. That commit adds one test and nothing else, so the digest was recomputed via `verification.fingerprint` without a full re-verification.
- A pre-existing issue, not from Phase 109: below 360px the Tournament dropdown menu is cropped. It was noted in UAT test 1 and filed as a todo in baa3597a.

### Gaps Summary

There are no gaps. The logical contract is in the code and exercised by passing tests. The layout contract was confirmed by the D-15 browser pass (109-UAT.md 6/6). The WR-01..03 fixes in 1f672d6e close the three review warnings without regressing any success criterion or must-have. The Info-level coverage residual R-109-1 is closed by `48e7dfe8`.

---

_Verified: 2026-09-27T04:36:48Z (re-verification; initial 2026-09-27T04:05:00Z)_
_Verifier: Claude (gsd-verifier)_
