---
phase: 81
slug: backend-hygiene
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: 2026-08-17
---

# Phase 81 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Register authored at plan time across both PLANs (`register_authored_at_plan_time: true`).
Audited at ASVS L1 with `block_on: high`. Neither SUMMARY raised a `## Threat Flags` section, so
there is no executor-surfaced attack surface to reconcile beyond the declared register.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| repo source tree → `test-backend` CI job → `deploy` | Both workflows gate `deploy` on `test-backend`. A test change that silently reduces assertion strength weakens a deploy gate with no visible failure. | test assertions, gate strength |
| filesystem → scanner test → CI log output | The scanner reads arbitrary source files under `backend/src` and emits failure text into a public CI log. | source paths, possibly file content |
| `Player` entity defaults → JPA persistence → `players` table | `Player` is a production JPA entity; a change to what its builder emits crosses into persisted state for any caller that does not set the field explicitly. | persisted row state |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-81-01 | Tampering | `ViewerAuthorizationTest.java` — the only guard on VIEWER write-blocking against the real `SecurityConfig` | high | mitigate | Migration proven non-weakening: the phase's entire diff to this file is **3 lines** (`git show 85b53b9 --numstat` → `3 3`) — the import plus two annotation sites. All 14 `@Test` methods byte-identical; zero `@Disabled`/`@Ignore`/`assumeTrue`; live `Tests run: 14, Failures: 0, Errors: 0, Skipped: 0`. See R-81-01 for the pin-text correction and V-81-R1 for the residual. | closed |
| T-81-02 | Repudiation | `NoDeprecatedMockAnnotationsTest` standing-property guard | medium | mitigate | Non-vacuity assertion `hasSizeGreaterThanOrEqualTo(1)` at `:55-57` textually precedes the absence assertion at `:72-75`; `scanner_examinesBothSourceTreesWithNoExclusions` (`:78-94`) proves both `src/main` and `src/test` are scanned with zero exclusions. Teeth proof reproduced independently by gsd-verifier with byte-identical FAIL text. See WR-01 note below. | closed |
| T-81-03 | Information disclosure | scanner failure output written to a public CI log | low | mitigate | `NoDeprecatedMockAnnotationsTest.java:66` builds the violation string from `relativize(file) + ":" + lineNumber + " -> " + token` only. No `readAllLines` content is ever appended, so a failure cannot spill source into a CI log. | closed |
| T-81-04 | Tampering | `Player.java` builder defaults reaching persisted state | medium | mitigate | The change flips what `AggregateStatsControllerIT:124,131` persist for `active` (`false` → `true`); that class was invoked **explicitly** (`-Dtest=AggregateStatsControllerIT`, Docker-backed) → 4/4 pass. Sole production call site `PlayerService.java:40` sets both fields explicitly, so no production path changes. | closed |
| T-81-05 | Tampering | explicit builder values vs. the new default | medium | mitigate | `playerBuilder_explicitValuesOverrideDefaults` (`PlayerBuilderDefaultsTest.java:55-66`) asserts `.active(false)` and an explicit `positions` set both survive `build()` — a default that clobbered an explicit value would silently reactivate a deactivated player. | closed |
| T-81-06 | Repudiation | `PlayerBuilderDefaultsTest` as a standing guard | medium | mitigate | Guard confined to the three properties that actually flip (D-03); each annotation removed separately with **observed** red recorded. `MatchEvent`/`TeamStanding`/`PlayerMatchPositionMinute` deliberately excluded — their initializers equal Java's primitive defaults, so assertions on them would pass with or without the annotation. Zero diff to those packages confirmed. | closed |
| T-81-SC | Tampering | npm/pip/cargo/maven installs | low | accept | See R-81-02. `git diff --exit-code 85b53b9^..HEAD -- backend/pom.xml` → exit 0, zero diff. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

**WR-01 (code review) — materiality assessed, non-blocking.** `81-REVIEW.md` correctly notes that the
primary scanning test alone proves only "≥1 file examined," while the stronger "cannot be silently
narrowed" property lives in the sibling method. T-81-02's declared mitigation credits *both* methods
together, and every invocation path this phase relies on (`mvn verify`, `mvn -Dtest=<Class>` — what
`test-backend` runs in both workflows) picks up the whole class via Surefire's default include, never
a single `#method` selector. The mitigation is present as specified. Severity medium, below the `high`
block threshold, so `threats_open` is unaffected either way. Recorded rather than waved through.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-81-01 | T-81-01 | **The plan's pinned number is wrong; the mitigation is not.** `81-01-PLAN.md` requires "`@Test` count must equal 15" and "`Tests run: 15`". The true count is **14**: `grep -c '@Test'` returns 15 because `@Test` is a literal prefix substring of `@TestPropertySource` at `ViewerAuthorizationTest.java:42`, a class-level annotation. The anchored form `grep -cE '^\s*@Test\s*$'` returns 14, and a live run reports `Tests run: 14`. As written the gate could never pass. The mitigation's protective *function* — the migration must not silently weaken VIEWER-authorization assertions — is nonetheless proven by the cleanest available evidence: a 3-line isolated diff plus 14/14 green, independently reproduced three times (executor, gsd-verifier, gsd-security-auditor). Accepted as a plan-authoring grep defect, transparently documented at every step, not an absent mitigation. *Same bug class as Phase 80's D-13 finding — an unanchored fixed-string match producing a wrong count.* | gsd-security-auditor + operator | 2026-08-17 |
| R-81-02 | T-81-SC | No dependency or package-manager install task is added by either plan. `backend/pom.xml` carries zero diff across the phase (asserted by `git diff --exit-code`). `@MockitoBean` already ships in the resolved `spring-test` artifact at Spring Boot 3.4.3, so the migration required no new artifact. No `[ASSUMED]`/`[SUS]` package exists to gate. | operator (plan-time) | 2026-08-17 |

*Accepted risks do not resurface in future audit runs.*

---

## Residual Observations (not blocking, not accepted risks)

| ID | Observation | Why it is recorded |
|----|-------------|--------------------|
| V-81-R1 | **There is no standing enforcement of `ViewerAuthorizationTest`'s assertion surface.** T-81-01's "pins the assertion surface" language lives only in Task 1's `<acceptance_criteria>` — a plan-execution-time gate for this migration — not in any committed, CI-enforced artifact. `NoDeprecatedMockAnnotationsTest` guards a different property (absence of deprecated annotations), not test-method count or names. `mvn verify` requires only that whatever tests remain pass, never that a specific set exists. So a future PR that silently deletes assertions from this file would not be caught. | This is pre-existing and structural, not introduced by Phase 81, and outside what T-81-01's disposition committed to (its scope was the migration itself). Recorded so the gap is written down rather than assumed covered by the phrase "pins the assertion surface". A future phase wanting a genuine standing guard would need a committed count/name assertion, in the spirit of D-02's scanner. |
| V-81-R2 | **`mvn verify` runs zero `*IT.java` on this pom** — no Failsafe binding; the effective POM inherits Failsafe only inside `<pluginManagement>`, and Surefire has no `<includes>` so its defaults match no `*IT`. T-81-04's evidence therefore holds only because `AggregateStatsControllerIT` was invoked **explicitly**; CI would not catch a future regression at those call sites. | Out of scope for this phase (CI test inclusion is Phase 80 territory), but it materially bounds what T-81-04's mitigation guarantees going forward. `CLAUDE.md` currently claims the opposite and should be corrected. |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-08-17 | 7 | 7 | 0 | gsd-security-auditor (sonnet), orchestrated by /gsd-secure-phase 81 |

**Audit depth.** ASVS L1 configured. The auditor independently reproduced every load-bearing claim
rather than reading the SUMMARYs: re-ran `ViewerAuthorizationTest` (14/14), `NoDeprecatedMockAnnotationsTest`
(2/2), `PlayerBuilderDefaultsTest` (4/4), `AggregateStatsControllerIT` (4/4, Docker), and re-derived
the 14-vs-15 analysis, the 3-line diff scope, and the zero `pom.xml` diff. No implementation file was
modified during the audit.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-08-17
