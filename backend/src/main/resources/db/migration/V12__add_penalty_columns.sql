ALTER TABLE matches
    ADD COLUMN penalty_for     INTEGER,
    ADD COLUMN penalty_against INTEGER;

ALTER TABLE external_matches
    ADD COLUMN home_penalty INTEGER,
    ADD COLUMN away_penalty INTEGER;
