package com.futbold.hygiene;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.fail;

/**
 * Standing-property guard (D-02): backend/src must never again contain Spring Boot's
 * deprecated web-mvc-test mock-bean / spy-bean annotations, or an import of the
 * deprecated package that defines them. Spring Boot 4 removes them outright rather than
 * deprecating them further, so a reoccurrence would silently break the test tree on any
 * future version bump.
 *
 * Plain JUnit 5 + AssertJ, no Spring context — mirrors PositionTest's style. The scan
 * walks the resolved source root with zero path exclusions: its own file and every file
 * under src/main are in scope, so a green result means the source is clean, never that
 * the scan stopped looking (see scanner_examinesBothSourceTreesWithNoExclusions).
 */
class NoDeprecatedMockAnnotationsTest {

    /**
     * Forbidden tokens are assembled here from string fragments rather than written as
     * continuous literals. This test scans backend/src with zero exclusions, including
     * its own file — a continuous literal would make this test permanently self-failing.
     * Runtime assembly keeps the scan exclusion-free while a repo-wide search for the
     * real strings still returns zero hits. The migrated bean-override annotation does
     * not contain either annotation token as a substring, so the migrated code produces
     * no false positive.
     */
    private static final String MOCK_BEAN_ANNOTATION_TOKEN = "@" + "Mock" + "Bean";
    private static final String SPY_BEAN_ANNOTATION_TOKEN = "@" + "Spy" + "Bean";
    private static final String DEPRECATED_MOCK_PACKAGE_TOKEN = "org.springframework.boot.test.mock." + "mockito";

    private static final List<String> FORBIDDEN_TOKENS = List.of(
        MOCK_BEAN_ANNOTATION_TOKEN,
        SPY_BEAN_ANNOTATION_TOKEN,
        DEPRECATED_MOCK_PACKAGE_TOKEN
    );

    @Test
    void noDeprecatedSpringMockAnnotations_anywhereInBackendSource() throws IOException {
        Path root = resolveSourceRoot();
        List<Path> javaFiles = collectJavaSourceFiles(root);

        // D-05 non-vacuity guard: must precede the absence assertion below, so an empty
        // or mis-rooted walk fails loudly instead of passing vacuously.
        assertThat(javaFiles)
            .as("Source-tree walk rooted at %s must examine at least one .java file", root.toAbsolutePath())
            .hasSizeGreaterThanOrEqualTo(1);

        List<String> violations = new ArrayList<>();
        for (Path file : javaFiles) {
            List<String> lines = Files.readAllLines(file);
            for (int lineNumber = 1; lineNumber <= lines.size(); lineNumber++) {
                String line = lines.get(lineNumber - 1);
                for (String token : FORBIDDEN_TOKENS) {
                    if (line.contains(token)) {
                        violations.add(root.relativize(file) + ":" + lineNumber + " -> " + token);
                    }
                }
            }
        }

        assertThat(violations)
            .as("backend/src must contain no deprecated Spring mock-bean/spy-bean test annotations "
                + "or the deprecated mock package import")
            .isEmpty();
    }

    @Test
    void scanner_examinesBothSourceTreesWithNoExclusions() throws IOException {
        Path root = resolveSourceRoot();
        List<Path> javaFiles = collectJavaSourceFiles(root);

        List<String> relativePaths = javaFiles.stream()
            .map(path -> root.relativize(path).toString().replace('\\', '/'))
            .toList();

        assertThat(relativePaths)
            .as("Scan must include its own source file, proving it does not exempt itself")
            .anyMatch(path -> path.endsWith("com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java"));

        assertThat(relativePaths)
            .as("Scan must include a src/main file, proving it spans both source trees")
            .anyMatch(path -> path.endsWith("com/futbold/player/Player.java"));
    }

    /**
     * Resolves the backend module's source root so this test is correct both when the test
     * JVM's working directory is the module basedir (Surefire's default, under
     * `cd backend && ./mvnw ...` and also under `backend/mvnw -f backend/pom.xml ...` from the
     * repo root, so "src" resolves directly) and when it is the repo root (for example an IDE
     * run, where "backend/src" is needed instead). No system property or environment
     * variable is consulted — an overridable root would be a narrowing surface.
     */
    private static Path resolveSourceRoot() {
        Path srcRoot = Path.of("src");
        if (Files.isDirectory(srcRoot)) {
            return srcRoot;
        }

        Path backendSrcRoot = Path.of("backend", "src");
        if (Files.isDirectory(backendSrcRoot)) {
            return backendSrcRoot;
        }

        return fail("Could not resolve the backend source root as 'src' or 'backend/src' from working directory %s"
            .formatted(Path.of("").toAbsolutePath()));
    }

    private static List<Path> collectJavaSourceFiles(Path root) throws IOException {
        try (Stream<Path> walk = Files.walk(root)) {
            return walk
                .filter(Files::isRegularFile)
                .filter(path -> path.getFileName().toString().endsWith(".java"))
                .toList();
        }
    }
}
