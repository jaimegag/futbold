---
phase: 144-token-tournament-scope-pom-project-info
verified: 2026-11-28T13:33:00Z
status: passed
score: 20/21 must-haves verified
covered_files:
  - .planning/milestones/v6.5-phases/144-token-tournament-scope-pom-project-info/144-01-PLAN.md
  - .planning/milestones/v6.5-phases/144-token-tournament-scope-pom-project-info/144-01-SUMMARY.md
  - .planning/milestones/v6.5-phases/144-token-tournament-scope-pom-project-info/144-02-PLAN.md
  - .planning/milestones/v6.5-phases/144-token-tournament-scope-pom-project-info/144-02-SUMMARY.md
  - backend/pom.xml
  - backend/src/main/java/com/futbold/match/MatchService.java
  - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
  - backend/src/main/java/com/futbold/stats/StatsService.java
  - backend/src/main/java/com/futbold/tournament/TournamentRepository.java
  - backend/src/main/java/com/futbold/tournament/TournamentService.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
covered_digest: "v4:sha256:b2890ac412ba010ed94fec0c399243fdc10bfb66658d0bf1bcd9d2979271fca6"
covered_files_note: "The make-public todo (.planning/todos/pending/2026-11-05-make-repo-public-with-license.md), which plan 144-02 edited, is deliberately left out of the digest: later work (steps 3 to 5, and re-acknowledging it at the v6.5 close) edits it, which would stale this report with no change to this phase's code. Its step 6 state is evidenced in the report body. REQUIREMENTS.md, ROADMAP.md and STATE.md are excluded per CLAUDE.md. After the v6.5 milestone archive (2026-11-29) these paths were repointed from .planning/phases/ to .planning/milestones/v6.5-phases/ and re-fingerprinted; every covered file is byte-identical to its blob at the commit that wrote the previous digest (094be9c3)."
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Concurrency edge (plan 144-01 truth, verification: backstop). Read PlayerViewController's five token tournament handlers and TournamentService.requirePlayerInTournament, and decide whether the stated property holds: the membership check and the delegated read are separate read-only statements, a squad edit landing between them affects at most one in-flight request, and no endpoint in the group writes."
    expected: "Accept: the handlers call requirePlayerInTournament (one read-only exists query) and then one read-only service call; nothing in the group writes. The only race is a manager deleting the tournament between the two reads, which the existing existsById guards in MatchService/StatsService and findOrThrow turn into the D-01 404."
    why_human: "Truth is tagged verification: backstop (non-inferable). No test exercises an interleaved squad edit, and presence and wiring never qualify as evidence for a backstop truth. Verifier's non-authoritative reading: holds."
  - test: "Prohibition (judgment, plan 144-01): MUST NOT let any token tournament refusal disclose whether a tournament the player is not in exists, or name the player, the tournament or its teams."
    expected: "Accept: tokenTournamentReads_playerHasNoSquadRow_return404LikeAnUnknownId asserts the out-of-scope id and MISSING_TOURNAMENT_ID both return exactly 404 with body equal to {error: 'Tournament not found'} on all five endpoints; the check runs before the LEAGUE/CUP format 400s."
    why_human: "Judgment-tier prohibition; needs explicit human resolution. Verifier's non-authoritative LLM-judge verdict: not violated."
  - test: "Prohibition (judgment, plan 144-01): MUST NOT widen what a token holder receives from the five token tournament endpoints."
    expected: "Accept: no *Dto.java under backend/src/main changed since e5d6ac7d, and getTournamentTopPerformers_validToken_returnsOnlyScorersAndAssistersWithFourFields asserts every row's key set equals {playerId, playerName, goals, assists}."
    why_human: "Judgment-tier prohibition; needs explicit human resolution. Verifier's non-authoritative LLM-judge verdict: not violated."
  - test: "Prohibition (judgment, plan 144-02): MUST NOT publish in backend/pom.xml any maintainer contact or affiliation detail beyond id and name, nor any team name, player name or GCP identifier."
    expected: "Accept: the pom diff since e5d6ac7d adds only <url>, one <developer> with <id>jaimegag</id> and <name>Jaime Gonzalez Aguilar</name>, and <scm> with three github.com/jaimegag/futbold values; the effective POM's <organization> is absent and <issueManagement> is empty."
    why_human: "Judgment-tier prohibition; needs explicit human resolution. Verifier's non-authoritative LLM-judge verdict: not violated."
---

# Phase 144: Token Tournament Scope & POM Project Info Verification Report

**Phase Goal:** A token holder can read a tournament's detail, standings, bracket, matches and top performers only for tournaments their player has a squad row in, and the backend POM credits this project and its maintainer instead of Spring Boot.
**Verified:** 2026-11-28T13:33:00Z
**Status:** human_needed (all automated checks pass; one backstop truth and three judgment-tier prohibitions need a human decision by rule, each with a non-authoritative "holds" verdict below)
**Re-verification:** No, initial verification

## Goal Achievement

### Observable Truths

Roadmap success criteria first (rows 1 to 5), then plan-level truths that add detail.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: no squad row means 404 on all five token tournament endpoints (VIEW-21) | VERIFIED | `PlayerViewController.java` lines 146, 157, 168, 182, 196 call `tournamentService.requirePlayerInTournament(player.getId(), tournamentId)` before the delegate. `tokenTournamentReads_playerHasNoSquadRow_return404LikeAnUnknownId` walks all five URLs. Re-run by the verifier: PlayerViewControllerIT 44/0/0/0. |
| 2 | SC2: with a squad row all five answer 200, `/matches` returns every match including ones the player missed (D-09) | VERIFIED | 200 tests with `seedSquadRow`: detail (l.573), standings LEAGUE (l.620), bracket CUP (l.667), matches (l.714), top performers (l.1014, 1062, 1094). `getTournamentDetailAndMatches_ownTournament_...` asserts 4 matches, opponents including Rival A and Rival B, which carry no squad row. |
| 3 | SC3: manager endpoints unchanged | VERIFIED | `git diff --quiet e5d6ac7d HEAD` is clean for TournamentController, MatchController, AggregateStatsController, SecurityConfig, PlayerViewInterceptor and config/. `managerTournamentReads_playerHasNoSquadRow_stillReturn200` gets 200 from detail, standings, bracket, `/api/matches` and `/api/stats?tournamentIds=` while the token read on the same tournament gets 404. |
| 4 | SC4: the effective POM shows the project's own url, scm and developers, maintainer Jaime Gonzalez Aguilar, with no Spring entry (LIC-4) | VERIFIED | The verifier ran `mvn -B help:effective-pom`: url `https://github.com/jaimegag/futbold`; developer `{id: jaimegag, name: Jaime Gonzalez Aguilar}`; scm url, connection and developerConnection all point at jaimegag/futbold; a grep for "spring" in those blocks finds nothing. |
| 5 | SC5: `failsafe-binding.test.sh` green; make-public step 6 done, steps 3 to 5 open | VERIFIED | The verifier ran it: `Results: 31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===`. In the todo, "Done in Phase" appears only under steps 1, 2 and 6 (lines 26, 32, 53). The Status line (l.17) names Phase 144. The file is still in `pending/`. |
| 6 | D-01: the out-of-scope 404 is the same status and body as the unknown-id 404 | VERIFIED | `assertTournamentNotFound` checks `Map.of("error","Tournament not found")` exactly. It is applied to both the out-of-scope id and `MISSING_TOURNAMENT_ID` on all five endpoints. A shared `TOURNAMENT_NOT_FOUND` constant is used by both `requirePlayerInTournament` and `findOrThrow`. |
| 7 | D-02: membership means a match_squads row only, over the list query's join; a stat row or a teammate's squad row grants nothing | VERIFIED | `existsPlayerSquadMembership` uses the same Tournament, Match, MatchSquad join and `ms.player.id` predicate as `findByPlayerSquadMembership`. The out-of-scope fixture includes a stat row for the player and a teammate squad row. |
| 8 | Adjacency: squad rows in two or more matches still answer 200 | VERIFIED | The own-tournament test calls `seedSquadRow` twice and gets 200. The query is `COUNT > 0`. |
| 9 | The list and the detail reads agree | VERIFIED | Both directions are asserted: the out-of-scope id is absent from `/api/player/{token}/tournaments`, and the in-scope id is present. |
| 10 | Empty edge: a zero-match tournament gets 404 on all five; an own goalless tournament gets `/top-performers` 200 with `[]` | VERIFIED | `tokenTournamentReads_tournamentWithNoMatches_return404OnAllFive` and `getTournamentTopPerformers_ownTournamentWithNoGoalsOrAssists_returns200AndEmptyList` |
| 11 | Check order: an out-of-scope LEAGUE `/bracket` and CUP `/standings` answer 404, never 400 | VERIFIED | The LEAGUE fixture runs through all five reads in row 6's test, and the CUP fixture in row 10's test. The check sits before the service call in all five handlers. |
| 12 | Ordering edge: in-scope response bodies and order are unchanged; match/ and stats/ are byte-identical to e5d6ac7d | VERIFIED (with noted deviation) | Literally false since review fix `46a080d4`, which reworded comments in `MatchService.java` and `StatsService.java` (IN-01). Every changed line under match/ and stats/ is a `//` comment, so the executable code is identical and the stated outcome (same bodies, same order) holds. MatchRepository and the DTOs are unchanged. |
| 13 | Concurrency edge (verification: backstop) | insufficient_spec, routed to human | No test exercises an interleaved squad edit. By rule, presence and wiring cannot verify a backstop truth. The verifier's reading is that it holds; see Human Verification item 1. |
| 14 | No frontend change, no migration, V19 free | VERIFIED | `git diff --quiet e5d6ac7d HEAD -- frontend backend/src/main/resources/db/migration` is clean. `TournamentDetailPage.tsx` l.174-184 has the not-found branch. |
| 15 | Effective POM url is exactly `https://github.com/jaimegag/futbold`, with no `/futbold` suffix | VERIFIED | effective-pom output (row 4) |
| 16 | Exactly one developer, children only id and name | VERIFIED | yq over the effective POM shows only `id` and `name` |
| 17 | scm has exactly three children and no `<tag>` | VERIFIED | yq shows exactly connection, developerConnection and url |
| 18 | No Spring Boot parent entry in url, scm or developers | VERIFIED | grep shows no "spring" in those blocks; `<issueManagement>` is empty and `<organization>` is absent |
| 19 | The pom changed by added lines only, all outside `<build>`, and the Failsafe guard is green | VERIFIED | `git diff e5d6ac7d HEAD -- backend/pom.xml` is 14 `+` lines with no `-`, in the project-info area above `<properties>`. Guard result as in row 5. |
| 20 | Todo step 6 "Done in Phase 144", steps 3 to 5 untouched, Status names 144, the file stays in `pending/` | VERIFIED | Same evidence as row 5 |
| 21 | Full `mvn -B verify` passes over the unit suite and all 11 ITs, with PlayerViewControllerIT at 44 | VERIFIED | `backend/target/failsafe-reports/` holds 11 IT reports from the 14:21-14:22 full run, summing to 129 tests, all `Failures: 0, Errors: 0`. The verifier re-ran PlayerViewControllerIT after the review fixes: 44/0, BUILD SUCCESS. The review fix touched only comments in main code plus the IT. |

**Score:** 20/21 truths verified (0 present but behavior-unverified; 1 backstop truth abstained and routed to human)

### Prohibitions (ADR-550)

| Prohibition | Tier | Disposition | Non-authoritative verdict |
|-------------|------|-------------|---------------------------|
| A refusal must not disclose existence, or name the player, tournament or teams | judgment | flagged for human review | not violated: the body equals the exact constant on both paths |
| A token response must not gain fields | judgment | flagged for human review | not violated: DTOs unchanged; the top-performers key set is asserted to be exactly four fields |
| The pom must not publish contact detail beyond id and name, nor scrubbed names or GCP ids | judgment | flagged for human review | not violated: the pom diff and the effective POM were inspected |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/tournament/TournamentRepository.java` | `boolean existsPlayerSquadMembership(` | VERIFIED | JPQL `CASE WHEN COUNT(ms) > 0`, used by TournamentService |
| `backend/src/main/java/com/futbold/tournament/TournamentService.java` | `public void requirePlayerInTournament(Long playerId, Long tournamentId)` | VERIFIED | throws `ResponseStatusException(NOT_FOUND, TOURNAMENT_NOT_FOUND)` |
| `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` | the scoped call in five handlers | VERIFIED | 5 call sites, each after the WR-02 null check and before the delegate |
| `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` | the both-direction test | VERIFIED | 44 `@Test` methods, all green |
| `backend/pom.xml` | the developerConnection line | VERIFIED | present once |
| `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md` | "Done in Phase 144" | VERIFIED | l.53 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| PlayerViewController | TournamentService | `requirePlayerInTournament(player.getId(), tournamentId)` | WIRED | 5 occurrences in the 5 token handlers |
| TournamentService | TournamentRepository | `existsPlayerSquadMembership(playerId, tournamentId)` | WIRED | a false result throws the 404 |
| backend/pom.xml | failsafe-binding.test.sh | yq reads artifactId and build.plugins only | WIRED | the guard ran green on the edited pom |

### Data-Flow Trace (Level 4)

Not applicable. The phase adds an access gate in front of existing reads; no new rendered data.
The gate's input (`player.getId()`) comes from the interceptor-resolved player and its decision
from a real JPQL query against match_squads. Both are exercised by the Testcontainers IT against
Postgres.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| VIEW-21, both directions plus the manager contrast | `mvn -B -f backend/pom.xml verify -Dtest=none -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=PlayerViewControllerIT` | `Tests run: 44, Failures: 0, Errors: 0, Skipped: 0`, BUILD SUCCESS | PASS |
| LIC-4 effective POM | `mvn -B -q help:effective-pom -Doutput=<scratch>` + yq | url, developer and scm as declared; no spring | PASS |
| Failsafe binding guard | `bash scripts/__tests__/failsafe-binding.test.sh` | 31 passed, 0 failed | PASS |
| Full IT set (existing reports) | `grep "Tests run" backend/target/failsafe-reports/*.txt` | 11 reports, 129 tests, 0 failures or errors | PASS |

### Probe Execution

Not applicable. The phase declares no probes and is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| VIEW-21 | 144-01 | Token tournament reads return 404 outside the player's squad tournaments; own tournaments unchanged, including all matches (D-09); manager unchanged | SATISFIED | Truths 1-3 and 6-14 |
| LIC-4 | 144-02 | The effective POM shows the project's own url, scm and developers; failsafe guard green; make-public step 6 done | SATISFIED | Truths 4, 5 and 15-21 |

No orphaned requirements: REQUIREMENTS.md maps exactly VIEW-21 and LIC-4 to Phase 144, and both are
claimed by a plan.

### Anti-Patterns Found

No TBD/FIXME/XXX/TODO markers in the modified main files or the pom. There are no stubs: every new
method has a real query or throw path. The review's three Info findings (stale prose) were fixed in
`46a080d4` and the disposition shows 3/3 fixed. Spot-checked: the `MatchService`/`StatsService`
comments now describe the delete-race role, the IT header says "five", and the fixture is
"Goalless Top Performers".

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `144-01-PLAN.md` truth "Ordering edge" | frontmatter | Claims match/ and stats/ are byte-identical to e5d6ac7d; the review fix later changed comments only | Info | No behavior impact; the plan is a historical record, so no fix is needed |

### Human Verification Required

#### 1. Concurrency edge (backstop truth)

**Test:** Read the five token handlers and `requirePlayerInTournament`, and confirm the check and the read are separate read-only statements and that nothing in the group writes.
**Expected:** Holds. The only race is a tournament deleted between the two reads, and the existing `existsById` guards and `findOrThrow` answer it with the D-01 404.
**Why human:** The truth is tagged `verification: backstop`. No test exercises an interleaved squad edit, and presence and wiring cannot verify it.

#### 2. Prohibition: a refusal discloses nothing

**Test:** Review `assertAllFiveTokenReadsNotFound` and its use in `tokenTournamentReads_playerHasNoSquadRow_return404LikeAnUnknownId`.
**Expected:** The out-of-scope id and the missing id get an identical 404 and body.
**Why human:** Judgment-tier prohibition (ADR-550 D4).

#### 3. Prohibition: no widened token response

**Test:** Confirm no DTO changed and the top-performers rows stay four fields.
**Expected:** `git diff e5d6ac7d HEAD -- 'backend/src/main/**/*Dto.java'` is empty; the four-field assertion is green.
**Why human:** Judgment-tier prohibition.

#### 4. Prohibition: no extra maintainer detail in the pom

**Test:** Read `backend/pom.xml` lines 21-41.
**Expected:** Only url, a developer id and name, and scm, all pointing at github.com/jaimegag/futbold.
**Why human:** Judgment-tier prohibition.

### Gaps Summary

No gaps. Both requirements are delivered and wired in the codebase, and the verifier's own runs
confirm them (IT 44/0, effective POM, Failsafe guard 31/0, all 11 IT reports green). The status is
`human_needed` only because of the gate rules: one backstop truth and three judgment-tier
prohibitions need explicit human sign-off. The verifier's non-authoritative verdict on all four
is "holds / not violated". One wording deviation was noted (truth 12's "byte-identical" claim was
broken by comment-only review fixes). It has no behavioral effect.

---

_Verified: 2026-11-28T13:33:00Z_
_Verifier: Claude (gsd-verifier)_
