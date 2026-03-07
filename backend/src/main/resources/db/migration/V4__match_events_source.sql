-- Add source tracking to match_events for selective re-import wipe
ALTER TABLE match_events
    ADD COLUMN source VARCHAR(15) NOT NULL DEFAULT 'MANUAL';

ALTER TABLE match_events
    ADD CONSTRAINT match_events_source_check
    CHECK (source IN ('CSV_IMPORT', 'MANUAL'));

-- Index for efficient re-import detection and selective delete
CREATE INDEX idx_match_events_source ON match_events(match_id, source);
