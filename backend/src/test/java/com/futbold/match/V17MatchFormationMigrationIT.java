package com.futbold.match;

import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationVersion;
import org.junit.jupiter.api.Test;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.Map;
import java.util.TreeMap;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Genuine migration test for V17 (IMPT-17 / IMPT-18, D-117-01, D-117-02, D-116-08): the new nullable
 * {@code matches.formation} column is backfilled to {@code 1-2-1-2-2-1} for matches in 9v9
 * tournaments (NULL squad_size treated as 7) and stays NULL for every other format.
 *
 * Same shape as {@code V13BackfillMigrationIT} and {@code V16PositionRewriteMigrationIT}: Spring
 * Boot's auto-configured Flyway always migrates straight to head before a test body runs, so a
 * pre-V17 row can never be observed through the shared Spring Boot test context. This test drives
 * its own postgres:16 Testcontainer and a raw {@link Flyway}: migrate to V16, seed a match in every
 * format, migrate to V17, assert the exact per-match map.
 *
 * Like the V16 precedent, the second run pins {@code target 17}, not LATEST, so a later migration
 * can never change what this test observes.
 */
@Testcontainers
class V17MatchFormationMigrationIT {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16")
        .withDatabaseName("futbold_migration_test")
        .withUsername("futbold")
        .withPassword("futbold");

    @Test
    void v17AddsFormationAndBackfillsNineVNineMatchesOnly() throws Exception {
        Flyway toV16 = Flyway.configure()
            .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
            .locations("classpath:db/migration")
            .target(MigrationVersion.fromVersion("16"))
            .load();

        // 1. Migrate only to V16 - the schema immediately before the migration under test.
        var result1 = toV16.migrate();
        assertThat(result1.targetSchemaVersion).isEqualTo("16");

        // 2. Seed pre-V17 matches: one tournament per format (7v7, 9v9 x2 matches, 11v11, NULL).
        try (Connection conn = DriverManager.getConnection(
                postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword());
             Statement stmt = conn.createStatement()) {
            stmt.execute("""
                INSERT INTO tournaments (id, name, format, squad_size) VALUES
                  (1, 'Seven League', 'LEAGUE', 7),
                  (2, 'Nine League',  'LEAGUE', 9),
                  (3, 'Eleven Cup',   'CUP',   11),
                  (4, 'Legacy Null',  'LEAGUE', NULL)
                """);
            stmt.execute("""
                INSERT INTO matches (id, tournament_id, match_date, opponent, status) VALUES
                  (1, 1, DATE '2026-01-01', 'Opp A', 'COMPLETED'),
                  (2, 2, DATE '2026-01-02', 'Opp B', 'COMPLETED'),
                  (3, 2, DATE '2026-01-03', 'Opp C', 'COMPLETED'),
                  (4, 3, DATE '2026-01-04', 'Opp D', 'COMPLETED'),
                  (5, 4, DATE '2026-01-05', 'Opp E', 'COMPLETED')
                """);
        }

        // 3. Migrate exactly to V17 - the migration under test.
        Flyway toV17 = Flyway.configure()
            .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
            .locations("classpath:db/migration")
            .target(MigrationVersion.fromVersion("17"))
            .load();
        var result2 = toV17.migrate();
        assertThat(result2.targetSchemaVersion).isEqualTo("17");
        assertThat(result2.migrationsExecuted).isEqualTo(1);

        // 4. Exact per-match map, never a membership check.
        try (Connection conn = DriverManager.getConnection(
                postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword());
             Statement stmt = conn.createStatement()) {
            Map<Long, String> expected = new TreeMap<>();
            expected.put(1L, "(null)");
            expected.put(2L, "1-2-1-2-2-1");
            expected.put(3L, "1-2-1-2-2-1");
            expected.put(4L, "(null)");
            expected.put(5L, "(null)");
            assertThat(formationByMatch(stmt))
                .as("D-117-02: only matches in 9v9 tournaments are backfilled; 7v7, 11v11 and NULL squad_size stay NULL")
                .isEqualTo(expected);

            // 5. The CHECK accepts the second spelling and rejects an unknown one.
            stmt.execute("UPDATE matches SET formation = '1-3-2-3' WHERE id = 3");
            assertThat(formationOf(stmt, 3)).isEqualTo("1-3-2-3");

            assertThatThrownBy(() -> stmt.execute("UPDATE matches SET formation = '1-3-2-4' WHERE id = 2"))
                .isInstanceOfSatisfying(SQLException.class,
                    e -> assertThat(e.getSQLState()).as("check_violation").isEqualTo("23514"));
            assertThat(formationOf(stmt, 2)).isEqualTo("1-2-1-2-2-1");
        }
    }

    private static Map<Long, String> formationByMatch(Statement stmt) throws SQLException {
        Map<Long, String> out = new TreeMap<>();
        try (ResultSet rs = stmt.executeQuery(
                "SELECT id, COALESCE(formation, '(null)') FROM matches ORDER BY id")) {
            while (rs.next()) {
                out.put(rs.getLong(1), rs.getString(2));
            }
        }
        return out;
    }

    private static String formationOf(Statement stmt, long matchId) throws SQLException {
        try (ResultSet rs = stmt.executeQuery(
                "SELECT COALESCE(formation, '(null)') FROM matches WHERE id = " + matchId)) {
            rs.next();
            return rs.getString(1);
        }
    }
}
