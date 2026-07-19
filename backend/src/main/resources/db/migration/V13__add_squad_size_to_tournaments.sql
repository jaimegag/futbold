ALTER TABLE tournaments ADD COLUMN squad_size INTEGER;
UPDATE tournaments SET squad_size = 7;
