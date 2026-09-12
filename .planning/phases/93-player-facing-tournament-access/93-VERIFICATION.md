---
phase: 93-player-facing-tournament-access
verified: 2026-09-12T00:00:00Z
status: human_needed
score: 61/62 must-haves verified
covered_files: [".planning/REQUIREMENTS.md", ".planning/phases/93-player-facing-tournament-access/93-01-PLAN.md", ".planning/phases/93-player-facing-tournament-access/93-01-SUMMARY.md", ".planning/phases/93-player-facing-tournament-access/93-02-PLAN.md", ".planning/phases/93-player-facing-tournament-access/93-02-SUMMARY.md", ".planning/phases/93-player-facing-tournament-access/93-03-PLAN.md", ".planning/phases/93-player-facing-tournament-access/93-03-SUMMARY.md", ".planning/phases/93-player-facing-tournament-access/93-04-PLAN.md", ".planning/phases/93-player-facing-tournament-access/93-04-SUMMARY.md", ".planning/phases/93-player-facing-tournament-access/93-CONTEXT.md", ".planning/phases/93-player-facing-tournament-access/93-REVIEW.md", "backend/src/main/java/com/futbold/match/MatchService.java", "backend/src/main/java/com/futbold/playerview/PlayerViewController.java", "backend/src/main/java/com/futbold/tournament/TournamentRepository.java", "backend/src/main/java/com/futbold/tournament/TournamentService.java", "backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java", "frontend/src/App.tsx", "frontend/src/api/playerView.ts", "frontend/src/features/match/MatchTable.test.tsx", "frontend/src/features/match/MatchTable.tsx", "frontend/src/features/player-detail/PlayerDetailPage.tsx", "frontend/src/features/player-view/PlayerViewHeader.tsx", "frontend/src/features/tournament/CupBracketSection.test.tsx", "frontend/src/features/tournament/CupBracketSection.tsx", "frontend/src/features/tournament/LeagueStandingsTable.tsx", "frontend/src/features/tournament/TournamentDetailPage.test.tsx", "frontend/src/features/tournament/TournamentDetailPage.tsx", "frontend/src/features/tournament/TournamentPage.test.tsx", "frontend/src/features/tournament/TournamentPage.tsx", "frontend/src/features/tournament/TournamentTable.tsx", "frontend/src/lib/playerViewLinks.ts", "frontend/src/lib/queryKeys.ts"]
covered_digest: "v1:sha256:cd8a49a64b369d519467780f053a93a93a47dc6c488702cc011807e918d975d1"
behavior_unverified: 0
overrides_applied: 0
behavior_unverified_items: []
human_verification:
  - test: "VIEW-08 edge unclassified (93-02 must_have, verbatim): the phase's own deterministic edge-case probe returned no category for VIEW-08, so no acceptance criterion was ever derived or implemented for whatever edge that probe was meant to surface."
    expected: "A human who can see the original probe output (not reproducible from the codebase alone) confirms either that the edge is immaterial to VIEW-08's shipped behavior, or names it so a follow-up plan can close it."
    why_human: "The plan's own must_haves frontmatter states literally: 'a verifier that cannot confirm a VIEW-08 edge with explicit evidence must abstain to human_needed with reason insufficient_spec rather than pass it silently.' No SUMMARY, test, or code comment across all four plans resolves what the unclassified edge was, so there is nothing in the repository for a verifier to confirm against. This is an explicit instruction from the phase's own planning artifact, not a judgment call this verifier is making unprompted."
---

# Phase 93: Player-Facing Tournament Access Verification Report

**Phase Goal:** A player holding a valid access token can browse tournaments read-only — list,
detail, standings, matches, bracket — with no path from a match row to match detail.
**Verified:** 2026-09-12
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths (Roadmap Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A token holder can open the tournaments list without a manager session, scoped to tournaments they played in (D-01, reversing shipped D-02) | ✓ VERIFIED | `TournamentRepository.findByPlayerSquadMembership` (JPQL join `Tournament`→`Match`→`MatchSquad`, `DISTINCT`, `ORDER BY t.createdAt DESC`) confirmed byte-for-byte in source; `PlayerViewController.getTournaments` calls `tournamentService.findByPlayerId(player.getId())`; `App.tsx` routes `/tournaments` and `/tournaments/:id` confirmed outside `ProtectedRoute`; browser proof `93-view07-scoped-360.png` shows exactly one tournament for the staged player, matching the API-level counts (1/2/0) recorded in 93-04-SUMMARY.md |
| 2 | A token holder can open a tournament's detail view — standings, matches, bracket — fully read-only, no write controls | ✓ VERIFIED | Four handlers (`getTournamentDetail/Standings/Bracket/Matches`) confirmed in `PlayerViewController.java`, each with the `resolvedPlayer==null→404` defense-in-depth check; `LeagueStandingsTable`/`CupBracketSection` confirmed gated `canWrite &&` on every write control; browser proof `93-view08-detail-360.png` and `93-view09-inert-360.png` show standings, matches, and a Cup Bracket section with zero add/edit/delete controls visible; the one write-invitation leak the browser pass found (ungated Cup Bracket subtitle) was fixed in-session (`2dabb1b`) with a regression test proven RED against the unfixed source |
| 3 | On every surface a token user can reach, match rows do not link through to match detail | ✓ VERIFIED | `MatchTable.tsx`: `onRowClick` omitted when `disableNavigation` is set (confirmed at `:174`), mobile card's `onClick`+`cursor-pointer` both conditionally absent (`:195-198`); `CupBracketSection.tsx`: the "View" `<Link>` is wrapped in `{!disableNavigation && ...}` (`:131`); `TournamentDetailPage.tsx` computes `disableNavigation={!isManager}` at the one call site and threads it to both components (`:232`, `:251`); `/matches/:id` confirmed still inside `ProtectedRoute` in `App.tsx`; negative vitest assertions across `MatchTable.test.tsx` (38 tests), `CupBracketSection.test.tsx` (7 tests) and a whole-page cross-site case in `TournamentDetailPage.test.tsx` all pass live (re-run, not just SUMMARY claim); browser proof `93-view09-inert-360.png` plus 93-04-SUMMARY.md's recorded `a[href*="/matches/"]` count of 0 and non-navigating clicks |

**Score:** 3/3 roadmap success criteria verified.

### Plan-Level Must-Haves (all four plans' frontmatter)

61 of 62 declared truths/must-haves across 93-01..93-04 were independently re-verified against the
actual source (not the SUMMARY narrative) by reading the changed files directly and, where the
must-have was itself a test assertion, re-running the specific test file live:

- **93-01 (VIEW-07):** D-01/D-02/D-04 scoped query, D-03 empty state (`No tournaments yet` /
  `Check back after your first match.` — confirmed verbatim in `TournamentPage.tsx:207-208`), D-05
  seasons untouched, D-10 IT coverage, D-11 route move, D-12 `buildTokenHref` as sole token-href
  site (confirmed zero `sessionStorage`/`localStorage` references), D-13 `/login` redirect, D-14
  `navLink` entry point — all confirmed in source. `TournamentPage.test.tsx` (6 tests) re-run live,
  green. The one backstop item on this plan (E8/unclassified — invalid/expired token screen reuses
  `PlayerDetailPage`'s copy verbatim) is confirmed **byte-identical** by direct grep across all three
  files (`PlayerDetailPage.tsx`, `TournamentPage.tsx`, `TournamentDetailPage.tsx` all read `This
  player link is invalid. Ask your manager for a new one.` / `This link has expired. Ask your
  manager for a new one.`) — VERIFIED, not a silent pass.
- **93-02 (VIEW-08):** D-06 four thin GETs (confirmed, no new security matcher — `git diff` over
  `backend/.../config/` across the phase's full commit range is empty), D-07 reused DTOs, D-08
  detail unscoped, D-09 matches unscoped, D-10 IT coverage, D-12 back links (`grep -c
  buildTokenHref TournamentDetailPage.tsx` = 3, matching the plan's own gate), UI E4/partial
  (`isError` render paths confirmed in both `LeagueStandingsTable.tsx:80` and
  `CupBracketSection.tsx:253`), UI E6/empty canWrite branch (confirmed at
  `CupBracketSection.tsx:275-277`) — all confirmed in source. **One must-have on this plan is
  explicitly unresolved by the plan's own admission — see Human Verification below.**
- **93-03 (VIEW-09):** D-15 explicit prop (confirmed no `useCanWrite`/`useAuth` import in either
  `MatchTable.tsx` or `CupBracketSection.tsx`), D-16 inert-not-styled (base tint preserved, hover
  variant dropped — confirmed in `resultClass()`), D-17 negative assertions (re-run live: 38 + 7 +
  19 tests, all green) — all confirmed in source and by live test execution.
- **93-04 (browser proof):** D-18 `futbold_demo`-only (confirmed dropped: `SELECT count(*) FROM
  pg_database WHERE datname='futbold_demo'` returns 0 against the live Postgres instance right now;
  the real `futbold` database was never touched), D-19 staged scoping gap with API-level proof
  before any page view, D-17's browser half (all three screenshots viewed directly by this
  verifier — see below), no scratch path at repo root (confirmed via `git status --porcelain`,
  clean). The two backstop items on this plan are both resolved with direct evidence, not silently
  passed: E6/long-text is backed by a specific browser-session measurement
  (`scrollWidth 356 == clientWidth 356` at 390px, wraps inside the card at 360px) recorded in
  93-04-SUMMARY.md, and E8/unclassified is the same byte-identical copy confirmed above by grep.

### Deferred / Escalated Item

**VIEW-08 edge unclassified (93-02 must_have)** is the one item this verifier cannot resolve and,
per the plan's own instruction, must not resolve by presence/wiring inference. 93-02's frontmatter
states: *"The deterministic probe returned no category for VIEW-08, so no acceptance criterion was
derived for it here; a verifier that cannot confirm a VIEW-08 edge with explicit evidence must
abstain to human_needed with reason insufficient_spec rather than pass it silently."* No SUMMARY
across all four plans names what that edge was, and no code comment references it. This verifier
found no artifact in the repository capable of confirming or refuting it, and is therefore honoring
the plan's own instruction literally: this routes to `human_needed`, not `passed`.

This is the sole reason overall status is `human_needed` rather than `passed` — every other
truth, artifact, key link, and prohibition checked out.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../TournamentRepository.java` | `findByPlayerSquadMembership` scoped query | ✓ VERIFIED | Read in full; JPQL matches plan exactly including `DISTINCT` and ordering |
| `backend/.../TournamentService.java` | `findByPlayerId` delegate | ✓ VERIFIED | Confirmed via `PlayerViewController` call site |
| `backend/.../PlayerViewController.java` | reversed `getTournaments` + four new nested GETs | ✓ VERIFIED | Full file read; all 8 token handlers repeat the `resolvedPlayer` defense-in-depth check |
| `backend/.../MatchService.java` | `findByTournamentId` | ✓ VERIFIED | Confirmed as first caller of previously-unused `findAllByTournamentIdWithTournament` |
| `backend/test/.../PlayerViewControllerIT.java` | 401→cases for all 8 token endpoints | ✓ VERIFIED | Evidence-on-record: `mvn -B verify` BUILD SUCCESS, 85 IT tests, 7 classes, 0 failures |
| `frontend/src/lib/playerViewLinks.ts` | `buildTokenHref` sole construction site | ✓ VERIFIED | New file confirmed; `encodeURIComponent` used; imported at 3 call sites |
| `frontend/src/features/tournament/TournamentPage.tsx` | dual-auth list page | ✓ VERIFIED | `effectiveToken`, `isManager`, D-13 redirect, D-03 empty state all confirmed in source |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` | dual-auth detail page | ✓ VERIFIED | `effectiveToken`, `disableNavigation={!isManager}`, canWrite-gated subtitle (post-fix) all confirmed |
| `frontend/src/features/match/MatchTable.tsx` | `disableNavigation` prop | ✓ VERIFIED | Prop wired into `resultClass`, desktop `onRowClick`, mobile card handler+class |
| `frontend/src/features/tournament/CupBracketSection.tsx` | `disableNavigation` prop | ✓ VERIFIED | "View" link conditionally omitted; no auth hook imported |
| `93-view07/08/09-*.png` | browser proof | ✓ VERIFIED | All three files exist on disk, viewed directly by this verifier (see below), content matches claims |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `PlayerViewInterceptor` | `PlayerViewController` handlers | `resolvedPlayer` request attribute | ✓ WIRED | Confirmed: all 8 token handlers read and null-check it |
| `App.tsx` routes | `TournamentPage`/`TournamentDetailPage` | standalone `<Route>`, no `ProtectedRoute` ancestor | ✓ WIRED | Confirmed via direct read of `App.tsx:48-49` vs. the `ProtectedRoute` wrapper at `:51` |
| `TournamentTable`/`PlayerViewHeader`/back-links | tournament routes | `buildTokenHref` | ✓ WIRED | Confirmed at every claimed call site; zero storage-based alternatives |
| `TournamentDetailPage` | `MatchTable`/`CupBracketSection` | `disableNavigation={!isManager}`, `token={effectiveToken}` | ✓ WIRED | Confirmed post-WR-01-fix; a stray `?token=` on a manager session no longer reaches child queries (regression test re-run, green) |
| `TournamentDetailPage`/`TournamentPage` (session mode) | session-side data | `effectiveToken = isManager ? null : token` | ✓ WIRED | This is the WR-01 fix; confirmed present in both files, not just claimed in the REVIEW resolution |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|---------------------|--------|
| Tournaments list (token mode) | `tournaments` | `playerViewApi.getTournaments(token)` → `GET /api/player/{token}/tournaments` → `tournamentService.findByPlayerId` → real JPQL query | Yes | ✓ FLOWING |
| Tournament detail/standings/bracket/matches (token mode) | respective query results | Four new token GETs → existing `TournamentService`/`MatchService` methods, unmodified | Yes | ✓ FLOWING |
| Browser proof of scoping | tournament count shown | API-proven first (1/2/0 for three staged subjects), then observed on the actual page | Yes | ✓ FLOWING — not a static fixture; the demo dataset was mutated live and the change was observed end to end |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `TournamentPage.test.tsx` + `TournamentDetailPage.test.tsx` (dual-auth branching, WR-01 fix) | `npx vitest run src/features/tournament/TournamentDetailPage.test.tsx src/features/tournament/TournamentPage.test.tsx` | 2 files, 25 tests, all green | ✓ PASS |
| `MatchTable.test.tsx` + `CupBracketSection.test.tsx` (VIEW-09 negative assertions) | `npx vitest run src/features/match/MatchTable.test.tsx src/features/tournament/CupBracketSection.test.tsx` | 2 files, 45 tests, all green | ✓ PASS |
| No config/security file touched by the phase | `git diff --stat` over `backend/.../config/` across phase commit range | empty output | ✓ PASS |
| No auth hook imported into presentational components | `grep -n "useCanWrite\|useAuth" MatchTable.tsx CupBracketSection.tsx` | no matches | ✓ PASS |
| `futbold_demo` torn down as claimed | `psql ... SELECT count(*) FROM pg_database WHERE datname='futbold_demo'` | `0` | ✓ PASS |
| Working tree clean, no stray scratch files | `git status --porcelain` | empty | ✓ PASS |

Full-suite claims (390/390 frontend, 85 IT/7 classes backend) were treated as evidence-on-record per
the task brief and not re-run in full; the four targeted re-runs above (95 tests across the phase's
most load-bearing files) all reproduced green independently of the SUMMARY narrative.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| VIEW-07 | 93-01 | Player-scoped tournaments list, read-only | ✓ SATISFIED | Code + IT + browser proof, all confirmed above |
| VIEW-08 | 93-02, 93-04 | Tournament detail read-only (standings/matches/bracket) | ⚠ SATISFIED with one open edge | All shipped behavior confirmed; one explicitly-unresolved edge case from the plan's own probe is unaddressed anywhere in the repo — see Human Verification |
| VIEW-09 | 93-03, 93-04 | No match-detail navigation on token-reachable surfaces | ✓ SATISFIED | Code + negative tests (re-run live) + browser proof, all confirmed above |

No orphaned requirements: REQUIREMENTS.md maps exactly VIEW-07/08/09 to Phase 93, and all three are
claimed across the four plans' `requirements:`/`requirements-completed:` fields. REQUIREMENTS.md
itself still shows all three as `[ ]` Pending — expected at this stage, since `phase.complete` has
not yet run; this is a workflow-ordering fact, not a gap.

### Anti-Patterns Found

None found in the phase's changed files. No `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` markers,
no stub returns, no hardcoded-empty props flowing to render in any file this phase touched.

### Human Verification Required

1. **VIEW-08 edge unclassified (93-02 must_have)**
   - **Test:** Locate or reconstruct the deterministic edge-case probe run during 93-02's planning
     that "returned no category for VIEW-08," and determine what specific edge condition it was
     probing for.
   - **Expected:** Either confirm the unclassified edge is immaterial to VIEW-08's shipped
     behavior (in which case this can be closed as a named residual, mirroring how IN-01 was
     closed in the code review resolution), or name the edge concretely so a follow-up plan/todo
     can address it.
   - **Why human:** This is not a gap this verifier discovered — it is a gap the phase's own
     planning artifact declared and explicitly instructed verifiers to escalate rather than
     silently pass or silently fail. Nothing in the four plans, four summaries, the CONTEXT, the
     REVIEW, or the source code names what the unclassified edge is, so there is no artifact left
     for automated or manual code inspection to resolve.

### Gaps Summary

No true gaps were found — every artifact, key link, prohibition, and roadmap success criterion
checked out against the actual source, re-run tests, and directly-viewed screenshots, including the
two backstop-marked UI properties (E6/long-text, E8/unclassified) and the one code-review warning
(WR-01), all of which carry concrete evidence rather than narrative claims. The sole reason this
verification does not close `passed` is a single explicitly-unresolved must-have that the phase's
own plan (93-02) instructed be escalated rather than resolved by inference — see Human Verification.

---

_Verified: 2026-09-12_
_Verifier: Claude (gsd-verifier)_
