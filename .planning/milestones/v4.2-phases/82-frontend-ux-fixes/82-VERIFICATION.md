---
phase: 82-frontend-ux-fixes
verified: 2026-08-17T21:52:35Z
status: passed
score: 20/20 must-haves verified; 4/4 human verification items confirmed 2026-08-18
behavior_unverified: 0 # both backstop truths resolved by UAT 2026-08-18; formerly 2 # backstop truths — rendered card height (jsdom has no layout engine) and import-origin behavior (no test drives the full parse/confirm flow)
overrides_applied: 0
human_verification:
  - test: "On a narrow viewport at /matches, find a match whose tournament name is 75+ characters and confirm its metadata line renders clipped on ONE line with an ellipsis, and that the card is the same height as its neighbours."
    expected: "Card height matches neighbouring cards; no wrapped second line."
    why_human: "jsdom has no layout engine and the Tailwind stylesheet is not loaded in the unit test environment, so real pixel/line height cannot be measured by an automated test. The unit tests prove the mechanism (truncate + min-w-0 classes present, full text preserved in the DOM) but not the rendered visual outcome. Declared `verification: backstop` in the plan frontmatter."
  - test: "Run a CSV import to completion, click 'View Match', then click the back link on the resulting match-detail page."
    expected: "Back link returns to the import page (/import) — the plan's stated and accepted consequence of applying the generic D-03 rule with no special case for this entry path."
    why_human: "No test file exists for ImportDialog and driving the full parse/confirm/navigate flow to reach the post-import navigate call is out of proportion to a one-argument change (per the plan's explicit backstop framing). Verified here only by source assertion (`state: { from: location.pathname }` at the call site, no hardcoded `/import` literal) — the live behavioral consequence needs a human walkthrough."
  - test: "Log in as a ROLE_VIEWER, open a LEAGUE tournament detail page, and confirm the standings table renders fully with no Edit, Del, or + Add team control; then log in as a ROLE_MANAGER and confirm all three appear and still work."
    expected: "Viewer sees full data, zero write controls; manager sees full data plus all three control groups, fully functional."
    why_human: "Deferred to phase UAT per 82-01-PLAN.md's own `<verification>` section (explicitly labeled a non-blocking human check, not a plan-level checkpoint) — the live browser/session-based confirmation was never automated and is the last leg of D-06's coverage item."
  - test: "Walk all four match-detail entry paths and click back each time: tournament matches table (desktop row and mobile card) and cup bracket View link both return to the tournament page; /matches returns to /matches and still reads '← Matches'. Then refresh the browser while on match detail and confirm the back link falls back to '← Matches' rather than breaking."
    expected: "Each entry path's back link lands on the correct origin; refresh degrades gracefully to the /matches fallback."
    why_human: "Deferred to phase UAT per 82-02-PLAN.md's own `<verification>` section (explicitly labeled non-blocking human checks). Automated tests fully cover the DOM-level/router-state-level behavior for each path in isolation; only the live end-to-end browser walk remains."
---

# Phase 82: Frontend UX Fixes Verification Report

## Human Verification Outcome (2026-08-18) — resolves `human_needed`

All four items in `human_verification` were run by the operator and recorded in `82-UAT.md`
(4/4 pass). Both `backstop` truths the verifier abstained on are now settled by observation:
rendered mobile card behavior (item 1) and the post-import origin consequence (item 2).

**UAT was not a rubber stamp — it found a real defect the automated suite could not.** While
exercising item 1 the operator found `G-82-B`: on the `/tournaments` mobile card stack below
~486px, a long tournament name overran the Edit/Delete row actions. Root cause: `truncate` sat on
a `<button>`, where it is inert. Fixed in-phase (`ad91b98`) and browser-verified (376px name box
vs 307px available, 59.4px overrun → 10px clearance, correctly ellipsized).

This directly qualifies two claims made earlier in this report and in the phase's own planning:

- **D-09's clearance of `/tournaments` was wrong.** It concluded the surface was already handled
  because a `truncate` class was present. Computed style read
  `text-overflow:ellipsis; overflow:hidden; display:block; min-width:0px` and the element still
  did not truncate.
- **D-01's evidence test could never have caught it.** Proven during apply-then-revert: with the
  bug reinstated, that test still PASSED while only the new regression test failed. It has since
  been corrected to walk up via `closest('.flex-1')` instead of pinning `parentElement`.

Two further findings were deferred by operator decision, both pre-existing and outside this
phase's requirements: `G-82-A` (match-detail badge clips mid-word) and `G-82-C` (no scroll reset
on route navigation, app-wide). Filed to `.planning/todos/pending/` on 2026-08-18.

Post-UAT gate re-run: lint clean, 33 files / 316 tests, build exit 0.

**Phase Goal:** Three carried UX defects are closed with no new product surface — viewer-role write affordances, mobile card-stack row-height distortion, and match-detail back-navigation.
**Verified:** 2026-08-17T21:52:35Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | ROLE_VIEWER session on LeagueStandingsTable sees full data, zero Edit/Del/+Add team controls | ✓ VERIFIED | `LeagueStandingsTable.tsx:140` `canWrite && !row.isOurTeam`; `:166` `canWrite && (...)` wraps add-team ternary. Test: `VIEW-06 authz gating > canWrite=false: no Edit or Del button renders anywhere in the table` — passes. |
| 2 | ROLE_MANAGER session sees Edit/Del on opponent rows, + Add team, Save/Cancel mid-edit | ✓ VERIFIED | Same guards, `canWrite=true` branch. 4 dedicated tests pass (`LeagueStandingsTable.test.tsx:176-207`). |
| 3 | [edge:VIEW-06/adjacency] role gate AND our-team gate compose, don't merge | ✓ VERIFIED | `canWrite && !row.isOurTeam` is a conjunction, not `||`; test asserts opponent row shows controls under `canWrite=true` while isOurTeam row shows neither. |
| 4 | [edge:VIEW-06/empty] empty standings: viewer sees message + no add-team; manager sees message + add-team; single isOurTeam-only row shows no Edit/Del for either role | ✓ VERIFIED | Test `empty standings: a viewer sees "No standings data yet." ...` passes; isOurTeam-only case covered by the `!row.isOurTeam` guard structurally + adjacency test. |
| 5 | [edge:VIEW-06/ordering] gating changes neither row order nor rank numbering | ✓ VERIFIED | Test `row order and rank numbering are identical between canWrite=false and canWrite=true` passes; rank derives from `index + 1`, unrelated to `canWrite`. |
| 6 | canWrite passed as required prop from TournamentDetailPage's useCanWrite(), matching CupBracketSection call site | ✓ VERIFIED | `TournamentDetailPage.tsx` — `grep -c 'canWrite={canWrite}'` returns 3 (MatchTable, CupBracketSection, LeagueStandingsTable). |
| 7 | Other four `*RowActions` call sites NOT re-audited/modified | ✓ VERIFIED | `git diff --stat 67f0361..HEAD` shows zero changes to `TournamentTable.tsx`, `columns.tsx`, `PlayerTable.tsx`; `MatchTable.tsx`'s 9-line diff is entirely the UX-09/UX-10 changes from plan 82-02, not RowActions gating. |
| 8 | LeagueStandingsTable.test.tsx EXTENDED, not recreated; all 6 pre-existing tests still pass | ✓ VERIFIED | File diff is `+125/-...` (additive); pre-existing `describe('LeagueStandingsTable')` blocks (inline-edit, delete confirm) unchanged and passing; full file run: 17 tests pass. |
| 9 | Tournament-side entry (desktop row, mobile card, cup bracket View) → match detail → back returns to originating tournament page | ✓ VERIFIED | `MatchTable.tsx:161,183` and `CupBracketSection.tsx:121` all pass `state: { from: location.pathname }`; `resolveBackTarget` resolves it to `{ to: from, label: 'Back' }`. Tests in `MatchTable.test.tsx#UX-10 origin state` and `CupBracketSection.test.tsx` (destination-route probe) pass. |
| 10 | Entry from /matches still returns to /matches with label "← Matches" (no regression) | ✓ VERIFIED | Test `desktop row click from /matches calls navigate with the /matches origin` + `resolveBackTarget({ from: '/matches' })` adjacency test — both pass. |
| 11 | Direct entry/refresh (no location.state) falls back to /matches, "← Matches" | ✓ VERIFIED | Test `with state null, both the header and error-branch links render href /matches and text "← Matches"` passes. |
| 12 | BOTH back links (error branch ~186, header ~198) are origin-aware | ✓ VERIFIED | `grep -c 'to="/matches"' MatchDetailPage.tsx` = 0; `grep -c 'back.to'` = 2. Both rendered-page tests (loaded match, rejected getById) pass. |
| 13 | [edge:UX-10/adjacency] recorded origin == /matches → destination and label don't diverge | ✓ VERIFIED | `resolveBackTarget({ from: '/matches' })` → `{ to: '/matches', label: 'Matches' }`, asserted directly. |
| 14 | [edge:UX-10/empty] resolveBackTarget falls back for every degenerate input | ✓ VERIFIED | 9 resolver test cases cover null, undefined, no-`from` object, empty string, non-string, no-leading-slash, protocol-relative (`//`), backslash-protocol-relative (`/\`, `\\`), absolute URL — all pass. |
| 15 | [edge:UX-10/ordering] origin is per-history-entry, last-navigation-wins, no cached variable | ✓ VERIFIED | Test `ordering/last-wins: the same match id clicked from two different origins produces two navigate calls whose from values match their respective MemoryRouter entries` passes; `location.pathname` read at click time via component-level `useLocation()`, no module-level state. |
| 16 | /matches mobile card metadata line bounded by truncate + min-w-0 on the WHOLE div (not span, not clamp) | ✓ VERIFIED | `MatchTable.tsx:196` — `className="mt-1.5 text-xs text-muted-foreground truncate min-w-0"` on the div; `grep -c 'line-clamp'` = 0. |
| 17 | /tournaments half of UX-09 settled by an EXECUTED test (D-01), not by declaring it stale | ✓ VERIFIED | `TournamentTable.test.tsx#UX-09 tournament card long-name proof (D-01)` — 2 cases, passed unmodified against current `TournamentTable.tsx` (predicted branch, D-09). `git diff --stat` confirms zero source change to `TournamentTable.tsx`. |
| 18 | roster-cards and event-cards NOT hardened | ✓ VERIFIED | `git diff --stat 67f0361..HEAD` — no `frontend/src/features/player` files touched. |
| 19 | [edge:UX-09/empty] null matchDate/homeAway/empty tournamentName still renders one line with placeholders and both classes | ✓ VERIFIED | Test `with matchDate null, homeAway null and a long tournament name, the — placeholders and both classes still render` passes. |
| 20 | [edge:UX-09/encoding] CSS-only truncation; multi-byte/emoji/combining-mark names appear in full in textContent | ✓ VERIFIED | Test `a tournament name with emoji and combining marks renders in full, byte-for-byte, in textContent` passes; no JS string-shortening found in diff. |
| 21 (backstop) | 75+ char tournament name renders on one clipped line, rendered height == short-name card | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Classes + full-text preservation proven in jsdom; pixel/line height cannot be measured without a real layout engine. Declared `verification: backstop` in plan frontmatter — routed to human verification. |
| 22 (backstop) | Post-import "View Match" records /import as origin; back returns to import page | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Source wiring confirmed (`ImportDialog.tsx:447` — `state: { from: location.pathname } }`, no hardcoded `/import` literal). No test drives the full parse/confirm/navigate flow. Declared `verification: backstop` in plan frontmatter — routed to human verification. |

**Score:** 20/22 truths behaviorally verified; 2 present-and-wired but behavior-unverified (both explicitly declared `backstop` in plan frontmatter, not silently skipped).

### Prohibitions

| # | Statement | Verification | Status | Evidence |
|---|-----------|--------------|--------|----------|
| P1 (82-01) | MUST NOT present/document VIEW-06 as a security fix or privilege-escalation closure | judgment | ✓ RESOLVED | 82-01-SUMMARY.md explicitly states "This is a UX consistency fix, not a security fix" with the server-side-unchanged rationale; no code comment or commit message frames it otherwise. |
| P2 (82-01) | MUST NOT reduce what a ROLE_VIEWER can READ | test | ✓ RESOLVED | Test `canWrite=false: read access is untouched — table, header, both rows, and figures remain visible` passes. |
| P3 (82-02) | MUST NOT discard the underlying text on truncation (presentational only) | test | ✓ RESOLVED | Tests `the full long tournament name is still present in textContent` and the emoji/combining-mark case both pass; `truncate` is CSS-only (Tailwind utility class), no JS string-shortening in the diff. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `LeagueStandingsTable.tsx` | `canWrite: boolean` on props, gates two control groups | ✓ VERIFIED | Interface + destructure + 2 guard sites confirmed by direct read. |
| `TournamentDetailPage.tsx` | `canWrite={canWrite}` at LeagueStandingsTable call site | ✓ VERIFIED | 3 call sites confirmed via grep. |
| `LeagueStandingsTable.test.tsx` | Extended, `VIEW-06 authz gating` describe block | ✓ VERIFIED | 10 new cases + 6 pre-existing (17 total in file run), all pass. |
| `MatchDetailPage.tsx` — `resolveBackTarget` | New exported pure helper | ✓ VERIFIED | Present at line 90, exported, matches `<behavior>` spec exactly including the WR-01 backslash fix. |
| `MatchDetailPage.tsx` — both `<Link>`s | Origin-aware | ✓ VERIFIED | Both consume `back.to`/`back.label`; zero hardcoded `/matches` remain. |
| `MatchTable.tsx` | useLocation, desktop+mobile pass state | ✓ VERIFIED | `grep -c "state: { from: location.pathname }"` = 2. |
| `CupBracketSection.tsx` | useLocation inside MatchCard, View link gains state | ✓ VERIFIED | Present at line 31 (component-level) and line 121 (Link prop). |
| `CupBracketSection.test.tsx` | NEW FILE — origin-propagation test | ✓ VERIFIED | File exists, 2 tests, destination-route probe pattern confirmed by read, passes. |
| `ImportDialog.tsx` | useLocation, post-import navigate gains state | ✓ VERIFIED | Present at line 447; no hardcoded `/import` literal. |
| `MatchTable.tsx` metadata div | `truncate min-w-0` | ✓ VERIFIED | Confirmed at line 196. |
| `TournamentTable.test.tsx` | `UX-09 tournament card long-name proof (D-01)` | ✓ VERIFIED | Present, 2 cases, passes against unmodified source. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `TournamentDetailPage` useCanWrite() | `LeagueStandingsTable` canWrite prop | actions `<td>` guard + add-team wrapper | ✓ WIRED | Both consumption sites gated (verified by read + 10 passing tests covering both groups). |
| `MatchTable`/`CupBracketSection`/`ImportDialog` useLocation().pathname | `location.state.from` | `resolveBackTarget` | `<Link to>` | ✓ WIRED | All 4 producer sites confirmed; consumer (`MatchDetailPage`) confirmed; end-to-end tests exist for 3 of 4 paths (desktop row, mobile card, cup bracket) plus source-level confirmation for the 4th (import, backstop). |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Targeted test files (6 files touching all 3 requirements) | `npx vitest run --no-file-parallelism <6 files>` | 91/91 tests pass | ✓ PASS |
| Full unit suite | `npm run test -- --no-file-parallelism` | 33 files / 315 tests, 0 failures | ✓ PASS |
| Lint | `npm run lint` | 0 issues | ✓ PASS |
| Build/type-check | `npm run build` | `tsc -b && vite build` exit 0 | ✓ PASS |
| WR-01 regression test (backslash protocol-relative guard) | grep + read `MatchDetailPage.tsx:99-104` and `.test.tsx:262-265` | Fix present, dedicated test passes | ✓ PASS |
| roster-cards/event-cards untouched | `git diff --stat 67f0361..HEAD -- frontend/src/features/player` | No output (no changes) | ✓ PASS |

All checks were re-run independently in this verification (post the `063a407` WR-01 fix commit), not merely trusted from the orchestrator's pre-fix run.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| VIEW-06 | 82-01 | ROLE_VIEWER sees no write controls on LeagueStandingsTable | ✓ SATISFIED | Truths 1-8, all verified. REQUIREMENTS.md marked `[x]`/Complete. |
| UX-09 | 82-02 | Long names no longer distort mobile card-stack row height | ✓ SATISFIED (mechanism); pixel height ⚠️ backstop | Truths 16-20 verified; truth 21 routed to human verification. REQUIREMENTS.md marked Complete. |
| UX-10 | 82-02 | Match-detail back-navigation returns to origin | ✓ SATISFIED (3 of 4 paths behaviorally proven); import path ⚠️ backstop | Truths 9-15 verified; truth 22 routed to human verification. REQUIREMENTS.md marked Complete. |

No orphaned requirements — REQUIREMENTS.md's Phase 82 mapping (VIEW-06, UX-09, UX-10) matches exactly what both plans' `requirements:` frontmatter declares.

### Anti-Patterns Found

None. Scanned all 8 modified source files (excluding test files) for `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER`/empty implementations/hardcoded-empty-props. All `placeholder=` matches are legitimate HTML input placeholder attributes (pre-existing, unrelated to this phase's diff), not debt markers.

### Code Review Findings (82-REVIEW.md) — Disposition

- **WR-01** (backslash protocol-relative guard blind spot): **Fixed** in commit `063a407`, after review, with a dedicated regression test proven RED first (`test/feat` split visible in the single commit's diff — test case + guard fix landed together, verified present and passing). Re-verified independently in this pass.
- **IN-01** (missing explanatory comment at `ImportDialog.tsx:447` on the accepted `/import` origin): Still open. Info-severity, does not map to any must-have truth or prohibition — the *behavior* it describes (no hardcoded literal, generic rule applied) is verified; only a code comment is missing. Not a blocker.
- **IN-02** (`resolveBackTarget`'s exact-match adjacency check has no comment): Still open. Info-severity, cosmetic-risk-only, does not map to a must-have. Not a blocker.

## Human Verification Required

1. **Mobile card row-height (UX-09 backstop)** — narrow-viewport visual check that a 75+ character tournament name renders on one clipped line, same height as neighbours. jsdom cannot measure real layout.
2. **Post-import back-navigation (UX-10 backstop)** — run a CSV import, click "View Match", click back, confirm landing on `/import` (the plan's stated, accepted consequence). No test drives this multi-step flow.
3. **VIEW-06 live session check** — log in as viewer then manager on a LEAGUE tournament detail page, confirm control visibility matches the automated-test expectations. Deferred to UAT per both plans' own `<verification>` sections.
4. **UX-10 four-entry-path walk + refresh fallback** — click back from all four entry paths in a real browser session, and confirm refresh degrades to `← Matches` rather than breaking. Deferred to UAT per plan.

These four items are the plan authors' own explicitly-declared deferred/backstop human checks (not gaps discovered by this verification) — every one of them was named in `82-01-PLAN.md` or `82-02-PLAN.md`'s `<verification>` section or `must_haves.truths` frontmatter as `verification: backstop`, and none is a hidden or newly-discovered defect.

### Gaps Summary

No gaps. All 20 non-backstop must-have truths, both prohibitions, all required artifacts, and both key links are verified against the live codebase — not just SUMMARY.md claims. The one code-review WARNING (WR-01) was fixed and independently re-verified post-fix, including a fresh full-suite run (33 files / 315 tests, lint, build) that stayed green after the fix commit. The phase goal — closing VIEW-06, UX-09, and UX-10 with no new product surface — is achieved in the codebase. The only reason this report is not `passed` is that 4 human-verification items exist, all of which were pre-declared by the plan authors as deferred-to-UAT or backstop, not discovered as new gaps.

---

*Verified: 2026-08-17T21:52:35Z*
*Verifier: Claude (gsd-verifier)*
