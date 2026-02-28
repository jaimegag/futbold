-- Players
CREATE TABLE players (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    jersey_number INT NOT NULL UNIQUE,
    photo_url     VARCHAR(500),
    active        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE player_positions (
    player_id BIGINT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    position  VARCHAR(10) NOT NULL,
    PRIMARY KEY (player_id, position)
);

-- Tournaments
CREATE TABLE tournaments (
    id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(200) NOT NULL,
    format     VARCHAR(10) NOT NULL CHECK (format IN ('LEAGUE', 'CUP')),
    season     VARCHAR(50),
    start_date DATE,
    end_date   DATE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Matches
CREATE TABLE matches (
    id            BIGSERIAL PRIMARY KEY,
    tournament_id BIGINT NOT NULL REFERENCES tournaments(id),
    match_date    DATE NOT NULL,
    opponent      VARCHAR(200) NOT NULL,
    venue         VARCHAR(200),
    home_away     VARCHAR(4) CHECK (home_away IN ('HOME', 'AWAY')),
    status        VARCHAR(15) NOT NULL DEFAULT 'SCHEDULED'
                  CHECK (status IN ('SCHEDULED', 'COMPLETED', 'CANCELLED')),
    goals_for     INT,
    goals_against INT,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Match Squads
CREATE TABLE match_squads (
    match_id  BIGINT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    player_id BIGINT NOT NULL REFERENCES players(id),
    PRIMARY KEY (match_id, player_id)
);

-- Player Match Stats (source column enables CSV-import conflict detection in Phase 4)
CREATE TABLE player_match_stats (
    id             BIGSERIAL PRIMARY KEY,
    match_id       BIGINT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    player_id      BIGINT NOT NULL REFERENCES players(id),
    goals          INT NOT NULL DEFAULT 0,
    assists        INT NOT NULL DEFAULT 0,
    minutes_played INT NOT NULL DEFAULT 0,
    source         VARCHAR(15) NOT NULL DEFAULT 'MANUAL'
                   CHECK (source IN ('CSV_IMPORT', 'MANUAL')),
    UNIQUE (match_id, player_id)
);

-- Minutes Per Position within a match (supports STAT-02)
CREATE TABLE player_match_position_minutes (
    stat_id  BIGINT NOT NULL REFERENCES player_match_stats(id) ON DELETE CASCADE,
    position VARCHAR(10) NOT NULL,
    minutes  INT NOT NULL DEFAULT 0,
    PRIMARY KEY (stat_id, position)
);

-- Match Events
CREATE TABLE match_events (
    id         BIGSERIAL PRIMARY KEY,
    match_id   BIGINT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    player_id  BIGINT REFERENCES players(id),
    event_type VARCHAR(20) NOT NULL
               CHECK (event_type IN ('GOAL','ASSIST','YELLOW_CARD','RED_CARD',
                                     'SUBSTITUTION_IN','SUBSTITUTION_OUT')),
    minute     INT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Player Access Tokens (token-based read-only player links for Phase 5)
CREATE TABLE player_access_tokens (
    id         BIGSERIAL PRIMARY KEY,
    player_id  BIGINT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    token      UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_player_match_stats_match  ON player_match_stats(match_id);
CREATE INDEX idx_player_match_stats_player ON player_match_stats(player_id);
CREATE INDEX idx_match_events_match        ON match_events(match_id);
CREATE INDEX idx_player_access_tokens_token ON player_access_tokens(token);
CREATE INDEX idx_matches_tournament        ON matches(tournament_id);
