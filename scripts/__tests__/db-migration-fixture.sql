-- db-migration-fixture.sql
--
-- Owned by db-migration.integration.test.sh (Phase 74). Deliberately separate
-- from scripts/seed-demo.sql (D-05): that file is owned by the Phase 73
-- README-screenshot workflow, and coupling this test's exact-field assertions
-- to it means every screenshot retune would silently break this test.
--
-- Assumes an empty, freshly Flyway-migrated schema — plain INSERTs only, no
-- TRUNCATE/DELETE/CREATE/transaction control. The `id` column is deliberately
-- omitted from every INSERT so the BIGSERIAL sequences advance naturally;
-- rows land at deterministic ids 1..N in insertion order, and the resulting
-- sequence state (e.g. players_id_seq.last_value = 3) is what plan 74-04's
-- idempotency assertion keys off.

-- tournaments — 1 row (becomes id 1)
INSERT INTO tournaments (name, format, season, start_date, end_date, squad_size)
VALUES ('Fixture League 2099', 'LEAGUE', '2099', '2099-01-01', '2099-12-31', 9);

-- players — 3 rows (become ids 1, 2, 3, in this order)
INSERT INTO players (name, jersey_number, active) VALUES ('Ada Fixture', 7, TRUE);
INSERT INTO players (name, jersey_number, active) VALUES ('Bo Fixture', 9, TRUE);
INSERT INTO players (name, jersey_number, active) VALUES ('Cy Fixture', 11, FALSE);

-- player_positions — 4 rows, canonical 14-code vocabulary only
INSERT INTO player_positions (player_id, position) VALUES (1, 'ST');
INSERT INTO player_positions (player_id, position) VALUES (1, 'CAM');
INSERT INTO player_positions (player_id, position) VALUES (2, 'CB');
INSERT INTO player_positions (player_id, position) VALUES (3, 'GK');

-- matches — 2 rows referencing tournament_id 1 (become ids 1, 2, in this order)
INSERT INTO matches (tournament_id, match_date, opponent, home_away, status, goals_for, goals_against)
VALUES (1, '2099-03-01', 'Fixture Rovers', 'HOME', 'COMPLETED', 3, 1);
INSERT INTO matches (tournament_id, match_date, opponent, home_away, status, goals_for, goals_against)
VALUES (1, '2099-03-08', 'Fixture United', 'AWAY', 'COMPLETED', 2, 2);

-- match_squads — 4 rows
INSERT INTO match_squads (match_id, player_id, role) VALUES (1, 1, 'STARTER');
INSERT INTO match_squads (match_id, player_id, role) VALUES (1, 2, 'STARTER');
INSERT INTO match_squads (match_id, player_id, role) VALUES (2, 1, 'STARTER');
INSERT INTO match_squads (match_id, player_id, role) VALUES (2, 3, 'SUB');

-- player_match_stats — 3 rows (become ids 1, 2, 3, in this order)
INSERT INTO player_match_stats (match_id, player_id, goals, assists, minutes_played, source)
VALUES (1, 1, 2, 1, 60, 'MANUAL');
INSERT INTO player_match_stats (match_id, player_id, goals, assists, minutes_played, source)
VALUES (1, 2, 0, 1, 60, 'MANUAL');
INSERT INTO player_match_stats (match_id, player_id, goals, assists, minutes_played, source)
VALUES (2, 1, 1, 0, 45, 'CSV_IMPORT');

-- player_match_position_minutes — 3 rows
INSERT INTO player_match_position_minutes (stat_id, position, minutes) VALUES (1, 'ST', 40);
INSERT INTO player_match_position_minutes (stat_id, position, minutes) VALUES (1, 'CAM', 20);
INSERT INTO player_match_position_minutes (stat_id, position, minutes) VALUES (2, 'CB', 60);

-- All other application tables (match_events, player_access_tokens,
-- team_standings, import_log, external_matches) stay empty — intentional,
-- still exercises the importers' dynamic table-list derivation.
