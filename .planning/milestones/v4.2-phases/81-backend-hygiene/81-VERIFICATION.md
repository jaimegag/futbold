---
phase: 81-backend-hygiene
verified: 2026-08-15T17:24:00+02:00
status: passed
score: 3/3 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 81: Backend Hygiene Verification Report

**Phase Goal:** `test-backend` no longer depends on a deprecated Spring test annotation that a future
Spring Boot 4 bump would break, and Lombok's builder can no longer silently diverge from the entity's
real field defaults.

**Verified:** 2026-08-15T17:24:00+02:00
**Status:** passed
**Re-verification:** No — initial verification

## Method

This verification did not trust SUMMARY.md narration. Every load-bearing claim was independently
reproduced against the live codebase in this session:

- Ran `cd backend && mvn --batch-mode verify` myself — **59/59 tests, BUILD SUCCESS**, matching the
  orchestrator-provided fact and both SUMMARYs exactly (class list, per-class counts).
- Ran `grep -rn --include='*.java' '@MockBean\|@SpyBean' backend/src` myself — **zero hits**.
- Ran `mvn -B test -Dtest=AggregateStatsControllerIT` myself (Docker confirmed up) — **4/4 pass**.
- **Reproduced D-05's Teeth Proof A myself** (not just read the SUMMARY): mechanically stripped the
  `@Builder.Default` line above `Player.active`, ran `PlayerBuilderDefaultsTest`, and observed the
  identical FAIL (`playerBuilder_defaultsActiveToTrue` / "Expecting value to be true but was false"
  at line 27) reported in 81-02-SUMMARY.md. Restored via `git checkout` and confirmed
  `git diff --exit-code` clean and `grep -c '@Builder.Default' Player.java` = 2, then re-ran the test
  green. This is genuine, observed, reproduced evidence — not a fabricated or merely-plausible claim.
- Confirmed `bf91bf7` (the file-creation commit for `PlayerMatchStat.java`, never touched since) already
  contains `@Builder.Default` on `positionMinutes` — independently substantiates the D-04 audit claim.
- Confirmed all three phase commits (`85b53b9`, `f25e8fd`, `0a694ba`) exist and their diffs match what
  the SUMMARYs describe (`git show --stat`).
- Confirmed `test-backend` in both `.github/workflows/ci-cloudrun.yml` and `ci-railway.yml` runs
  `mvn --batch-mode verify` — the exact command Surefire auto-discovers both new `*Test.java` classes
  under, with no pom.xml change (`git diff --exit-code backend/pom.xml` — no uncommitted change; the
  three phase commits also carry zero pom.xml diff per `git show --stat` above).
- Scanned all four touched/created files for debt markers (`TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/
  `PLACEHOLDER`) — zero hits.

## Goal Achievement

### Observable Truths (ROADMAP Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `ViewerAuthorizationTest` uses `@MockitoBean`; repo-wide search for `@MockBean`/`@SpyBean` in backend returns zero hits | ✓ VERIFIED | `ViewerAuthorizationTest.java:12,61,69` uses `org.springframework.test.context.bean.override.mockito.MockitoBean`; independently re-ran `grep -rn --include='*.java' '@MockBean\|@SpyBean' backend/src` → 0 hits. All 14 real `@Test` methods present and passing (verified live: `Tests run: 14, Failures: 0`). |
| 2 | `Player.builder()...build()` produces `active = true` and a non-null empty `positions` set, locked by a test that fails if `@Builder.Default` is removed | ✓ VERIFIED | `Player.java:28,35` carries exactly 2 `@Builder.Default` annotations (on `positions` and `active`). `PlayerBuilderDefaultsTest` asserts both; independently reproduced the teeth proof for `active` (stripped annotation → observed the exact SUMMARY-recorded FAIL → restored byte-clean → re-confirmed green). Adjacency case (`.active(false)` and explicit `.positions(...)` still winning) is covered by `playerBuilder_explicitValuesOverrideDefaults` and passed in the live 4/4 run — this is not merely claimed, it executes as part of every `mvn verify`. |
| 3 | `PlayerMatchStat.positionMinutes` has been audited for the same defect and fixed if present | ✓ VERIFIED | Audited and found already-correct: `git show bf91bf7:.../PlayerMatchStat.java` (the file's creation commit, phase 03-02) already shows `@Builder.Default` directly above `positionMinutes` at line 46-47, and `git log --follow` shows no commit has touched this file since. Zero diff is therefore the correct outcome, not an unaudited gap — and the audit's finding is held as regression coverage (`playerMatchStatBuilder_defaultsPositionMinutesToNonNullEmptyList`, passing) rather than a bare claim. This legitimately satisfies "audited ... and fixed if it was present" — the conditional fixes 0 cases because 0 were needed, and that "0" is independently confirmed via git history, not just asserted. |

**Score:** 3/3 truths verified.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java` | Migrated to `@MockitoBean`, all 14 assertions intact | ✓ VERIFIED | Read in full. Import at line 12, annotations at 61/69. 14 real `@Test` methods (frontmatter's "15" count is a stray `@TestPropertySource` grep artifact, correctly caught and explained in 81-01-SUMMARY.md). No `@Disabled`/`@Ignore`/`assumeTrue` anywhere. |
| `backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java` | Exclusion-free standing-property scanner, ≥50 lines | ✓ VERIFIED | 126 lines. Two test methods present and passing (`Tests run: 2, Failures: 0`). Non-vacuity assertion (`hasSizeGreaterThanOrEqualTo(1)`, line 57) independently confirmed to textually precede the absence assertion (`isEmpty()`, line 75) via the plan's own `awk` check, reproduced live. `grep -c 'exclude\|skip\|@Disabled\|assumeTrue\|getProperty\|getenv'` on the file returns 0 — no exclusion surface. |
| `backend/src/main/java/com/futbold/player/Player.java` | `@Builder.Default` on `positions` and `active` | ✓ VERIFIED | Exactly 2 occurrences, on the two correct fields, mirroring `PlayerMatchStat.java`'s placement. |
| `backend/src/test/java/com/futbold/player/PlayerBuilderDefaultsTest.java` | Guard test, ≥40 lines, exactly 3 non-vacuous properties + override guard | ✓ VERIFIED | 67 lines, 4 test methods. Covers exactly `Player.active`, `Player.positions`, `PlayerMatchStat.positionMinutes`, plus the explicit-override guard — no assertion on `MatchEvent.ownGoal`, `TeamStanding.*`, or `PlayerMatchPositionMinute.minutes` (confirmed by reading the file; those three are absent). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `NoDeprecatedMockAnnotationsTest.java` | `backend/src` | `Files.walk` over resolved source root | ✓ WIRED | `Files.walk` used at line 119; `resolveSourceRoot()` resolves `src` or `backend/src` with no override surface (no system property/env var read). |
| `.github/workflows/ci-cloudrun.yml` / `ci-railway.yml` | `NoDeprecatedMockAnnotationsTest.java` | `test-backend` job runs `mvn --batch-mode verify` | ✓ WIRED | Confirmed both workflow files run exactly `mvn --batch-mode verify` in the `test-backend` job (line 21 in both); Surefire's default `*Test.java` include picked up the new class with zero pom.xml change, confirmed live in this session's `mvn verify` run (`Running com.futbold.hygiene.NoDeprecatedMockAnnotationsTest`). |
| `PlayerBuilderDefaultsTest.java` | `Player.java` | direct `Player.builder().build()` | ✓ WIRED | No Spring context; direct invocation confirmed by reading the file. |
| `PlayerBuilderDefaultsTest.java` | `PlayerMatchStat.java` | direct `PlayerMatchStat.builder().build()` | ✓ WIRED | Same pattern, confirmed. |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| BACK-02 | 81-01 | `ViewerAuthorizationTest` off deprecated `@MockBean`, standing-property guard | ✓ SATISFIED | Truth 1 above; REQUIREMENTS.md line 82 marked `[x]`. |
| BACK-03 | 81-02 | `Player.builder()` honours field defaults, `PlayerMatchStat` audited | ✓ SATISFIED | Truths 2–3 above; REQUIREMENTS.md line 86 marked `[x]`. |

No orphaned requirements — REQUIREMENTS.md's Phase 81 mapping (lines 188-189) lists exactly BACK-02
and BACK-03, matching both plans' declared `requirements` frontmatter.

### Anti-Patterns Found

None. Scanned all four created/modified files
(`ViewerAuthorizationTest.java`, `NoDeprecatedMockAnnotationsTest.java`, `PlayerBuilderDefaultsTest.java`,
`Player.java`) for `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` — zero hits. No empty implementations,
no hardcoded-empty stub patterns (this phase adds only entity annotations and test files, no
data-flow components).

### Behavioral Spot-Checks / Probe Execution

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full backend build gate | `mvn --batch-mode verify` (run once, live) | 59/59 tests, BUILD SUCCESS | ✓ PASS |
| Zero deprecated mock annotations repo-wide | `grep -rn '@MockBean\|@SpyBean' backend/src` | 0 hits | ✓ PASS |
| Testcontainers IT affected by builder default change | `mvn -B test -Dtest=AggregateStatsControllerIT` | 4/4 pass | ✓ PASS |
| D-05 teeth proof (active) reproduced live | strip annotation → run `PlayerBuilderDefaultsTest` → restore | FAIL observed matching SUMMARY verbatim, then restored green | ✓ PASS |
| D-05 non-vacuity ordering | `awk` scoped grep per plan's own acceptance criterion | size-check assertion precedes absence assertion | ✓ PASS |

No probe scripts (`scripts/*/tests/probe-*.sh`) apply to this phase — it is backend-only Java/Maven
work with no migration/CLI tooling surface.

### Human Verification Required

None. Every must-have in this phase is either a direct code-presence/wiring fact (grep/read) or a
runtime assertion independently reproduced live in this session (`mvn` runs, teeth-proof
reproduction). No visual, real-time, or external-service behavior is involved.

### Gaps Summary

No gaps. All three ROADMAP success criteria are verified with direct, reproduced evidence — not
merely the SUMMARY narrative. The one nuance worth flagging explicitly (not a gap): criterion 3's
"audited ... and fixed if it was present" phrasing is satisfied via a *conditional that evaluated to
false* (the defect was not present, confirmed via `git blame`/`git log --follow` back to the file's
creation commit `bf91bf7`), and that conclusion is backed by a regression test
(`playerMatchStatBuilder_defaultsPositionMinutesToNonNullEmptyList`) rather than resting on the audit
claim alone.

**Note (out of scope for this verification, not a phase-81 defect):** ROADMAP.md's Phase 81 line
(line 64) is still unchecked (`[ ]`). Per this project's CLAUDE.md ("Phase completion is NOT
automatic"), that checkbox flip is a separate deterministic step (`gsd_run query phase.complete 81`)
that the orchestrator/user runs after this verification passes — not something this verification
agent performs.

---

_Verified: 2026-08-15T17:24:00+02:00_
_Verifier: Claude (gsd-verifier)_
