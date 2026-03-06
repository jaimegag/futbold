-- 1. Replace source CHECK constraint on player_match_stats
ALTER TABLE player_match_stats DROP CONSTRAINT player_match_stats_source_check;
ALTER TABLE player_match_stats
    ADD CONSTRAINT player_match_stats_source_check
    CHECK (source IN ('CSV_IMPORT', 'MANUAL', 'EVENT_DERIVED'));

-- 2. Add round column to matches
ALTER TABLE matches ADD COLUMN round VARCHAR(100);

-- 3. Create team_standings table
CREATE TABLE team_standings (
    id            BIGSERIAL PRIMARY KEY,
    tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    team_name     VARCHAR(200) NOT NULL,
    played        INT NOT NULL DEFAULT 0,
    won           INT NOT NULL DEFAULT 0,
    drawn         INT NOT NULL DEFAULT 0,
    lost          INT NOT NULL DEFAULT 0,
    goals_for     INT NOT NULL DEFAULT 0,
    goals_against INT NOT NULL DEFAULT 0,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (tournament_id, team_name)
);
CREATE INDEX idx_team_standings_tournament ON team_standings(tournament_id);

-- 4. Create external_matches table
CREATE TABLE external_matches (
    id            BIGSERIAL PRIMARY KEY,
    tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    round         VARCHAR(100) NOT NULL,
    home_team     VARCHAR(200) NOT NULL,
    away_team     VARCHAR(200) NOT NULL,
    home_score    INT,
    away_score    INT,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_external_matches_tournament ON external_matches(tournament_id);
