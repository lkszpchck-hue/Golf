-- Add tournament_code column to games table
ALTER TABLE games ADD COLUMN tournament_code VARCHAR(10) NULL;