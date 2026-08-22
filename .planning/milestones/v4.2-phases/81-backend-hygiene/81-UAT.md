---
status: complete
phase: 81-backend-hygiene
source: [81-01-SUMMARY.md, 81-02-SUMMARY.md]
started: 2026-08-15T16:26:18Z
updated: 2026-08-17T11:13:37Z
---

## Current Test

[testing complete]

## Tests

### 1. ViewerAuthorizationTest migrated to @MockitoBean
expected: ViewerAuthorizationTest uses @MockitoBean from spring-test; no deprecated @MockBean/@SpyBean remains anywhere in the backend
result: pass
source: automated
coverage_id: D1
plan: 81-01
covered_by: "mvn --batch-mode test -Dtest=ViewerAuthorizationTest (14 tests, 0 failures); mvn --batch-mode verify (55 tests, 0 failures, pom.xml unchanged)"

### 2. NoDeprecatedMockAnnotationsTest enforces the standing property
expected: A source scanner walks backend/src with zero exclusions and fails if @MockBean/@SpyBean or the deprecated package import reappears
result: pass
source: automated
coverage_id: D2
plan: 81-01
covered_by: "mvn --batch-mode test -Dtest=NoDeprecatedMockAnnotationsTest (2 tests, 0 failures); teeth proof — token reintroduced at ViewerAuthorizationTest.java:61, observed FAIL, reverted clean"

### 3. Player builder defaults are correct and locked
expected: Player.builder().build() produces active=true and a non-null empty positions set, guarded by a test that fails if either @Builder.Default is removed
result: pass
source: automated
coverage_id: D1
plan: 81-02
covered_by: "mvn --batch-mode test -Dtest=PlayerBuilderDefaultsTest (4 tests, 0 failures); two teeth proofs (active, positions) each observed FAIL and reverted clean"

### 4. PlayerMatchStat audit closed as already-correct
expected: PlayerMatchStat.positionMinutes audited for the same silently-discarded-initializer defect; found already correct, zero entity diff, covered by a regression assertion
result: pass
source: automated
coverage_id: D2
plan: 81-02
covered_by: "playerMatchStatBuilder_defaultsPositionMinutesToNonNullEmptyList passes; git diff confirms zero change to PlayerMatchStat.java"

### 5. Existing IT call sites survive the behavior change
expected: The two AggregateStatsControllerIT call sites (:124, :131) that omit .active(...) still pass after the persisted value flips from false to true
result: pass
source: automated
coverage_id: D3
plan: 81-02
covered_by: "mvn --batch-mode test -Dtest=AggregateStatsControllerIT (4 tests, 0 failures, Docker-backed)"

### 6. Confirmation of auto-covered deliverables
expected: All 5 deliverables are deterministically covered; confirm acceptance
result: pass
source: human
note: "Single confirmation checkpoint per the all_auto_covered path — not a re-test of items 1-5."
confirmed_at: 2026-08-17T11:13:37Z

## Summary

total: 6
passed: 6
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none yet]

## Orchestrator Verification Notes

Independently re-run this session (not transcribed from the SUMMARYs):

- `mvn --batch-mode verify` → exit 0, 59 tests, 0 failures, 10 classes including both new ones.
  Count reconciles: 53 pre-phase baseline → 55 after 81-01 (+2 scanner) → 59 after 81-02 (+4 guard).
- `mvn -B test -Dtest=AggregateStatsControllerIT` → exit 0, 4/4 (Docker server 29.3.1 confirmed reachable first).
- `grep -rn --include='*.java' '@MockBean\|@SpyBean' backend/src` → zero hits.
- `Player.java` carries exactly 2 `@Builder.Default` (`:28`, `:35`); `PlayerMatchStat.java` zero diff.
- Regression gate: 8 prior-phase bash suites, 350 assertions, 0 failures — Phase 80's `[D-14]` pins hold at 48.
- The gsd-verifier independently reproduced the D-05 teeth proof and obtained failure text byte-identical
  to what the executor recorded, confirming the proofs were observed rather than narrated.

**Known limitation on this evidence (carried forward, not a Phase 81 defect):** `mvn verify` runs
**zero** `*IT.java` on this pom — no Failsafe binding; the effective POM inherits Failsafe only inside
`<pluginManagement>`, and Surefire has no `<includes>` so its defaults match no `*IT`. Item 5 above is
therefore evidence only because the IT was invoked **explicitly**, not because CI would catch a
regression there. CLAUDE.md currently claims the opposite.
