# Phase 81: Backend Hygiene - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-08-15
**Phase:** 81-backend-hygiene
**Areas discussed:** @MockitoBean slice fallback, @MockBean regression guard, Builder guard test shape, PlayerMatchStat no-op disposition, Guard teeth-proof

---

## @MockitoBean slice fallback

| Option | Description | Selected |
|--------|-------------|----------|
| Documented fallback ladder | Ordered attempts: straight swap → supply absent beans via `@TestConfiguration` → escalate. Each rung has its own verify. A headless executor with a confirmed-plausible failure mode either stalls or improvises without this. | ✓ |
| Straight swap, escalate on red | Swap both annotations, run `mvn -B verify`. Green = done, red = stop and report. Simplest, minimal diff, but burns a full execute cycle if it fails. | |
| Restructure the slice first | Rework how `ViewerAuthorizationTest` builds its context, then swap. Most robust, largest diff, well beyond BACK-02's ask. | |

**User's choice:** Documented fallback ladder
**Notes:** Chosen against a *confirmed* risk, not a speculative one. Pre-question verification showed both `@MockBean`s target beans deliberately absent from the `@WebMvcTest` slice — the code comments at `:55-70` say so explicitly. That is precisely the condition the folded todo predicted would "bite." Recorded as D-01, with the underlying finding as D-06.

---

## @MockBean regression guard

| Option | Description | Selected |
|--------|-------------|----------|
| JUnit test in backend | Walks `backend/src`, fails on any `@MockBean`/`@SpyBean`. Lives beside the code it guards; runs in `test-backend`, the job BACK-02 names as gating deploy in both workflows. | ✓ |
| Bash assertion in `scripts/__tests__` | Matches Phase 80's enforcement style and runs in `test-scripts`. But that harness's charter is `scripts/*.sh` and CI wiring; a Java-source scan needs a README subsection plus `[D-11]`/`[D-14]` updates to stay consistent. | |
| No guard — one-time edit | Swap the two annotations only. Reintroduction surfaces as a deprecation warning but nothing fails. Leaves BACK-02 a point-in-time fact rather than an enforced property. | |

**User's choice:** JUnit test in backend
**Notes:** BACK-02's wording ("no deprecated `@MockBean` or `@SpyBean` remains **anywhere** in the backend") reads as a standing property, and this repo has strong precedent — Phase 80's `[D-07]`/`[D-11]`/`[D-13]` — for converting such claims into enforced assertions. Recorded as D-02.

---

## Builder guard test shape

| Option | Description | Selected |
|--------|-------------|----------|
| Player + PlayerMatchStat | Asserts `Player.active == true`, `Player.positions` non-null empty, `PlayerMatchStat.positionMinutes` non-null empty. All three have real teeth — remove the annotation and the assertion flips. | ✓ |
| Player only | Exactly BACK-03's literal wording. Leaves `PlayerMatchStat` audited-but-untested — the same shape `Player` was in before it drifted. | |
| All five `@Builder` entities | Broadest, but three of five would be vacuous: their initializers equal Java's primitive defaults, so assertions pass with or without the annotation. | |

**User's choice:** Player + PlayerMatchStat
**Notes:** The vacuity problem with the five-entity option was surfaced before the question was asked. `MatchEvent.ownGoal = false`, `TeamStanding.*= 0` and `PlayerMatchPositionMinute.minutes = 0` all initialize to Java's primitive defaults — assertions on them prove nothing, which is the exact anti-pattern Phase 80 spent itself eliminating. Recorded as D-03.

---

## PlayerMatchStat no-op disposition

**Resolved implicitly by the Builder guard test shape decision** — no separate question was needed once the guard's scope was set to include `positionMinutes`.

**Outcome:** No entity change. Success criterion 3 closes as *audited, already correct*; the audit's value is preserved as regression coverage rather than a bare note. Recorded as D-04.

**Notes:** Pre-question verification established that `PlayerMatchStat.positionMinutes` has carried `@Builder.Default` since the file was created (`bf91bf7`, phase 03-02). The folded todo had flagged it for audit without checking — the audit answer is "no defect." Consistent with the todo's own observation that it never appeared in the CI warnings.

---

## Guard teeth-proof

| Option | Description | Selected |
|--------|-------------|----------|
| Both, plus non-vacuity on D-02 | Apply-then-revert both guards with observed FAIL recorded in SUMMARY, and D-02 asserts it scanned ≥1 file so an empty walk fails loudly. | ✓ |
| Teeth-proof both, no extra guard | Apply-then-revert both, record observed FAILs. Skips the file-count assertion — a teeth proof against a correct path wouldn't reveal a later path breakage. | |
| Green build is sufficient | Add both guards, rely on `mvn -B verify` passing. Ships assertions whose failure behavior was never observed. | |

**User's choice:** Both, plus non-vacuity on D-02
**Notes:** The two failure modes were separated before asking: a teeth proof shows an assertion *can* fail; a non-vacuity guard shows it is actually examining something. D-02's scanner could pass trivially by walking the wrong directory and finding zero files — the `SUITE_COUNT >= 1` lesson from `ci-wiring.test.sh:122-139`. Motivated by Phase 80 shipping a guard that looked stronger than it was, caught only at `/gsd-validate-phase`. Recorded as D-05.

---

## Claude's Discretion

- Test file placement and naming (new `PlayerBuilderTest.java` vs folding into an existing file). No unit test currently covers `Player`; `PositionTest.java` is the only non-IT player test.
- How D-02's scanner walks the source tree (filesystem walk vs. classpath/reflection), provided it satisfies D-05's non-vacuity requirement.
- Plan/wave decomposition — BACK-02 and BACK-03 touch disjoint files with no ordering dependency.
- Whether the `@MockitoBean` migration lands as its own commit (the folded todo recommends it).

## Deferred Ideas

- **The Spring Boot 4 upgrade itself** — explicitly out of scope. The folded todo enumerates what a Boot 4 pass will need to check (Java baseline, Flyway/Testcontainers/Hibernate moving with the Boot parent, `SecurityConfig`/`TestSecurityConfig`). None asserted or attempted here.
- **Three todos that appear resolved by Phase 80** — exec-bit (D-12), suite wiring (plan 01), and BACKEND_URL/VITE_API_URL naming (D-13). Assessed during discussion but not exhaustively verified; flagged as cleanup candidates before milestone close.

## Questions Not Asked

Two candidate questions were closed by verification instead of consuming a turn:

- **Reset behavior between test methods** (flagged by the folded todo as "worth verifying, not assuming") — moot. Neither mock is stubbed or verified anywhere across the file's 15 `@Test` methods; they exist purely so the context can load. Recorded as D-07.
- **Is BACK-03 a live bug or hygiene?** — hygiene. `Player.builder()` has exactly three call sites; the only production one (`PlayerService.java:40`) sets both fields explicitly. Recorded as D-08.
