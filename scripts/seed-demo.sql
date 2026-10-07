-- Dev-only demo fixture for README screenshot capture — not a Flyway migration, never run against a real database.
-- Loads a fully fabricated dataset (invented club "Riverbend FC", invented opponents, invented
-- players) so the app can be screenshotted for the README without exposing any real player PII.
-- Applied via scripts/seed-demo.sh against a local `futbold_demo` database only.
--
-- Safe to re-run: the TRUNCATE below wipes the demo tables before reloading, and RESTART IDENTITY
-- resets the serial sequences so the explicit ids below always insert cleanly.

TRUNCATE match_events, player_match_position_minutes, player_match_stats, match_squads, matches, team_standings, player_access_tokens, player_positions, tournaments, players RESTART IDENTITY CASCADE;

-- ── players (13 rows: 12 active, 1 inactive; photo_url NULL on every row — D-10) ──────────────
INSERT INTO players (id, name, jersey_number, photo_url, active, created_at) VALUES
(1,  'Owen Marsh',      1,  NULL, true,  now()),
(2,  'Theo Blackwood',  2,  NULL, true,  now()),
(3,  'Adrian Vale',     3,  NULL, true,  now()),
(4,  'Milo Hartley',    4,  NULL, true,  now()),
(5,  'Caspian Reeve',   5,  NULL, true,  now()),
(6,  'Silas Orwin',     6,  NULL, true,  now()),
(7,  'Rowan Pike',      7,  NULL, true,  now()),
(8,  'Elias Thorn',     8,  NULL, true,  now()),
(9,  'Nico Brandt',     9,  NULL, true,  now()),
(10, 'Jasper Quinn',    10, NULL, true,  now()),
(11, 'Felix Amory',     11, NULL, true,  now()),
(12, 'Otto Lindqvist',  12, NULL, true,  now()),
(13, 'Dorian Wells',    13, NULL, false, now());

-- ── player_positions (preferred positions — 14-code vocabulary, spread across all 4 groups) ───
INSERT INTO player_positions (player_id, position) VALUES
(1,  'GK'),
(2,  'RB'),  (2,  'RW'),
(3,  'LB'),  (3,  'LW'),
(4,  'CB'),  (4,  'RCB'),
(5,  'CB'),  (5,  'LCB'),
(6,  'CDM'), (6,  'CM'),
(7,  'RM'),  (7,  'RW'),
(8,  'CM'),  (8,  'CAM'),
(9,  'ST'),
(10, 'CAM'), (10, 'CM'),
(11, 'LM'),  (11, 'LW'),
(12, 'ST'),  (12, 'RM'),
(13, 'GK');

-- ── tournaments (2 rows; tournament 2 has the newer created_at → default Stats/Cards selection) ─
INSERT INTO tournaments (id, name, format, season, start_date, end_date, created_at, game_duration, squad_size) VALUES
(1, 'Riverbend Autumn Cup',    'CUP',    '2026', '2026-03-07', '2026-04-18', '2026-03-01 09:00:00', 60, 9),
(2, 'Northgate Spring League', 'LEAGUE', '2026', '2026-04-25', '2026-06-13', '2026-04-20 09:00:00', 60, 9);

-- ── matches (5 rows, all COMPLETED; match 2 is the featured penalty-decided semi-final) ───────
INSERT INTO matches (id, tournament_id, match_date, opponent, venue, home_away, status, goals_for, goals_against, round, penalty_for, penalty_against, created_at) VALUES
(1, 1, '2026-03-07', 'Ashcombe Athletic',   'Riverbend Community Park', 'HOME', 'COMPLETED', 3, 1, 'QUARTER_FINAL', NULL, NULL, '2026-03-07 12:00:00'),
(2, 1, '2026-04-18', 'Northgate Rovers',    'Riverbend Community Park', 'HOME', 'COMPLETED', 1, 1, 'SEMI_FINAL',    3,    2,    '2026-04-18 12:00:00'),
(3, 2, '2026-04-25', 'Kestrel Park United', 'Kestrel Park',             'AWAY', 'COMPLETED', 2, 0, NULL,            NULL, NULL, '2026-04-25 12:00:00'),
(4, 2, '2026-05-09', 'Milbrook Wanderers',  'Riverbend Community Park', 'HOME', 'COMPLETED', 2, 2, NULL,            NULL, NULL, '2026-05-09 12:00:00'),
(5, 2, '2026-05-23', 'Harborview SC',       'Harborview Fields',        'AWAY', 'COMPLETED', 1, 3, NULL,            NULL, NULL, '2026-05-23 12:00:00');

-- ── match_squads (all 12 active players in every match: 9 STARTER + 3 SUB; match 2 pinned) ────
INSERT INTO match_squads (match_id, player_id, role) VALUES
-- match 1 — STARTER {1,2,3,4,6,8,9,10,11}, SUB {5,7,12}
(1, 1, 'STARTER'), (1, 2, 'STARTER'), (1, 3, 'STARTER'), (1, 4, 'STARTER'), (1, 6, 'STARTER'),
(1, 8, 'STARTER'), (1, 9, 'STARTER'), (1, 10, 'STARTER'), (1, 11, 'STARTER'),
(1, 5, 'SUB'), (1, 7, 'SUB'), (1, 12, 'SUB'),
-- match 2 — pinned STARTER {1,2,3,4,6,8,9,10,11}, SUB {5,7,12} (drives match-view.png events)
(2, 1, 'STARTER'), (2, 2, 'STARTER'), (2, 3, 'STARTER'), (2, 4, 'STARTER'), (2, 6, 'STARTER'),
(2, 8, 'STARTER'), (2, 9, 'STARTER'), (2, 10, 'STARTER'), (2, 11, 'STARTER'),
(2, 5, 'SUB'), (2, 7, 'SUB'), (2, 12, 'SUB'),
-- match 3 — STARTER {1,2,3,5,6,7,9,10,12}, SUB {4,8,11}
(3, 1, 'STARTER'), (3, 2, 'STARTER'), (3, 3, 'STARTER'), (3, 5, 'STARTER'), (3, 6, 'STARTER'),
(3, 7, 'STARTER'), (3, 9, 'STARTER'), (3, 10, 'STARTER'), (3, 12, 'STARTER'),
(3, 4, 'SUB'), (3, 8, 'SUB'), (3, 11, 'SUB'),
-- match 4 — STARTER {1,3,4,5,7,8,10,11,12}, SUB {2,6,9}
(4, 1, 'STARTER'), (4, 3, 'STARTER'), (4, 4, 'STARTER'), (4, 5, 'STARTER'), (4, 7, 'STARTER'),
(4, 8, 'STARTER'), (4, 10, 'STARTER'), (4, 11, 'STARTER'), (4, 12, 'STARTER'),
(4, 2, 'SUB'), (4, 6, 'SUB'), (4, 9, 'SUB'),
-- match 5 — STARTER {1,2,4,5,6,8,9,10,11}, SUB {3,7,12}
(5, 1, 'STARTER'), (5, 2, 'STARTER'), (5, 4, 'STARTER'), (5, 5, 'STARTER'), (5, 6, 'STARTER'),
(5, 8, 'STARTER'), (5, 9, 'STARTER'), (5, 10, 'STARTER'), (5, 11, 'STARTER'),
(5, 3, 'SUB'), (5, 7, 'SUB'), (5, 12, 'SUB');

-- ── player_match_stats (60 rows: one per match×player; source='MANUAL') ───────────────────────
-- Match 1 (ids 1-12): goals_for=3 -> Nico 2 + Otto(sub) 1; assists Jasper 2 + Felix 1
INSERT INTO player_match_stats (id, match_id, player_id, goals, assists, minutes_played, source) VALUES
(1,  1, 1,  0, 0, 60, 'MANUAL'),
(2,  1, 2,  0, 0, 55, 'MANUAL'),
(3,  1, 3,  0, 0, 55, 'MANUAL'),
(4,  1, 4,  0, 0, 55, 'MANUAL'),
(5,  1, 6,  0, 0, 55, 'MANUAL'),
(6,  1, 8,  0, 0, 50, 'MANUAL'),
(7,  1, 9,  2, 0, 58, 'MANUAL'),
(8,  1, 10, 0, 2, 55, 'MANUAL'),
(9,  1, 11, 0, 1, 50, 'MANUAL'),
(10, 1, 5,  0, 0, 15, 'MANUAL'),
(11, 1, 7,  0, 0, 20, 'MANUAL'),
(12, 1, 12, 1, 0, 18, 'MANUAL'),
-- Match 2 (ids 13-24): featured penalty match — Nico scores (min 27), Jasper assists;
-- outgoing starters 11/9/4 subbed at 38/44/48, incoming subs 7/12/5 on for the remainder
(13, 2, 1,  0, 0, 60, 'MANUAL'),
(14, 2, 2,  0, 0, 60, 'MANUAL'),
(15, 2, 3,  0, 0, 60, 'MANUAL'),
(16, 2, 4,  0, 0, 48, 'MANUAL'),
(17, 2, 6,  0, 0, 60, 'MANUAL'),
(18, 2, 8,  0, 0, 60, 'MANUAL'),
(19, 2, 9,  1, 0, 44, 'MANUAL'),
(20, 2, 10, 0, 1, 60, 'MANUAL'),
(21, 2, 11, 0, 0, 38, 'MANUAL'),
(22, 2, 5,  0, 0, 12, 'MANUAL'),
(23, 2, 7,  0, 0, 22, 'MANUAL'),
(24, 2, 12, 0, 0, 16, 'MANUAL'),
-- Match 3 (ids 25-36): goals_for=2 -> Nico 1 + Otto 1; assist Jasper 1
(25, 3, 1,  0, 0, 60, 'MANUAL'),
(26, 3, 2,  0, 0, 55, 'MANUAL'),
(27, 3, 3,  0, 0, 55, 'MANUAL'),
(28, 3, 5,  0, 0, 55, 'MANUAL'),
(29, 3, 6,  0, 0, 58, 'MANUAL'),
(30, 3, 7,  0, 0, 50, 'MANUAL'),
(31, 3, 9,  1, 0, 60, 'MANUAL'),
(32, 3, 10, 0, 1, 50, 'MANUAL'),
(33, 3, 12, 1, 0, 58, 'MANUAL'),
(34, 3, 4,  0, 0, 20, 'MANUAL'),
(35, 3, 8,  0, 0, 18, 'MANUAL'),
(36, 3, 11, 0, 0, 15, 'MANUAL'),
-- Match 4 (ids 37-48): goals_for=2 -> Otto 1 + Nico(sub) 1; assist Jasper 1
(37, 4, 1,  0, 0, 60, 'MANUAL'),
(38, 4, 3,  0, 0, 55, 'MANUAL'),
(39, 4, 4,  0, 0, 55, 'MANUAL'),
(40, 4, 5,  0, 0, 55, 'MANUAL'),
(41, 4, 7,  0, 0, 55, 'MANUAL'),
(42, 4, 8,  0, 0, 50, 'MANUAL'),
(43, 4, 10, 0, 1, 55, 'MANUAL'),
(44, 4, 11, 0, 0, 50, 'MANUAL'),
(45, 4, 12, 1, 0, 58, 'MANUAL'),
(46, 4, 2,  0, 0, 20, 'MANUAL'),
(47, 4, 6,  0, 0, 18, 'MANUAL'),
(48, 4, 9,  1, 0, 15, 'MANUAL'),
-- Match 5 (ids 49-60): goals_for=1 -> Nico 1; assist Jasper 1
(49, 5, 1,  0, 0, 60, 'MANUAL'),
(50, 5, 2,  0, 0, 55, 'MANUAL'),
(51, 5, 4,  0, 0, 55, 'MANUAL'),
(52, 5, 5,  0, 0, 55, 'MANUAL'),
(53, 5, 6,  0, 0, 55, 'MANUAL'),
(54, 5, 8,  0, 0, 50, 'MANUAL'),
(55, 5, 9,  1, 0, 58, 'MANUAL'),
(56, 5, 10, 0, 1, 50, 'MANUAL'),
(57, 5, 11, 0, 0, 50, 'MANUAL'),
(58, 5, 3,  0, 0, 20, 'MANUAL'),
(59, 5, 7,  0, 0, 18, 'MANUAL'),
(60, 5, 12, 0, 0, 15, 'MANUAL');

-- ── player_match_position_minutes (splits each appearance across 2–3 positions) ───────────
-- Shape is calibrated against the real dev database (measured 2026-09-03): every player
-- appears at several positions, none at only one, and the top share per player sits in the
-- 37-60% band (real: 35-60%, median 47%). This matters for Phase 90 STAT-11 — the old seed
-- gave 11 of 12 players a single position at 100%, under which the per-row opacity rescale
-- being fixed is INVISIBLE, so a sketch comparing visualization candidates against it would
-- decide nothing. Do not flatten this back to one position per appearance.
-- Codes below are post-V16 (Phase 116, D-116-06/07/08): both demo tournaments are 9v9, so
-- LB/RB/CM minutes read LCB/RCB/CDM, exactly as V16 would produce. Those three codes never
-- appear in this block. player_positions keeps them because Preferred Positions are not
-- rewritten. Stats 5 and 6 re-distributed their minutes to avoid a repeated (stat_id, position)
-- pair; stats 29 and 53 swap their CDM and CAM minutes.
-- Documented properties preserved: Jasper Quinn (10) CAM > CDM > RM; Silas Orwin (6) tops at
-- actual CAM though preferred CDM and CM; Otto Lindqvist (12) tops at actual RM though preferred ST
-- — these exercise the preferred-vs-actual distinction. Minutes per stat_id still sum
-- exactly to that row's minutes_played.
INSERT INTO player_match_position_minutes (stat_id, position, minutes) VALUES
-- match 1
(1, 'GK', 42), (1, 'CB', 12), (1, 'RCB', 6), (2, 'RCB', 38), (2, 'RW', 11), (2, 'RM', 6),
(3, 'LCB', 38), (3, 'LW', 11), (3, 'LM', 6), (4, 'CB', 38), (4, 'RCB', 11), (4, 'CDM', 6),
(5, 'CAM', 38), (5, 'CDM', 11), (5, 'LM', 6), (6, 'CDM', 35), (6, 'CAM', 10), (6, 'LM', 5),
(7, 'ST', 40), (7, 'CAM', 12), (7, 'RM', 6), (8, 'CAM', 38), (8, 'CDM', 11), (8, 'RM', 6),
(9, 'LM', 35), (9, 'LCB', 10), (9, 'LW', 5), (10, 'CB', 9), (10, 'LCB', 6), (11, 'RM', 12),
(11, 'CAM', 8), (12, 'RM', 11), (12, 'ST', 7),
-- match 2
(13, 'GK', 42), (13, 'CB', 12), (13, 'RCB', 6), (14, 'RCB', 42), (14, 'RW', 12), (14, 'RM', 6),
(15, 'LW', 42), (15, 'LM', 12), (15, 'CB', 6), (16, 'CB', 33), (16, 'RCB', 10), (16, 'CDM', 5),
(17, 'CDM', 42), (17, 'CAM', 12), (17, 'RM', 6), (18, 'CDM', 42), (18, 'LM', 12),
(18, 'CAM', 6), (19, 'CAM', 31), (19, 'RM', 9), (19, 'CDM', 4), (20, 'CAM', 42), (20, 'CDM', 12),
(20, 'RM', 6), (21, 'LCB', 23), (21, 'LW', 15), (22, 'CB', 7), (22, 'LCB', 5), (23, 'CAM', 13),
(23, 'ST', 9), (24, 'ST', 10), (24, 'CAM', 6),
-- Tournament 2 (Northgate Spring League, matches 3-5) is 9v9 and therefore uses a NINE-position
-- vocabulary only: GK LCB CB RCB LM CDM RM CAM ST. Tournament 1 keeps a wider 11-code spread, so
-- All-Time remains the wide stress case while the DEFAULT Stats tab (tournament 2, newer
-- created_at) shows the realistic 9-column width. Do not widen tournament 2 back past nine.
-- match 3
(25, 'GK', 36), (25, 'CB', 16), (25, 'RCB', 8), (26, 'RCB', 33), (26, 'RM', 15), (26, 'CB', 7),
(27, 'LCB', 33), (27, 'LM', 15), (27, 'CB', 7), (28, 'CB', 33), (28, 'LCB', 15), (28, 'CDM', 7),
(29, 'CAM', 35), (29, 'CDM', 16), (29, 'LM', 7), (30, 'RM', 30), (30, 'ST', 14), (30, 'CDM', 6),
(31, 'ST', 36), (31, 'CAM', 16), (31, 'CDM', 8), (32, 'CAM', 30), (32, 'CDM', 14), (32, 'RM', 6),
(33, 'RM', 35), (33, 'ST', 16), (33, 'CAM', 7), (34, 'CB', 12), (34, 'RCB', 8), (35, 'CDM', 11),
(35, 'LM', 7), (36, 'LM', 9), (36, 'CDM', 6),
-- match 4
(37, 'GK', 36), (37, 'CB', 16), (37, 'RCB', 8), (38, 'LM', 33), (38, 'CB', 15), (38, 'LCB', 7),
(39, 'RCB', 33), (39, 'CB', 15), (39, 'CDM', 7), (40, 'LCB', 33), (40, 'CB', 15), (40, 'CDM', 7),
(41, 'ST', 33), (41, 'RM', 15), (41, 'CDM', 7), (42, 'LM', 30), (42, 'CAM', 14), (42, 'CDM', 6),
(43, 'CDM', 33), (43, 'CAM', 15), (43, 'RM', 7), (44, 'CDM', 30), (44, 'LCB', 14), (44, 'LM', 6),
(45, 'RM', 35), (45, 'ST', 16), (45, 'CAM', 7), (46, 'RM', 12), (46, 'RCB', 8), (47, 'CAM', 11),
(47, 'CDM', 7), (48, 'ST', 9), (48, 'CAM', 6),
-- match 5
(49, 'GK', 36), (49, 'CB', 16), (49, 'LCB', 8), (50, 'RCB', 33), (50, 'CB', 15), (50, 'RM', 7),
(51, 'CB', 33), (51, 'CDM', 15), (51, 'RCB', 7), (52, 'CB', 33), (52, 'CDM', 15), (52, 'LCB', 7),
(53, 'CAM', 33), (53, 'LM', 15), (53, 'CDM', 7), (54, 'CAM', 30), (54, 'CDM', 14), (54, 'LM', 6),
(55, 'ST', 35), (55, 'CDM', 16), (55, 'CAM', 7), (56, 'CAM', 30), (56, 'RM', 14), (56, 'CDM', 6),
(57, 'LCB', 30), (57, 'LM', 14), (57, 'CDM', 6), (58, 'CB', 12), (58, 'LCB', 8), (59, 'RM', 11),
(59, 'CDM', 7), (60, 'RM', 9), (60, 'CAM', 6);

-- ── match_events (only match 2, the featured match — post-V2 event types only) ────────────────
INSERT INTO match_events (id, match_id, player_id, event_type, minute, assist_player_id, player_out_id, is_own_goal, created_at) VALUES
(1, 2, 9,  'GOAL',         27, 10,   NULL, false, now()),
(2, 2, 6,  'YELLOW_CARD',  52, NULL, NULL, false, now()),
(3, 2, 7,  'SUBSTITUTION', 38, NULL, 11,   false, now()),
(4, 2, 12, 'SUBSTITUTION', 44, NULL, 9,    false, now()),
(5, 2, 5,  'SUBSTITUTION', 48, NULL, 4,    false, now());

-- ── team_standings (tournament 2 only — LEAGUE format) ─────────────────────────────────────────
INSERT INTO team_standings (id, tournament_id, team_name, played, won, drawn, lost, goals_for, goals_against, created_at) VALUES
(1, 2, 'Riverbend FC',         3, 1, 1, 1, 5, 5, now()),
(2, 2, 'Kestrel Park United',  1, 0, 0, 1, 0, 2, now()),
(3, 2, 'Milbrook Wanderers',   1, 0, 1, 0, 2, 2, now()),
(4, 2, 'Harborview SC',        1, 1, 0, 0, 3, 1, now());

-- ── player_access_tokens: intentionally empty — no shareable player link may exist in the demo DB ─

-- ── Reset serial sequences so the app can create new rows after seeding ───────────────────────
SELECT setval(pg_get_serial_sequence('players', 'id'), (SELECT MAX(id) FROM players));
SELECT setval(pg_get_serial_sequence('tournaments', 'id'), (SELECT MAX(id) FROM tournaments));
SELECT setval(pg_get_serial_sequence('matches', 'id'), (SELECT MAX(id) FROM matches));
SELECT setval(pg_get_serial_sequence('player_match_stats', 'id'), (SELECT MAX(id) FROM player_match_stats));
SELECT setval(pg_get_serial_sequence('match_events', 'id'), (SELECT MAX(id) FROM match_events));
SELECT setval(pg_get_serial_sequence('team_standings', 'id'), (SELECT MAX(id) FROM team_standings));
