---
phase: 93-player-facing-tournament-access
verified: 2026-09-12T17:15:00Z
status: passed
score: 62/62 must-haves verified
covered_files: [".planning/REQUIREMENTS.md", ".planning/phases/93-player-facing-tournament-access/93-01-PLAN.md", ".planning/phases/93-player-facing-tournament-access/93-01-SUMMARY.md", ".planning/phases/93-player-facing-tournament-access/93-02-PLAN.md", ".planning/phases/93-player-facing-tournament-access/93-02-SUMMARY.md", ".planning/phases/93-player-facing-tournament-access/93-03-PLAN.md", ".planning/phases/93-player-facing-tournament-access/93-03-SUMMARY.md", ".planning/phases/93-player-facing-tournament-access/93-04-PLAN.md", ".planning/phases/93-player-facing-tournament-access/93-04-SUMMARY.md", ".planning/phases/93-player-facing-tournament-access/93-CONTEXT.md", ".planning/phases/93-player-facing-tournament-access/93-REVIEW.md", ".planning/phases/93-player-facing-tournament-access/93-UAT.md", ".planning/phases/93-player-facing-tournament-access/93-UI-SPEC.md", "backend/src/main/java/com/futbold/match/MatchService.java", "backend/src/main/java/com/futbold/playerview/PlayerViewController.java", "backend/src/main/java/com/futbold/tournament/TournamentRepository.java", "backend/src/main/java/com/futbold/tournament/TournamentService.java", "backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java", "frontend/src/App.tsx", "frontend/src/api/playerView.ts", "frontend/src/features/match/MatchTable.test.tsx", "frontend/src/features/match/MatchTable.tsx", "frontend/src/features/player-detail/PlayerDetailPage.tsx", "frontend/src/features/player-view/PlayerViewHeader.tsx", "frontend/src/features/tournament/CupBracketSection.test.tsx", "frontend/src/features/tournament/CupBracketSection.tsx", "frontend/src/features/tournament/LeagueStandingsTable.tsx", "frontend/src/features/tournament/TournamentDetailPage.test.tsx", "frontend/src/features/tournament/TournamentDetailPage.tsx", "frontend/src/features/tournament/TournamentPage.test.tsx", "frontend/src/features/tournament/TournamentPage.tsx", "frontend/src/features/tournament/TournamentTable.tsx", "frontend/src/lib/playerViewLinks.ts", "frontend/src/lib/queryKeys.ts"]
covered_digest: "v1:sha256:0808a8de21a26f657ba259bf2dde88c805e91fd7bcb2b3c4847668edc9900507"
behavior_unverified: 0
overrides_applied: 0
behavior_unverified_items: []
re_verification:
  previous_status: human_needed
  previous_score: 61/62
  gaps_closed:
    - "VIEW-08 edge unclassified (93-02 must_have) — independently confirmed as a plan transcription error (UI-SPEC element id `E8` mis-copied as requirement id `VIEW-08`), not an unresolved acceptance criterion. E8's own resolution (backstop) is confirmed present and byte-identical across all three token routes."
    - "IN-01 (code-review Info finding) — MatchService.findByTournamentId now 404s on an unknown tournament id, matching its three sibling token endpoints; 5 new ITs pin the fix. Independently re-run, not just evidence-on-record."
  gaps_remaining: []
  regressions: []
---

# Phase 93: Player-Facing Tournament Access Verification Report

**Phase Goal:** A player holding a valid access token can browse tournaments read-only — list,
detail, standings, matches, bracket — with no path from a match row to match detail.
**Verified:** 2026-09-12
**Status:** passed
**Re-verification:** Yes — after gap closure

## Re-Verification Summary

The prior verification (`human_needed`, 61/62) escalated exactly one item: 93-02-PLAN.md's
frontmatter must_have "VIEW-08 edge unclassified," which stated a deterministic probe "returned no
category for VIEW-08" with no acceptance criterion derivable and instructed the verifier to abstain
rather than resolve by inference. This round independently re-checked that claim against the
UI-SPEC (the probe's own accounting) rather than accepting the operator's summary, and separately
re-verified a second fix (IN-01) that landed in the same gap-closure round.

### 1. VIEW-08-vs-E8 finding — independently confirmed, not taken on trust

Read `93-UI-SPEC.md` directly (lines 282–368) rather than the SUMMARY narrative:

- The probe (`gsd-core/bin/lib/ui-consideration-probe.cjs`) ran over **8 authored UI elements,
  E1–E8** — never over requirement IDs. Its own accounting: "56 considerations — 8 categories each
  for E1–E4/E6/E7, 7 for E5 (no `long-text` cue), and **1 `unclassified` for E8**," with the
  explicit verdict "**Resolution: 56/56, none left unresolved.**" A probe that operates over
  elements cannot, by construction, "return no category for VIEW-08" — VIEW-08 is a requirement ID,
  not one of its inputs.
- The element table (line 307) names **E8 = "Invalid / expired token screen on the tournament
  routes (D-13)"**. Its resolution row (line 368): "The probe could not classify this surface —
  correctly, since it IS an error state... Resolution: reuses `PlayerDetailPage.tsx:98-115`'s exact
  structure and copy verbatim... — verification: backstop." This is resolved, not open.
- VIEW-08's actual UI surface is **E4** ("Tournament detail in token mode — standings + matches +
  bracket"), which received all 8 categories, **every one marked "✅ resolved (explicit)"** (lines
  337–344). None of E4's rows are unclassified.
- Traced the error's provenance directly with `grep -n "VIEW-08\|E8\|unclassified"` across all four
  plan files: `93-01-PLAN.md:57` and `93-04-PLAN.md:26` both correctly spell the backstop item `UI
  E8/unclassified`. Only `93-02-PLAN.md` (frontmatter line 45, and again in its `<verification>`
  block at line 444) carries the wording "the deterministic probe returned no category for
  **VIEW-08**." `93-01-PLAN.md:509` is a second, independent occurrence of the same slip in that
  plan's own verification-notes prose ("the fallback edge probe classified VIEW-08 as
  `unclassified`") — this is where the transposition first entered, even though 93-01's own
  frontmatter must_have (line 57) got it right.

**Independent conclusion: I agree with the UAT resolution.** There was never a second, unaccounted-
for VIEW-08 edge distinct from E8. E8's backstop resolution is itself independently confirmed below
(byte-identical copy, three files). The must_have is satisfied by that evidence, and the prior
verifier's escalation — while procedurally correct given what 93-02's frontmatter literally said —
was chasing a wording defect in the plan, not a gap in the shipped product. Score moves from 61/62
to **62/62**.

### 2. IN-01 fix — confirmed present and independently re-run, not evidence-on-record

- `MatchService.java:40-51` (read directly): `findByTournamentId` now calls
  `tournamentRepository.existsById(tournamentId)` and throws `404 NOT_FOUND` before querying
  matches — matching the `TournamentService.findOrThrow` pattern the three sibling endpoints use.
  Commit `986dcc2` diff confirmed the change is exactly this 7-line addition, nothing else.
- `PlayerViewControllerIT.java` (read directly, commit `986dcc2` diff): 5 new test methods —
  4 pin `404` for an unknown tournament id across all four token endpoints
  (`getTournamentDetail/Standings/Bracket/Matches`), and 1 pins the paired `200` + `[]` case for a
  real tournament with zero matches, guarding against the 404 fix over-rejecting.
- **Ran the tests myself, not just trusted the commit message:**
  - `mvn -B test -Dtest=PlayerViewControllerIT`: **34/34 pass**, `BUILD SUCCESS` (up from the
    pre-fix 29 — the 5 new cases are present and green).
  - `mvn -B verify` (full IT suite, Docker/Testcontainers): **90 IT tests, 0 failures, 0 errors,
    BUILD SUCCESS** — matches the claimed evidence exactly.
  - `grep -rl "@Disabled" backend/src/test/java`: no matches — 0 quarantined ITs, as claimed.

### 3. The three `verification: backstop` must_haves — re-confirmed with direct evidence

| Must-have | Claim | Independent check | Result |
|---|---|---|---|
| 93-01 `UI E8/unclassified` | invalid/expired token screen reuses `PlayerDetailPage`'s copy verbatim | `grep -n "This player link is invalid\|This link has expired"` across `PlayerDetailPage.tsx`, `TournamentPage.tsx`, `TournamentDetailPage.tsx` — all three carry the identical two strings | ✓ CONFIRMED |
| 93-04 `UI E6/long-text` | bracket cards' team names measured `scrollWidth == clientWidth` at 390px | `93-04-SUMMARY.md:151-152`: "Bracket cards measured `scrollWidth == clientWidth` (356 = 356) at 390px, and at 360px the team names wrap *inside* the card" — a concrete browser measurement, not a narrative claim | ✓ CONFIRMED |
| 93-04 `UI E8/unclassified` | same copy confirmed by eye in the browser pass | Same grep as row 1 plus `93-view08-detail-360.png`/`93-view09-inert-360.png` exist on disk (43–125 KB each, real screenshots, not placeholders) | ✓ CONFIRMED |

## Goal Achievement

### Observable Truths (Roadmap Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A token holder can open the tournaments list without a manager session, scoped to tournaments they played in (D-01, reversing shipped D-02) | ✓ VERIFIED | `TournamentRepository.findByPlayerSquadMembership` (JPQL join `Tournament`→`Match`→`MatchSquad`, `DISTINCT`, `ORDER BY t.createdAt DESC`) confirmed in source; `PlayerViewController.getTournaments` calls `tournamentService.findByPlayerId`; `App.tsx` routes `/tournaments` and `/tournaments/:id` outside `ProtectedRoute`; browser proof `93-view07-scoped-360.png` on disk |
| 2 | A token holder can open a tournament's detail view — standings, matches, bracket — fully read-only, no write controls | ✓ VERIFIED | Four handlers (`getTournamentDetail/Standings/Bracket/Matches`) confirmed in `PlayerViewController.java`, each with the `resolvedPlayer==null→404` check; `LeagueStandingsTable`/`CupBracketSection` gated `canWrite &&` on every write control; browser proof on disk; IN-01 404-consistency gap now closed and independently re-tested (90/90 IT, 0 failures) |
| 3 | On every surface a token user can reach, match rows do not link through to match detail | ✓ VERIFIED | `MatchTable.tsx`/`CupBracketSection.tsx` `disableNavigation` wiring confirmed at cited line numbers; `/matches/:id` stays inside `ProtectedRoute`; negative vitest assertions re-run live as part of the full 390/390 suite this round |

**Score:** 3/3 roadmap success criteria verified.

### Plan-Level Must-Haves (all four plans' frontmatter)

**62 of 62** declared truths/must-haves across 93-01..93-04 are now independently verified against
the actual source — 61 carried forward from the initial pass (re-spot-checked this round: E8 copy,
E6 measurement, IN-01 code path, IT count, frontend suite, all reproduced independently rather than
re-read from the prior report), plus the one previously-escalated item, now resolved per the
Re-Verification Summary above.

- **93-01 (VIEW-07):** All must-haves confirmed in source, as previously reported. Re-confirmed this
  round: `TournamentPage.test.tsx` still passes as part of the full re-run (390/390).
- **93-02 (VIEW-08):** All must-haves confirmed in source. The one previously-open item
  ("VIEW-08 edge unclassified") is now resolved — see Re-Verification Summary §1. IN-01 (a
  code-review Info finding scoped to this plan's endpoints) is fixed and re-tested — see §2.
- **93-03 (VIEW-09):** All must-haves confirmed in source, as previously reported.
- **93-04 (browser proof):** All must-haves confirmed, including both backstop items with concrete
  evidence — see §3 table above. Screenshots confirmed present on disk this round.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../TournamentRepository.java` | `findByPlayerSquadMembership` scoped query | ✓ VERIFIED | Unchanged since initial pass |
| `backend/.../TournamentService.java` | `findByPlayerId` delegate | ✓ VERIFIED | Unchanged since initial pass |
| `backend/.../PlayerViewController.java` | reversed `getTournaments` + four new nested GETs | ✓ VERIFIED | Unchanged since initial pass |
| `backend/.../MatchService.java` | `findByTournamentId` with 404-on-unknown-id (IN-01 fix) | ✓ VERIFIED | Read directly at lines 40-51; `existsById` guard confirmed present |
| `backend/test/.../PlayerViewControllerIT.java` | 401→cases for all 8 token endpoints, plus IN-01's 5 new not-found cases | ✓ VERIFIED | 34 cases in this class, all green (`mvn -B test -Dtest=PlayerViewControllerIT`); full suite 90 IT / 0 failures |
| `frontend/src/lib/playerViewLinks.ts` | `buildTokenHref` sole construction site | ✓ VERIFIED | Unchanged since initial pass |
| `frontend/src/features/tournament/TournamentPage.tsx` | dual-auth list page | ✓ VERIFIED | Unchanged since initial pass |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` | dual-auth detail page | ✓ VERIFIED | Unchanged since initial pass |
| `frontend/src/features/match/MatchTable.tsx` | `disableNavigation` prop | ✓ VERIFIED | Unchanged since initial pass |
| `frontend/src/features/tournament/CupBracketSection.tsx` | `disableNavigation` prop | ✓ VERIFIED | Unchanged since initial pass |
| `93-view07/08/09-*.png` | browser proof | ✓ VERIFIED | All three files confirmed present on disk (43-125 KB) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `PlayerViewInterceptor` | `PlayerViewController` handlers | `resolvedPlayer` request attribute | ✓ WIRED | Unchanged since initial pass |
| `App.tsx` routes | `TournamentPage`/`TournamentDetailPage` | standalone `<Route>`, no `ProtectedRoute` ancestor | ✓ WIRED | Unchanged since initial pass |
| `TournamentTable`/`PlayerViewHeader`/back-links | tournament routes | `buildTokenHref` | ✓ WIRED | Unchanged since initial pass |
| `TournamentDetailPage` | `MatchTable`/`CupBracketSection` | `disableNavigation={!isManager}`, `token={effectiveToken}` | ✓ WIRED | WR-01 fix (`0d7cde1`), confirmed present in both files |
| `MatchService.findByTournamentId` | `TournamentRepository.existsById` | new IN-01 404 guard | ✓ WIRED | Confirmed at `MatchService.java:45`; exercised by 5 new ITs, all green |

### Behavioral Spot-Checks (re-run this round, not evidence-on-record)

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| IN-01 404 fix + 5 new ITs | `mvn -B test -Dtest=PlayerViewControllerIT -DfailIfNoTests=false` | 34 tests, 0 failures, `BUILD SUCCESS` | ✓ PASS |
| Full backend IT suite | `mvn -B verify` | 90 IT tests, 0 failures, 0 errors, `BUILD SUCCESS` | ✓ PASS |
| Zero quarantined ITs | `grep -rl "@Disabled" backend/src/test/java` | no matches | ✓ PASS |
| Frontend lint | `npm run lint` | clean, no output | ✓ PASS |
| Frontend unit suite | `npm run test` | 41 files, **390/390** passed | ✓ PASS |
| Frontend type-check + build | `npm run build` | `tsc -b && vite build` succeeds | ✓ PASS |
| No debt markers in changed files | `grep -n "TODO\|FIXME\|XXX\|HACK\|PLACEHOLDER"` over `MatchService.java`, `PlayerViewControllerIT.java` | no matches | ✓ PASS |
| Working tree clean | `git status --porcelain` | empty | ✓ PASS |

Every number above (34, 90, 390/41, 0 `@Disabled`) was produced by running the command in this
verification pass, not copied from SUMMARY.md or the operator's evidence block — and all match the
claimed figures exactly.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| VIEW-07 | 93-01 | Player-scoped tournaments list, read-only | ✓ SATISFIED | Code + IT + browser proof |
| VIEW-08 | 93-02, 93-04 | Tournament detail read-only (standings/matches/bracket) | ✓ SATISFIED | Code + IT (now including IN-01's not-found consistency fix) + browser proof; the one previously-open edge is resolved (§1 above) |
| VIEW-09 | 93-03, 93-04 | No match-detail navigation on token-reachable surfaces | ✓ SATISFIED | Code + negative tests + browser proof |

REQUIREMENTS.md still shows all three as `[ ]` Pending — expected, since `phase.complete` has not
yet run; a workflow-ordering fact, not a gap.

### Anti-Patterns Found

None found in the phase's changed files, including the two gap-closure commits (`0d7cde1`,
`986dcc2`, `be061b9`). No `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` markers, no stub returns,
no hardcoded-empty props flowing to render.

### Human Verification Required

None. The sole item that previously routed to `human_needed` is resolved on concrete, independently
re-derived evidence (§1 above), not on operator assertion alone.

### Gaps Summary

No gaps remain. Both items from the prior round closed with evidence this verifier reproduced
independently:

1. **VIEW-08 edge unclassified** — confirmed to be a plan-authoring transcription (UI-SPEC element
   id `E8` mis-copied as requirement id `VIEW-08`), not a genuine unresolved edge. E8's actual
   resolution (backstop — reuse `PlayerDetailPage`'s invalid/expired-token copy verbatim) is
   confirmed present, byte-identical, across all three token routes.
2. **IN-01** (code-review Info finding) — `MatchService.findByTournamentId` now 404s on an unknown
   tournament id, matching its three sibling endpoints; verified via 5 new ITs, and the full 90-test
   IT suite plus the 390-test frontend suite were both re-run clean in this pass.

All 62 must-haves, all 3 roadmap success criteria, and all 3 requirements (VIEW-07/08/09) are
verified with reproducible evidence. Phase goal achieved.

---

_Verified: 2026-09-12_
_Verifier: Claude (gsd-verifier)_

---

## Fingerprint refresh — v5.0 milestone close (2026-09-14)

`covered_digest` was re-stamped at the v5.0 close. The verdict below is **unchanged**.

This phase's drift is `.planning/` bookkeeping plus the shared frontend files Phase 94 went on to
touch (`MatchTable.tsx`, `TournamentPage.tsx`, `TournamentTable.tsx` and the REQUIREMENTS/STATE
records). Phase 94 is itself verified, so no covered behavior is left unproven.

Evidence re-run before re-stamping: backend `mvn -B test` 59/59 green; frontend
`vitest run --no-file-parallelism` 42 files / 439 tests green; lint clean; build ok.
