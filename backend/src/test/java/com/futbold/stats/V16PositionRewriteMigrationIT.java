package com.futbold.stats;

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
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Genuine migration test for V16 (POS-10 / POS-11, D-116-04, D-116-07, D-116-08): LB/RB history
 * becomes LCB/RCB in 7v7 and 9v9 (NULL squad_size treated as 7), CM history becomes CDM in 9v9
 * only, 11v11 and Preferred Positions are untouched.
 *
 * Same shape as {@code V13BackfillMigrationIT}: Spring Boot's auto-configured Flyway always
 * migrates straight to head before a test body runs, so a pre-V16 row can never be observed
 * through the shared Spring Boot test context. This test drives its own postgres:16 Testcontainer and a raw
 * {@link Flyway}: migrate to V15, seed history in every format, migrate to V16, assert exact
 * per-stat maps.
 *
 * Unlike the V13 precedent the second run pins {@code target 16}, not LATEST, so a later
 * migration can never change what this test observes.
 */
@Testcontainers
class V16PositionRewriteMigrationIT {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16")
        .withDatabaseName("futbold_migration_test")
        .withUsername("futbold")
        .withPassword("futbold");

    @Test
    void v16RewritesMatchHistoryPerTournamentFormat() throws Exception {
        Flyway toV15 = Flyway.configure()
            .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
            .locations("classpath:db/migration")
            .target(MigrationVersion.fromVersion("15"))
            .load();

        // 1. Migrate only to V15 - the schema immediately before the migration under test.
        var result1 = toV15.migrate();
        assertThat(result1.targetSchemaVersion).isEqualTo("15");

        // 2. Seed pre-V16 history: one tournament per format (7v7, 9v9, 11v11, NULL).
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
                INSERT INTO players (id, name, jersey_number) VALUES
                  (1, 'Player One', 1), (2, 'Player Two', 2),
                  (3, 'Player Three', 3), (4, 'Player Four', 4)
                """);
            stmt.execute("""
                INSERT INTO matches (id, tournament_id, match_date, opponent, status) VALUES
                  (1, 1, DATE '2026-01-01', 'Opp A', 'COMPLETED'),
                  (2, 2, DATE '2026-01-02', 'Opp B', 'COMPLETED'),
                  (3, 3, DATE '2026-01-03', 'Opp C', 'COMPLETED'),
                  (4, 4, DATE '2026-01-04', 'Opp D', 'COMPLETED')
                """);
            // V16 must not care about source: stat 3 is MANUAL, the rest CSV_IMPORT.
            stmt.execute("""
                INSERT INTO player_match_stats (id, match_id, player_id, goals, assists, minutes_played, source) VALUES
                  (1, 1, 1, 0, 0, 46, 'CSV_IMPORT'),
                  (2, 2, 2, 0, 0, 90, 'CSV_IMPORT'),
                  (3, 3, 3, 0, 0, 126, 'MANUAL'),
                  (4, 4, 4, 0, 0, 166, 'CSV_IMPORT')
                """);
            stmt.execute("""
                INSERT INTO player_match_position_minutes (stat_id, position, minutes) VALUES
                  (1, 'LB', 10), (1, 'RB', 11), (1, 'CM', 12), (1, 'ST', 13),
                  (2, 'LB', 20), (2, 'RB', 21), (2, 'CM', 22), (2, 'ST', 23), (2, 'LCM', 24),
                  (3, 'LB', 30), (3, 'RB', 31), (3, 'CM', 32), (3, 'ST', 33),
                  (4, 'LB', 40), (4, 'RB', 41), (4, 'CM', 42), (4, 'ST', 43)
                """);
            // Preferred Positions must come through V16 untouched (D-116-07).
            stmt.execute("""
                INSERT INTO player_positions (player_id, position) VALUES
                  (1, 'LB'), (1, 'RB'), (1, 'CM'), (2, 'LB'), (2, 'CM'), (3, 'RB')
                """);
            assertThat(count(stmt, "player_match_position_minutes")).isEqualTo(17);
        }

        // 3. Migrate exactly to V16 - the migration under test.
        Flyway toV16 = Flyway.configure()
            .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
            .locations("classpath:db/migration")
            .target(MigrationVersion.fromVersion("16"))
            .load();
        var result2 = toV16.migrate();
        assertThat(result2.targetSchemaVersion).isEqualTo("16");
        assertThat(result2.migrationsExecuted).isEqualTo(1);

        // 4. Exact per-stat maps, never memberships.
        try (Connection conn = DriverManager.getConnection(
                postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword());
             Statement stmt = conn.createStatement()) {
            assertThat(minutesByPosition(stmt, 1))
                .as("7v7 stat: LB/RB become LCB/RCB, CM kept")
                .isEqualTo(Map.of("LCB", 10, "RCB", 11, "CM", 12, "ST", 13));
            assertThat(minutesByPosition(stmt, 2))
                .as("9v9 stat: LB/RB become LCB/RCB, CM becomes CDM, LCM untouched")
                .isEqualTo(Map.of("LCB", 20, "RCB", 21, "CDM", 22, "ST", 23, "LCM", 24));
            assertThat(minutesByPosition(stmt, 3))
                .as("11v11 stat: unchanged (D-116-07)")
                .isEqualTo(Map.of("LB", 30, "RB", 31, "CM", 32, "ST", 33));
            assertThat(minutesByPosition(stmt, 4))
                .as("NULL squad_size stat: treated as 7v7 (LB/RB rewritten, CM kept)")
                .isEqualTo(Map.of("LCB", 40, "RCB", 41, "CM", 42, "ST", 43));

            assertThat(count(stmt, "player_match_position_minutes"))
                .as("V16 rewrites codes only: no row dropped, merged or added")
                .isEqualTo(17);

            Set<String> preferred = new HashSet<>();
            try (ResultSet rs = stmt.executeQuery("SELECT player_id, position FROM player_positions")) {
                while (rs.next()) {
                    preferred.add(rs.getLong("player_id") + ":" + rs.getString("position"));
                }
            }
            assertThat(preferred)
                .as("Preferred Positions are not rewritten")
                .containsExactlyInAnyOrder("1:LB", "1:RB", "1:CM", "2:LB", "2:CM", "3:RB");
        }
    }

    private static int count(Statement stmt, String table) throws SQLException {
        try (ResultSet rs = stmt.executeQuery("SELECT count(*) FROM " + table)) {
            rs.next();
            return rs.getInt(1);
        }
    }

    private static Map<String, Integer> minutesByPosition(Statement stmt, long statId) throws SQLException {
        Map<String, Integer> out = new TreeMap<>();
        try (ResultSet rs = stmt.executeQuery(
                "SELECT position, minutes FROM player_match_position_minutes WHERE stat_id = " + statId)) {
            while (rs.next()) {
                out.put(rs.getString("position"), rs.getInt("minutes"));
            }
        }
        return out;
    }
}
