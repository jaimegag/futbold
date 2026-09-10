ALTER TABLE tournaments ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT false;
-- D-05: partial unique index enforces at-most-one-active-tournament from every write path
-- (service, bad import, manual psql), not just from TournamentService.activate.
CREATE UNIQUE INDEX tournaments_is_active_unique ON tournaments (is_active) WHERE is_active;
