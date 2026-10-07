-- Phase 116 (POS-10, POS-11): rewrite stored match history so it reads the roles the team played.
--   LB/RB -> LCB/RCB in 7v7 and 9v9, and CM -> CDM in 9v9 only (D-116-02's role map).
--
-- D-116-04 (one-way door): gated on a read-only prod pre-check, run by the operator against
--   prod Cloud SQL on 2026-10-06 BEFORE this file existed. Reply, verbatim:
--     collisions=0 null_squad_size=0
--   Query 3 (rows per format and code V16 reads or writes), verbatim:
--      fmt | position | rows
--     -----+----------+------
--        7 | CM       |   99
--        7 | LB       |   93
--        7 | RB       |   89
--        9 | CM       |   11
--        9 | LB       |   13
--        9 | RB       |   10
--   Zero collisions means the plain UPDATE shape of V7/V14 is safe: no stat holds both a source
--   code and its target code. A collision appearing later violates PRIMARY KEY (stat_id, position)
--   and fails this migration loudly (Flyway rolls the transaction back). Accepted per D-116-04:
--   no merge, no sum, no silent drop.
--
-- D-116-06: the format comes from tournaments.squad_size (no tournament mixes formats).
-- D-116-07: 11v11 is excluded, since LB/RB are real full-backs there. A NULL squad_size is
--   treated as 7, mirroring V13's backfill value (the pre-check measured 0 such rows).
-- D-116-08: all existing 9v9 history was played in 1-2-1-2-2-1, so 9v9 LB/RB and CM are
--   rewritten unconditionally.
--
-- player_positions (every player's Preferred Positions) is deliberately NOT touched: LB, RB and
-- CM stay valid vocabulary, and Preferred Positions are not rewritten.

UPDATE player_match_position_minutes pmp
SET position = CASE pmp.position WHEN 'LB' THEN 'LCB' WHEN 'RB' THEN 'RCB' END
FROM player_match_stats s
JOIN matches m ON m.id = s.match_id
JOIN tournaments t ON t.id = m.tournament_id
WHERE s.id = pmp.stat_id
  AND pmp.position IN ('LB', 'RB')
  AND COALESCE(t.squad_size, 7) IN (7, 9);

UPDATE player_match_position_minutes pmp
SET position = 'CDM'
FROM player_match_stats s
JOIN matches m ON m.id = s.match_id
JOIN tournaments t ON t.id = m.tournament_id
WHERE s.id = pmp.stat_id
  AND pmp.position = 'CM'
  AND COALESCE(t.squad_size, 7) = 9;
