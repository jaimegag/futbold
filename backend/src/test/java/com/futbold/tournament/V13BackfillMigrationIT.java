package com.futbold.tournament;

import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationVersion;
import org.junit.jupiter.api.Test;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Genuine migration test for the V13 backfill (POS-01 / D-04): "V13 backfills all
 * existing tournaments to 7 (all history to date is 7v7)."
 *
 * This does NOT use the shared {@code @SpringBootTest} context, because Spring Boot's
 * auto-configured Flyway always migrates straight to head before any test body runs —
 * there is no way to observe a pre-V13 row through that path. Instead this test drives
 * its own dedicated Postgres Testcontainer + a raw {@link Flyway} instance so it can:
 *   1. Migrate only to V12 (the schema immediately before this phase's migration).
 *   2. Insert tournament rows using the pre-V13 column set (no squad_size).
 *   3. Migrate the remaining step (V13) and assert the backfill actually ran.
 *
 * A test that merely asserted the column's DEFAULT or inserted a post-V13 row would not
 * exercise the backfill UPDATE statement at all — this test exists specifically to catch
 * that gap.
 */
@Testcontainers
class V13BackfillMigrationIT {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16")
        .withDatabaseName("futbold_migration_test")
        .withUsername("futbold")
        .withPassword("futbold");

    @Test
    void v13BackfillsPreExistingTournamentsToSquadSize7() throws Exception {
        Flyway flyway = Flyway.configure()
            .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
            .locations("classpath:db/migration")
            .target(MigrationVersion.fromVersion("12"))
            .load();

        // 1. Migrate only up to V12 — the schema as it existed the instant before this phase.
        var result1 = flyway.migrate();
        assertThat(result1.targetSchemaVersion).isEqualTo("12");

        // 2. Insert pre-V13 rows directly (no squad_size column exists yet at this point).
        try (Connection conn = DriverManager.getConnection(
                postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword());
             Statement stmt = conn.createStatement()) {
            stmt.execute("""
                INSERT INTO tournaments (name, format, season, game_duration)
                VALUES ('Historic League', 'LEAGUE', '2023-24', 90)
                """);
            stmt.execute("""
                INSERT INTO tournaments (name, format, season, game_duration)
                VALUES ('Historic Cup', 'CUP', '2024-25', 70)
                """);
        }

        // 3. Now migrate the rest of the way (V13) — this is the migration under test.
        Flyway flywayToHead = Flyway.configure()
            .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
            .locations("classpath:db/migration")
            .target(MigrationVersion.LATEST)
            .load();
        var result2 = flywayToHead.migrate();
        assertThat(result2.migrationsExecuted).isGreaterThanOrEqualTo(1);

        // 4. Assert the backfill actually set squad_size = 7 on the PRE-EXISTING rows.
        try (Connection conn = DriverManager.getConnection(
                postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword());
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(
                 "SELECT name, squad_size FROM tournaments ORDER BY name")) {
            int rowCount = 0;
            while (rs.next()) {
                rowCount++;
                assertThat(rs.getInt("squad_size"))
                    .as("squad_size for pre-existing tournament '%s' must be backfilled to 7", rs.getString("name"))
                    .isEqualTo(7);
            }
            assertThat(rowCount).isEqualTo(2);
        }
    }
}
