-- V2__event_model_and_squad_role.sql
-- Phase 2: Restructure match_events event model and add squad role

-- Step 1: Drop the auto-named inline CHECK constraint on event_type
-- V1 used inline column CHECK => PostgreSQL names it: match_events_event_type_check
ALTER TABLE match_events DROP CONSTRAINT match_events_event_type_check;

-- Step 2: Add new CHECK with post-Phase-2 event types only
-- IMPORTANT: Do NOT include ASSIST, SUBSTITUTION_IN, SUBSTITUTION_OUT
ALTER TABLE match_events
    ADD CONSTRAINT match_events_event_type_check
    CHECK (event_type IN ('GOAL', 'YELLOW_CARD', 'RED_CARD', 'SUBSTITUTION'));

-- Step 3: Add assist_player_id (nullable — only populated for GOAL events)
ALTER TABLE match_events
    ADD COLUMN assist_player_id BIGINT REFERENCES players(id);

-- Step 4: Add player_out_id (nullable — only populated for SUBSTITUTION events, player leaving pitch)
ALTER TABLE match_events
    ADD COLUMN player_out_id BIGINT REFERENCES players(id);

-- Step 5: Add is_own_goal flag (nullable player_id when is_own_goal = true)
-- player_id was already nullable in V1 by design for own goals
ALTER TABLE match_events
    ADD COLUMN is_own_goal BOOLEAN NOT NULL DEFAULT FALSE;

-- Step 6: Add role to match_squads
ALTER TABLE match_squads
    ADD COLUMN role VARCHAR(10) NOT NULL DEFAULT 'STARTER'
    CHECK (role IN ('STARTER', 'SUB'));
