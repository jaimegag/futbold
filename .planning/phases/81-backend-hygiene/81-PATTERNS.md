# Phase 81: Backend Hygiene - Pattern Map

**Mapped:** 2026-08-15
**Files analyzed:** 5 (2 modified, 2-3 created)
**Analogs found:** 4 / 5 (D-02 scanner has no in-repo Java analog — see below)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|-----------------|---------------|
| `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java` (modify) | test | request-response | itself (in-place edit) | n/a — surgical edit |
| `backend/src/main/java/com/futbold/player/Player.java` (modify) | model (JPA entity) | CRUD | `backend/src/main/java/com/futbold/stats/PlayerMatchStat.java` | exact |
| New `@MockBean`/`@SpyBean` scanner test | test (source-tree guard) | file-I/O / batch | **none in Java** — closest cross-language analog is `scripts/__tests__/ci-wiring.test.sh:119-133` (bash, non-vacuity pattern only) | no same-language analog |
| New `@Builder.Default` guard test (`PlayerBuilderTest.java` or similar) | test (unit, no Spring context) | CRUD / transform | `backend/src/test/java/com/futbold/player/PositionTest.java` | exact |
| Possible `@TestConfiguration` inner/sibling class (D-01 rung 2, conditional) | config (test-scoped) | request-response | `backend/src/test/java/com/futbold/TestSecurityConfig.java` | exact |

## Pattern Assignments

### `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java` (modify in place)

**This is a surgical edit, not a new-file-from-analog case.** Exact spots to change (verified by reading the full file):

**Import** (line 7):
```java
import org.springframework.boot.test.mock.mockito.MockBean;
```
→ replace with:
```java
import org.springframework.test.context.bean.override.mockito.MockitoBean;
```
(Per D-CONTEXT specifics: `@MockitoBean` lives in **spring-test**, package `org.springframework.test.context.bean.override.mockito` — not a like-for-like `spring-boot-test` rename.)

**Annotation site 1** (line 61), with the doc comment at lines 54-60 explaining *why* this bean is mocked (kept as-is, only the annotation changes):
```java
    @MockBean
    private AuthenticationManager authenticationManager;
```
→
```java
    @MockitoBean
    private AuthenticationManager authenticationManager;
```

**Annotation site 2** (line 69), doc comment at lines 64-68 unchanged:
```java
    @MockBean
    private PlayerAccessTokenRepository playerAccessTokenRepository;
```
→
```java
    @MockitoBean
    private PlayerAccessTokenRepository playerAccessTokenRepository;
```

D-06/D-07 context (already verified in CONTEXT.md, not re-derivable from the file alone): neither mocked bean is stubbed/verified anywhere in the file's 15 `@Test` methods — they exist purely so the `@WebMvcTest` context can load. If rung 1 (straight swap) fails to load the context, D-01 rung 2 requires a `@TestConfiguration` supplying the absent beans — see `TestSecurityConfig.java` pattern below.

---

### `backend/src/main/java/com/futbold/player/Player.java` (modify in place)

**Analog:** `backend/src/main/java/com/futbold/stats/PlayerMatchStat.java` (same `@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder` entity shape, same `lombok.*` wildcard import, five working `@Builder.Default` occurrences to mirror).

**Correct shape to mirror** (`PlayerMatchStat.java:29-47`):
```java
    @Column(nullable = false)
    @Builder.Default
    private int goals = 0;
    ...
    @OneToMany(mappedBy = "stat", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<PlayerMatchPositionMinute> positionMinutes = new ArrayList<>();
```

**Player.java current state (the defect)** — lines 24-34:
```java
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "player_positions", joinColumns = @JoinColumn(name = "player_id"))
    @Column(name = "position")
    @Enumerated(EnumType.STRING)
    private Set<Position> positions = new HashSet<>();

    @Column(name = "photo_url")
    private String photoUrl;

    @Column(nullable = false)
    private boolean active = true;
```

**Fix** — add `@Builder.Default` immediately above each field initializer, matching the `PlayerMatchStat` placement (directly above the field, after any JPA column/relationship annotations):
```java
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "player_positions", joinColumns = @JoinColumn(name = "player_id"))
    @Column(name = "position")
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Set<Position> positions = new HashSet<>();

    @Column(name = "photo_url")
    private String photoUrl;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;
```
No other field on `Player.java` needs this (`id`, `name`, `jerseyNumber`, `photoUrl`, `createdAt` have no meaningful default to preserve — `createdAt` is set in `@PrePersist`).

---

### New: `@MockBean`/`@SpyBean` source-tree scanner test (D-02)

**No existing backend Java test walks the source tree or reads source files from disk.** I checked the two most plausible candidates:
- `backend/src/test/java/com/futbold/storage/StorageServiceContractTest.java` — reflection-based (checks `Class.isInterface()`, `getMethod(...)`, `getDeclaredAnnotations()`), not filesystem access.
- `backend/src/test/java/com/futbold/storage/StorageConfigTest.java`, `LocalStorageServiceTest.java`, `R2StorageServiceTest.java` — standard unit tests against the storage abstraction, no directory walking.
- `grep -rl "Files.walk\|Files\.list\|walkFileTree\|listFiles" backend/src/test backend/src/main` returned **zero matches**.

**Conclusion for the planner:** this test establishes a new pattern in the Java codebase. There is no in-repo Java precedent for `Files.walk`/`Files.list`/directory-tree scanning to copy structurally. The only in-repo precedent for the *property* this test must satisfy (non-vacuity before set assertion) is the bash suite below — useful for the assertion shape, not for Java filesystem-walk mechanics.

**Cross-language reference for the non-vacuity property** (`scripts/__tests__/ci-wiring.test.sh:119-133`):
```bash
echo "[D-07] On-disk suite enumeration: every *.test.sh present is invoked by both workflows..."
SUITES_ON_DISK="$(find "${SCRIPT_DIR}" -maxdepth 1 -type f -name '*.test.sh' | sed 's#.*/##' | sort -u)"
SUITE_COUNT="$(printf '%s\n' "${SUITES_ON_DISK}" | grep -c . || true)"

if [[ "${SUITE_COUNT}" -ge 1 ]]; then
  echo "  PASS: [D-07] at least one *.test.sh suite discovered on disk (found ${SUITE_COUNT})"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [D-07] at least one *.test.sh suite discovered on disk — found 0"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi
```
The property to port into Java (per D-05): assert the walk examined **≥ 1 file** *before* asserting the "no `@MockBean`/`@SpyBean`" property over that set — otherwise an empty/mis-rooted walk passes vacuously.

**Suggested placement (Claude's Discretion per CONTEXT.md):** given no `com.futbold.hygiene` or similar cross-cutting test package exists yet, and this test's subject is "all of `backend/src`" rather than one feature slice, a new top-level test package (e.g. `backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockBeanTest.java`) is a reasonable choice with no existing sibling to contradict it. `PositionTest.java`'s style (plain JUnit 5 `@Test`, no `@SpringBootTest`/no Spring context, AssertJ `assertThat`) is the closest style match for keeping this test fast and dependency-free:
```java
package com.futbold.player;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;
```
(imports only — mirror the "plain JUnit, AssertJ, no Spring context" convention, not the position-vocabulary content.)

---

### New: `@Builder.Default` guard test (D-03)

**Analog:** `backend/src/test/java/com/futbold/player/PositionTest.java` (full file, 32 lines) — the only existing non-IT `Player`-adjacent unit test, and the only backend unit test with **zero** Spring context.

**Pattern to copy** — package, plain-JUnit imports, AssertJ, no `@SpringBootTest`/no MockMvc:
```java
package com.futbold.player;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class PositionTest {
    // ...
    @Test
    void positionValues_matchCanonicalFourteenCodeVocabulary() {
        List<String> actual = Arrays.stream(Position.values()).map(Enum::name).toList();
        assertThat(actual).isEqualTo(EXPECTED);
    }
}
```

**Exact three assertions required by D-03** (no more — D-03 explicitly rejects covering all five `@Builder` entities as vacuous):
1. `Player.builder().build().isActive() == true`
2. `Player.builder().build().getPositions()` is non-null and empty
3. `PlayerMatchStat.builder().build().getPositionMinutes()` is non-null and empty (audit-closing per D-04 — `PlayerMatchStat` already has `@Builder.Default` on `positionMinutes`, this is regression coverage, not a fix)

No naming/placement precedent exists for a `Player`-focused builder test — CONTEXT.md leaves this to Claude's Discretion (e.g. `PlayerBuilderTest.java` in `com.futbold.player`, or folded into a new file alongside `PositionTest.java`).

---

### Conditional: `@TestConfiguration` for D-01 rung 2 (only if rung 1 fails)

**Analog:** `backend/src/test/java/com/futbold/TestSecurityConfig.java` (full file, 65 lines) — the only existing test-scoped Spring configuration class in the repo.

**Pattern to copy if needed** — `@Configuration` + `@Profile`-gated (or inline `@TestConfiguration` within `ViewerAuthorizationTest`) bean supply:
```java
@Configuration
@Profile("it")
public class TestSecurityConfig {

    @Bean
    public AuthenticationManager authenticationManager(UserDetailsService userDetailsService,
                                                        PasswordEncoder passwordEncoder) {
        var provider = new DaoAuthenticationProvider(passwordEncoder);
        provider.setUserDetailsService(userDetailsService);
        return new ProviderManager(provider);
    }
}
```
Note: `TestSecurityConfig` is profile-gated (`@Profile("it")`) for the Testcontainers IT context; a rung-2 `@TestConfiguration` inside `ViewerAuthorizationTest` would instead be scoped to the `@WebMvcTest` slice via `@TestConfiguration` + `@Import`, not `@Profile`. The bean-construction *shape* (constructing `AuthenticationManager`/similar beans manually) is the transferable part, not the profile-activation mechanism.

## Shared Patterns

### Plain-JUnit, no-Spring-context unit test style
**Source:** `backend/src/test/java/com/futbold/player/PositionTest.java` (entire file)
**Apply to:** both the D-02 scanner test and the D-03 builder-default guard test — package `com.futbold.player` (or a dedicated hygiene package for D-02), `org.junit.jupiter.api.Test`, AssertJ `assertThat`, no Spring annotations, no Testcontainers.

### `@Builder.Default` placement convention
**Source:** `backend/src/main/java/com/futbold/stats/PlayerMatchStat.java:29-47`
**Apply to:** `Player.java` — annotation goes directly above the field declaration, after any JPA column/relationship annotations, before `= <initializer>`.

### Non-vacuity-before-assertion guard shape
**Source:** `scripts/__tests__/ci-wiring.test.sh:124-133` (bash, cross-language reference only)
**Apply to:** the D-02 scanner test — assert the walk found ≥ 1 file *before* asserting the "no deprecated annotation" property over the discovered set.

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| D-02 `@MockBean`/`@SpyBean` scanner test | test (source-tree guard) | file-I/O / batch | Confirmed via `grep -rl "Files.walk\|Files\.list\|walkFileTree\|listFiles" backend/src/test backend/src/main` — zero matches. No backend Java test currently reads source files from disk or walks a directory tree. `StorageServiceContractTest.java` is reflection-based (inspects loaded `Class` objects), not filesystem access, and is not a real analog despite living in a "contract test" file. The planner should treat D-02 as introducing a new test pattern (`java.nio.file.Files.walk` or similar) with no in-repo Java precedent to copy structurally — only the bash non-vacuity *property* (above) transfers.

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/player/`, `backend/src/main/java/com/futbold/stats/`, `backend/src/test/java/com/futbold/` (all subpackages: `player`, `auth`, `storage`, root), `scripts/__tests__/`
**Files scanned:** `Player.java`, `PlayerMatchStat.java`, `ViewerAuthorizationTest.java`, `PositionTest.java`, `TestSecurityConfig.java`, `StorageServiceContractTest.java`, `StorageConfigTest.java`, `LocalStorageServiceTest.java`, `R2StorageServiceTest.java` (listed only), `ci-wiring.test.sh` (partial, lines 100-144)
**Pattern extraction date:** 2026-08-15
