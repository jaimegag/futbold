-- Phase 117 (IMPT-17, IMPT-18): store the formation a match was played in, on the match itself.
--
-- D-117-01: Option B. The formation is chosen at CSV import and stored on the match, so a re-import
--   reads the stored value instead of silently defaulting to the wrong one.
-- D-117-02: matches.formation is nullable and holds exactly '1-2-1-2-2-1', '1-3-2-3' or NULL (the
--   CHECK below). Every existing 9v9 match is backfilled to '1-2-1-2-2-1'; every other format keeps
--   NULL. A 9v9 match created later outside import also stores NULL, and is read as 1-2-1-2-2-1.
-- D-116-08: all existing 9v9 history was played in 1-2-1-2-2-1, so the backfill is unconditional.
-- D-116-06/07: the format comes from tournaments.squad_size (no tournament mixes formats). A NULL
--   squad_size is treated as 7, mirroring V13's backfill value and V16's predicate.
--
-- player_match_position_minutes and player_positions are deliberately NOT touched: no re-labelling
-- of history and no rewriting of Preferred Positions. tournaments is read only through the join.

ALTER TABLE matches
  ADD COLUMN formation VARCHAR(16)
  CONSTRAINT matches_formation_check CHECK (formation IN ('1-2-1-2-2-1', '1-3-2-3'));

UPDATE matches m
SET formation = '1-2-1-2-2-1'
FROM tournaments t
WHERE t.id = m.tournament_id
  AND COALESCE(t.squad_size, 7) = 9;
