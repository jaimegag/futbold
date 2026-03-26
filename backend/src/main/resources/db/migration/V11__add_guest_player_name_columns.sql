ALTER TABLE match_events
    ADD COLUMN guest_player_name      VARCHAR(100),
    ADD COLUMN assist_guest_name      VARCHAR(100),
    ADD COLUMN player_out_guest_name  VARCHAR(100);
