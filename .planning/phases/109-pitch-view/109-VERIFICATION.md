---
phase: 109-pitch-view
verified: 2026-09-27T04:05:00Z
status: human_needed
score: 5/5 roadmap success criteria verified in code and jsdom tests (layout half pending the D-15 browser pass)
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
covered_digest: "v1:sha256:3b53a793253681276e42864990d46c64150c2bbbf8d179d82facb53d712699f9"
covered_files_note: "Per CLAUDE.md, REQUIREMENTS.md, ROADMAP.md, STATE.md and WINDOWS.md (all milestone-wide) are deliberately excluded. Requirement evidence is in the report body."
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "D-15 real-browser pass, Pitch view, token layout at 360px, 390px and desktop"
    expected: "WHERE: http://localhost:5173/players/{id}?token={token} (get the link from http://localhost:5173/roster, open a player, click Get Link), logged OUT, Pitch tab, DevTools device width 360px, then 390px, then desktop (1280px or wider). Toggle and filter rows fit with no horizontal scroll. The pitch fits the 357px column and shrinks below it. Every dot is labelled and legible. Adjacent dots on the y=31 band (LCM/CAM/RCM) and the y=24 band (LW/ST/RW) stay separately readable. Switching Card and Pitch does not move the column sideways. Changing the filter (By Tournament, By Season, All Time) never redirects to /login, and the Network tab shows only /api/player/{token}/... requests (no /api/players/{id}/view/* or /api/stats/seasons)."
    why_human: "jsdom has no layout engine. Overflow, dot legibility, adjacency and the column footprint can only be seen in a real browser (CLAUDE.md UI Components; D-15)."
  - test: "D-15 real-browser pass, manager layout at 360px, 390px and desktop"
    expected: "WHERE: http://localhost:5173/players/{id}, logged in as a MANAGER, Pitch tab then Stats tab then Card tab, at 360px, 390px and desktop. Same layout checks as the token pass. The filter opens on the manager-flagged active tournament. Stats totals change when the tournament changes. The pick survives Stats to Card to Pitch."
    why_human: "Layout and visual match can only be judged in a real browser."
  - test: "D-15 real-browser pass, session-viewer layout (role VIEWER)"
    expected: "WHERE: http://localhost:5173/players/{id}, logged in as a VIEWER-role user (useCanWrite() false, so no Edit or Get Link buttons), Pitch tab at 390px and desktop. It shows the same toggle, filter row and pitch as the manager layout, and changing the filter uses the session endpoints with no redirect."
    why_human: "The layout is a real-browser property. The role branch shares the manager code path but has no dedicated test."
  - test: "SC-1 visual match against /stats"
    expected: "WHERE: http://localhost:5173/stats (Positions section, Pitch mode) next to http://localhost:5173/players/{id} (Pitch tab), desktop and 390px. The player page's pitch card looks like that player's card on /stats (same pitch lines, group colours, dot sizing and summary line) but without the player-name line. The %/% + min switch behaves the same way."
    why_human: "Visual equivalence is a judgement call. The code reuses one component, but only a person can confirm it reads the same at card width."
  - test: "/stats and /cards unchanged"
    expected: "WHERE: http://localhost:5173/stats and http://localhost:5173/cards, desktop and 390px. The /stats Positions pitch grid and matrix, and the /cards grid and filter, look and behave as before the phase."
    why_human: "The tests are green and /cards files are byte-identical, but PositionBreakdownTable was refactored. IN-06 notes a per-card phone-viewport hook that may flash desktop sizing for one frame on newly-mounted cards on a phone."
  - test: "Prohibition (judgment tier): no real-player capture committed from the D-15 pass"
    expected: "No screenshot, screen capture or DOM dump of a real player's page (these are minors' names, photos and minutes) is committed. Findings are recorded as text, and any capture stays in the session scratchpad and is deleted afterwards."
    why_human: "This is a judgment-tier prohibition on work that has not happened yet. Right now it holds: the phase diff has no image or capture files. It must be re-checked after the browser pass."
---

# Phase 109: Pitch View Verification Report

**Phase Goal:** Every player page (manager, session viewer and token) offers a filterable Pitch view that shows that one player's position minutes on the same pitch graphic `/stats` uses.
**Verified:** 2026-09-27T04:05:00Z
**Status:** human_needed
**Re-verification:** No. This is the initial verification.

## Verdict

The logic of the phase goal is achieved in code, and my own test runs confirm it. The code review's 3 warnings are real, but none of them defeats a success criterion (see the analysis below). The status is `human_needed` because the D-15 real-browser pass was never done. 109-02-SUMMARY says so honestly, `.planning/WINDOWS.md` row 4 tracks it as open, and no `109-UAT.md` exists yet. The layout half of SC-1 to SC-4 (the 357px footprint, legibility at 360/390px, no horizontal scroll, and the visual match with `/stats`) cannot be verified in jsdom.

## Goal Achievement

### Observable Truths (roadmap success criteria, the contract)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC-1 | Every player page's toggle is Stats/Card/Pitch, and Pitch renders that player's position minutes on the per-player `/stats` pitch card | ✓ VERIFIED (logic); visual match → human | `PlayerDetailPage.tsx:152-170`: one `viewControls` block with Stats/Card/Pitch triggers, used by both the manager layout (`:288`) and the token layout (`:336`). A session viewer takes the manager branch (`isManager = !!user`), and `canWrite` only hides Edit and Get Link. The Pitch branch is `:299-300` and `:347-348` → `PlayerPitchView` → `PositionPitchCard` with `showName={false}`. That component is the extracted `/stats` per-player card: the diff shows the JSX moved verbatim, and `PitchView` now maps onto it (`PositionBreakdownTable.tsx`). P1 (token) and P2 (manager) pass and assert the tab order, the summary `CM · 60%`, and the dot titles. |
| SC-2 | The filter (By Tournament / By Season / All Time) opens on the Card's default: the flagged active tournament, else All Time when the list is empty | ✓ VERIFIED | `usePlayerStatsFilter.ts:71-85` calls the shared `useStatsFilterDefaults` with `tournamentsSuccess: tournamentsQuery.isSuccess` and resetKey `${token ?? 'manager'}:${playerId}`, the same as the card. `defaultTournamentSelection()` picks `isActive`, else the first tournament. P1 and P2 assert that the flagged tournament (id 5, "Spring Cup") is preselected and requested. The empty-list fallback to All Time is the shared hook's `D-100-05` effect, which `statsFilterOptions.test.ts` tests (3) and (7) exercise (9/9 pass in my run). There is exactly one default, because the card is now controlled from the page (`controlledTab={filter.tab}`, `:295`/`:343`). |
| SC-3 | A token viewer can change the Pitch filter with no login bounce and no backend change | ✓ VERIFIED | `effectiveToken = isManager ? undefined : token` (`PlayerDetailPage.tsx:89`). Every query in the hook branches on it, sending a token viewer to `playerViewApi.getSeasons/getTournaments/getStats(token)` → `/api/player/{token}/…`. `shouldRedirectOn401` (`lib/queryClient.ts:27-28`) exempts that path. P3 changes the filter on Pitch and asserts that `statsApi.getSeasons`, `getPositionBreakdown`, `getManagerTournaments`, `getManagerStats` and `getManagerMatchHistory` are never called. According to 109-01-SUMMARY, the M1 mutation red-checked P1 and P3. The phase diff touches no files under `backend/`. |
| SC-4 | Zero position minutes gives an explicit empty-state message, not a blank or dot-less pitch | ✓ VERIFIED | `PlayerPitchView.tsx:25-36`: `totalMinutes === 0` renders "No position minutes for this selection." in the 357px column, with no pitch box. The nothing-selected case is a separate prompt (`:16-22`, `EMPTY_SELECTION_PROMPT`). PlayerPitchView C3 and C4 (empty breakdown, and entries summing to 0) and page P6 pass. |
| SC-5 | One shared filter drives Stats, Card and Pitch. Switching views keeps the pick, and Stats shows the filtered totals | ✓ VERIFIED | `statsView` (`PlayerDetailPage.tsx:177-183`) renders `StatsTab` from `filter.filteredState.stats`, not from the unfiltered `statsQuery`. That query stays as the header and error gate only. Both layouts render `{statsView}`. The filter state lives in the always-mounted page, so a view switch cannot reset it. S1 (tournament totals, not all-time), S3 (By Season chosen on Card survives Stats → Pitch → Card, and `getStats` is called with `seasons:['2025']`), S2 and S4 all pass. |

**Score:** 5/5 roadmap truths verified in code and tests (0 present-but-behavior-unverified). The layout half is routed to human verification.

### Plan must-have truths (spot-verified beyond the SCs)

| Truth | Status | Evidence |
|-------|--------|----------|
| Card is active on load, and the view is plain `useState` (D-13) | ✓ | `:43` `useState<PlayerView>('card')`, with no URL or storage. Pre-existing tests and P1 assert that Card is `data-state=active`. |
| The filter row renders once, under the toggle, in both layouts (D-02/D-03) | ✓ | `filterRow` (`:189-226`) is rendered at `:289` and `:337`. The card is controlled, so it hides its own row (`PlayerTradingCard.tsx` `!isControlled`). P1 asserts exactly 1 combobox. |
| The card and the filter share one cache entry (idempotency edge) | ✓ | The hook uses `queryKeys.players.cardStats(playerId, token, tab, ids, seasons)`. `cardStats` spreads only the active tab's list, so the page's full lists and the card's tab-gated lists produce the same key. The token and params are equivalent. |
| Keep-previous dimming on a filter change, with no spinner (D-12) | ✓ | `placeholderData` guarded on `player.id`. `refreshing` → `opacity-50`. P5 and S4 pass, and the M3b mutation red-check is recorded. |
| The keep-previous placeholder never shows another player's data (prohibition) | ✓ | The guard is `previousData.player.id === playerId` (`usePlayerStatsFilter.ts:112-113`). P7 passes, and the M3a red-check is recorded. |
| Nothing selected is distinct from no data, and fires no request (D-11) | ✓ | `enabled: enabled && !isEmptySelection`. P6 and S2 assert that no season-filtered call is made. |
| A visitor with no session and no token triggers no request | ✓ | The hook's `enabled` is `!authLoading && (isManager \|\| !!token)`. P4 passes. |
| %/% + min switch (D-08) | ✓ | `ValueModeToggle` is extracted and used in `PlayerPitchView.tsx:41`. C2 passes. |
| `/stats` is unchanged (D-09) | ✓ (logic); visual → human | The extraction diff is a verbatim move. `PositionBreakdownTable.test.tsx` is unedited, and its 16 tests pass along with `StatsPage.test.tsx`'s 10. See IN-06 below. |
| `/cards` is unchanged | ✓ | `git diff d5c3880c HEAD -- frontend/src/features/cards frontend/src/features/player-detail/PlayerTradingCard.tsx frontend/src/lib` is empty. `CardsPage.test.tsx` and `PlayerTradingCard.test.tsx` (26) pass. |
| Frontend only. Exactly 8 frontend files, and no backend or V16 change | ✓ | The phase diff lists exactly the 8 planned files under `frontend/` and nothing under `backend/`. |
| D-15 real-browser pass (`verification: backstop`) | ⚠️ insufficient_spec → human | Not performed (109-02-SUMMARY, WINDOWS.md row 4 open). This is a backstop truth, so presence and wiring never qualify. |

### Prohibitions

| Prohibition | Tier | Disposition |
|-------------|------|-------------|
| MUST NOT route a token viewer's options or stats to a session endpoint | test | ✓ Enforced. P1 and P3 assert the negatives, the M1 red-check is recorded, and both pass in my run. |
| MUST NOT show another player's data (squad-wide breakdown, or a cross-player placeholder) | test | ✓ Enforced. P3 asserts that `getPositionBreakdown` is never called, P7 covers the placeholder guard, and the M3a red-check is recorded. |
| MUST NOT commit a real player's screenshot or DOM dump from the D-15 pass | judgment | Flagged for human verification: *unverified-prohibition, human review recommended*. It holds today (the phase diff has no capture files), but the pass it governs has not happened yet. |

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | ✓ VERIFIED | Exports `PositionPitchCard`, `ValueModeToggle` and `ValueMode`. `PitchView` and the table render through them. |
| `frontend/src/features/player-detail/usePlayerStatsFilter.ts` | ✓ VERIFIED | 144 lines of real queries, the defaults hook and the state derivation. Imported by the page and by `PlayerPitchView`. |
| `frontend/src/features/player-detail/PlayerPitchView.tsx` | ✓ VERIFIED | Covers the ready, no-minutes and message states, the 357px column and the dimming. Rendered in both layouts. |
| `frontend/src/features/player-detail/PlayerPitchView.test.tsx` | ✓ VERIFIED | C1–C9 pass. |
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` | ✓ VERIFIED | Covers the toggle, filter row, controlled card, Pitch branch and `statsView`. |
| `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` | ✓ VERIFIED | P1–P7 and S1–S4 pass, 17 tests in the file. |
| `frontend/src/features/player-view/StatsTab.tsx` | ✓ VERIFIED | The `placeholderMessage` prop gives dashes and the message. It is used by `statsView`. |
| `frontend/src/features/player-view/StatsTab.test.tsx` | ✓ VERIFIED | ST1 and ST2 pass. |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| The `usePlayerStatsFilter` call | The card's controlled props | `controlledTab={filter.tab}` and the tab-gated lists (`:295-297`, `:343-345`) | ✓ WIRED |
| The hook's stats query | The card's `cardStats` cache entry | The same `queryKeys.players.cardStats` key and equivalent params | ✓ WIRED |
| `PlayerPitchView` | `PositionPitchCard` | A single-player `PlayerPositionBreakdown` with `showName={false}` | ✓ WIRED |
| The page's token argument | The endpoint choice | `isManager ? undefined : (token ?? undefined)` | ✓ WIRED |
| `statsView` | `filteredState` / `filteredStateMessage` | The ready branch passes `stats`, and the other branches pass `placeholderMessage` | ✓ WIRED |
| The Stats branch of both layouts | `statsView` | `<>{statsView}</>` at `:302` and `:350` | ✓ WIRED |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| PlayerPitchView | `state.stats.positionBreakdown` | `playerViewApi.getStats(token, params)` / `getManagerStats(id, params)` through the hook's `useQuery` | Yes. These are the existing backend endpoints, and no backend change was needed. | ✓ FLOWING |
| StatsTab (via `statsView`) | `filteredState.stats` totals | The same query | Yes | ✓ FLOWING |
| Filter row | `tournaments`, `sortedSeasons` | Token or session option queries | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase test files and the unchanged-surface suites | `npx vitest run src/features/player-detail src/features/player-view/StatsTab.test.tsx src/features/stats src/features/cards` | 11 files, 136 tests passed | ✓ PASS |
| Shared defaults hook (SC-2 fallback) | `npx vitest run src/lib/statsFilterOptions.test.ts` | 9/9 passed | ✓ PASS |
| Lint | `npm run lint` | clean | ✓ PASS |
| Type-check and build | `npm run build` | `✓ built in 2.05s`, no errors | ✓ PASS |
| Full unit suite | Not re-run: at most one full run per verification. The orchestrator ran it at HEAD (46 files, 558 tests). | — | ? relied on the orchestrator's run |

### Probe Execution

Not applicable. The phase declares no probes and is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
|-------------|-------------|--------|----------|
| VIEW-12 | 109-01, 109-02 | ✓ SATISFIED (layout → human) | SC-1 row. A three-way toggle in all three layouts, and the Pitch view uses the extracted `/stats` card. |
| VIEW-13 | 109-01, 109-02 | ✓ SATISFIED | SC-2 and SC-3 rows. |
| VIEW-14 | 109-01, 109-02 | ✓ SATISFIED | SC-4 row. |
| VIEW-15 | 109-02 | ✓ SATISFIED | SC-5 row. |

All four IDs are claimed by the plan frontmatter. REQUIREMENTS.md maps exactly VIEW-12..15 to Phase 109, so no requirement is orphaned. REQUIREMENTS.md already shows these rows as `[x]` / Complete. That is ahead of UAT, but it does not change this verdict.

### Code Review Warnings: do they defeat a must-have?

None of them is a blocker. Each was checked against the code and the success criteria:

- **WR-01 (`refreshing: statsQuery.isFetching`)** is confirmed at `usePlayerStatsFilter.ts:130`. Stats or Pitch also dims during a background refetch of current data: a window refocus after the 60s `staleTime`, or returning to Pitch while a refetch triggered by mounting the Card is still in flight. The truth "a filter change keeps the previous result, dimmed" still holds, because P5 and S4 pass. The defect is extra dimming beyond D-12's intent, a cosmetic flicker of about one request's length. No SC mentions dimming. **Classification: WARNING.** The fix is the one-line `isPlaceholderData` change.
- **WR-02 (`isError` checked before `data`)** is confirmed at `:125-131`. A failed background refetch replaces valid Pitch or Stats content with "Could not load stats for this selection.", while the Card keeps the cached data. That needs a network failure on a refetch. The page's own header query already turns a failed refetch into a full-page error (`retry: false`, `:121`), so this is in line with existing page behavior. It weakens D-01's "same games" promise only in that failure window. It does not defeat SC-5 in normal operation. **Classification: WARNING.**
- **WR-03 (a failed or empty options query shows an unactionable prompt)** is confirmed. `isFetched` is also true after an error. The plan explicitly FLAGGED it as a pre-existing residual: the card shows dashes in the same case. The empty-season-list prompt is a declared must-have (the VIEW-13 empty edge). Seasons are a global list (`playerView.ts:24`), so an empty list only happens with zero tournaments. By then the All Time fallback is already active, and the user reaches By Season only by choosing it deliberately. SC-4 is not defeated, because the Pitch shows an explicit message rather than a blank pitch. The message is misleading, not missing. **Classification: WARNING.**

The info items do not affect any SC. IN-06 (per-card `useIsPhoneViewport` on `/stats`) is a possible one-frame sizing drift against D-09's "behavior unchanged". It is folded into the `/stats` browser check above.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (all 8 phase files) | — | TBD/FIXME/XXX/TODO/HACK/placeholder scan | — | None found |
| `usePlayerStatsFilter.ts` | 130 | `isFetching` used as the "refreshing" signal (WR-01) | ⚠️ Warning | Over-dims on background refetch |
| `usePlayerStatsFilter.ts` | 125 | Error checked before existing data (WR-02) | ⚠️ Warning | A transient refetch failure hides valid data |
| `usePlayerStatsFilter.ts` | 118-124 | `isFetched` is true on error, so an unactionable prompt appears (WR-03) | ⚠️ Warning | Pre-flagged residual |

No stubs. Every state renders real data or an explicit message.

### Human Verification Required

1. **D-15 token layout.** WHERE: `http://localhost:5173/players/{id}?token={token}`, logged out, Pitch tab, at 360px, 390px and desktop. Check for no horizontal scroll, that the pitch fits the 357px column, that dots are legible and the y=24 and y=31 bands stay separate, that Card↔Pitch does not shift, and that a filter change makes only `/api/player/{token}/…` requests with no `/login` redirect.
2. **D-15 manager layout.** WHERE: `http://localhost:5173/players/{id}` as a MANAGER, with Pitch, Stats and Card at 360px, 390px and desktop. Check that it opens on the flagged tournament, that Stats totals follow the filter, and that the pick persists across views.
3. **D-15 session-viewer layout.** WHERE: `http://localhost:5173/players/{id}` as a VIEWER-role login, Pitch at 390px and desktop. Check that it matches the manager layout without Edit or Get Link.
4. **SC-1 visual match.** Compare `http://localhost:5173/stats` (Positions, Pitch mode) with the player page's Pitch tab. They should look the same, minus the name line.
5. **`/stats` and `/cards` unchanged.** Check `http://localhost:5173/stats` and `http://localhost:5173/cards` at desktop and 390px.
6. **Prohibition.** Commit no real-player capture from the pass. Keep findings as text and delete any scratch captures.

Use the roster at `http://localhost:5173/roster` to find `{id}`, and Get Link on a player to get `{token}`.

### Gaps Summary

There are no blocking gaps. The whole logical contract (the three-way toggle in all three layouts, one shared filter with the Card's default, token-only routing, explicit empty and nothing-selected states, and Stats on the filtered response) is in the code and exercised by passing tests that were red-checked. Two things remain:

- The D-15 real-browser pass, which is the only evidence for the layout half of SC-1 to SC-4. It is still open (WINDOWS.md row 4).
- Three review warnings (WR-01 to WR-03), all in `usePlayerStatsFilter.ts`'s state derivation. They are cosmetic or failure-path defects that do not defeat any success criterion. Under CLAUDE.md's calibration rule (one gap-closure round, then named residuals), they can be fixed cheaply now (WR-01 and WR-02 are each about one line) or recorded as named residuals. That is the developer's call.

---

_Verified: 2026-09-27T04:05:00Z_
_Verifier: Claude (gsd-verifier)_
