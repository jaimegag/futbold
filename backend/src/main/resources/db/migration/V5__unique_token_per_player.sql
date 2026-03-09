ALTER TABLE player_access_tokens
    ADD CONSTRAINT uq_player_access_tokens_player UNIQUE (player_id);
