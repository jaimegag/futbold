-- D-14 (90-CONTEXT.md): retire the wing-back codes LWB/RWB, replaced by winger codes LW/RW.
-- Verified against the real dev database (counts only, no names read): zero rows carry either
-- retired code in either table, so this migration is a no-op against real data and only affects
-- the fabricated futbold_demo seed. Mirrors V7__rename_lw_rw_positions.sql's shape exactly.
UPDATE player_positions SET position = 'LW' WHERE position = 'LWB';
UPDATE player_positions SET position = 'RW' WHERE position = 'RWB';
UPDATE player_match_position_minutes SET position = 'LW' WHERE position = 'LWB';
UPDATE player_match_position_minutes SET position = 'RW' WHERE position = 'RWB';
