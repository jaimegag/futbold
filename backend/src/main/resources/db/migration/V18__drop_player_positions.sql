-- Phase 123 (POS-12, POS-13, POS-14): drop the Preferred Positions table.
--
-- D-04: the rows were exported from Cloud SQL to the untracked local/preferred-positions-<YYYYMMDD>.csv
--   before this migration reached prod.
-- D-05: no entity maps player_positions any more, so dropping it at boot races nothing.
--
-- V1 created the table, V7 and V14 renamed codes in it, V16 and V17 left it alone, and V18 is the
-- first migration to remove a table. There is deliberately no IF EXISTS: the table always exists
-- after V1, and a missing table must fail loudly.

DROP TABLE player_positions;
