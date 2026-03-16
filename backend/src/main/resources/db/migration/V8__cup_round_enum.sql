ALTER TABLE matches
  ADD CONSTRAINT chk_matches_round
  CHECK (round IN ('ROUND_OF_16', 'QUARTER_FINAL', 'SEMI_FINAL', 'FINAL') OR round IS NULL);
