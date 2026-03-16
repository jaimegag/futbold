CREATE TABLE import_log (
    id            BIGSERIAL PRIMARY KEY,
    imported_at   TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    filename      VARCHAR(255) NOT NULL,
    row_count     INTEGER NOT NULL,
    match_id      BIGINT REFERENCES matches(id) ON DELETE SET NULL
);
