---
phase: 81-backend-hygiene
reviewed: 2026-08-15T15:30:01Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - backend/src/main/java/com/futbold/player/Player.java
  - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
  - backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java
  - backend/src/test/java/com/futbold/player/PlayerBuilderDefaultsTest.java
findings:
  critical: 0
  warning: 1
  info: 1
  total: 2
status: issues_found
---

# Phase 81: Code Review Report

**Reviewed:** 2026-08-15T15:30:01Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found

## Summary

Reviewed the two Phase 81 changes: (1) `ViewerAuthorizationTest`'s migration from
`@MockBean`/`org.springframework.boot.test.mock.mockito` to `@MockitoBean`
(`org.springframework.test.context.bean.override.mockito`), and (2) `Player.java`'s
two new `@Builder.Default` annotations plus the accompanying
`PlayerBuilderDefaultsTest` and `NoDeprecatedMockAnnotationsTest` standing-property
guards.

Both fixes are correct and well-targeted:

- `Player.java`'s diff is minimal (two `@Builder.Default` lines) and matches the stated
  bug (Lombok silently discarding builder field initializers). Confirmed the module
  resolves Lombok 1.18.36 (`~/.m2/repository/org/projectlombok/lombok/1.18.36`), which
  post-dates the historical Lombok gotcha where `@Builder.Default` + `@NoArgsConstructor`
  left the no-args-constructed instance with `null`/`false` instead of the field
  initializer (fixed upstream in Lombok ~1.18.2) — so JPA no-args hydration and the
  builder path both see the correct initializer, and Hibernate's field-level population
  from persisted rows is unaffected either way. `PlayerBuilderDefaultsTest` correctly
  exercises the non-vacuous default (`active` differs from the primitive default) and
  the explicit-override path (`.active(false)`, `.positions(Set.of(...))`), and both
  pass per the verified `mvn verify` run.
- `ViewerAuthorizationTest`'s diff is a clean 1:1 annotation/import swap; confirmed
  repo-wide there are zero remaining `@MockBean`/`@SpyBean` occurrences outside this
  migration.
- `NoDeprecatedMockAnnotationsTest`'s token-fragment assembly, non-vacuity guard
  ordering (size check precedes the violation assertion), and `resolveSourceRoot()`
  cwd fallback are all sound in this repo's actual directory layout (no ambiguous
  top-level `src` directory exists at the repo root to collide with the `backend/src`
  fallback). No substring false-positive risk was found: the deprecated-package token
  (`org.springframework.boot.test.mock.mockito`) does not overlap with the new
  bean-override package (`org.springframework.test.context.bean.override.mockito`).

One real robustness gap was found in the hygiene guard's defense-in-depth claim (see
WR-01 below), plus one cosmetic inconsistency (IN-01).

## Warnings

### WR-01: Primary hygiene-guard test's non-vacuity check is weaker than its own javadoc claims, and depends on a sibling test for the real guarantee

**File:** `backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java:53-57`
**Issue:** The class javadoc states "a green result means the source is clean, never
that the scan stopped looking," and the inline comment on the non-vacuity guard says it
exists so "an empty or mis-rooted walk fails loudly instead of passing vacuously." In
practice this guarantee is split across two independent `@Test` methods:

- `noDeprecatedSpringMockAnnotations_anywhereInBackendSource` (the actual violation
  scan) only asserts `javaFiles.hasSizeGreaterThanOrEqualTo(1)` — i.e., it fails loudly
  only if the walk finds *zero* `.java` files.
- The stronger guarantee — that the walk actually reaches both `src/test` (its own
  file) and `src/main` (`Player.java`) — lives entirely in the separate
  `scanner_examinesBothSourceTreesWithNoExclusions` test method.

If `resolveSourceRoot()` ever resolved to a narrowed or wrong directory that still
happens to contain one or more `.java` files (e.g. a stray `src` directory picked up
from an unexpected working directory, or a future refactor that changes CWD semantics),
the primary scanning test would pass "green" — appearing to prove "no deprecated
annotations anywhere in backend source" — while actually having scanned only a
fraction of the tree. The class only avoids this today because both test methods
happen to always run together under normal `mvn test`/`mvn verify` invocation; but nothing
in the primary test method itself enforces full-tree coverage, and IDEs / `-Dtest=Class#method`
selection can run either method in isolation.

**Fix:** Make the primary scanning test self-sufficient by folding the stronger checks
into it (or by having it call a shared `assertScanIsNotNarrowed(javaFiles, root)` helper
used by both tests), so the non-vacuity guarantee doesn't rely on a second test method
always being selected alongside it:

```java
@Test
void noDeprecatedSpringMockAnnotations_anywhereInBackendSource() throws IOException {
    Path root = resolveSourceRoot();
    List<Path> javaFiles = collectJavaSourceFiles(root);

    assertScanCoversBothSourceTrees(root, javaFiles); // asserts self-file + a src/main file present

    // ... existing violation scan unchanged
}
```

## Info

### IN-01: Inconsistent path-separator normalization between the two hygiene-test methods

**File:** `backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java:66, 83-85`
**Issue:** `scanner_examinesBothSourceTreesWithNoExclusions` normalizes path separators
for cross-platform comparison (`.replace('\\', '/')`) before matching `endsWith(...)`,
but the violation-scan test builds its failure message directly from
`root.relativize(file)` (line 66) without the same normalization. This is purely
cosmetic — it only affects the readability of a failure message on Windows, since the
scan logic itself (`Files.readAllLines`, `String.contains`) is unaffected by the path
separator — but it's an easy one-line fix for consistency within the same file.
**Fix:**
```java
violations.add(root.relativize(file).toString().replace('\\', '/') + ":" + lineNumber + " -> " + token);
```

---

_Reviewed: 2026-08-15T15:30:01Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
