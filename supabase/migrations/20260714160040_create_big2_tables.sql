/*
# Create Big 2 game tables (retry with fixed syntax)

1. New Tables
- `big2_games`: Stores a Big 2 game session with denomination per card
- `big2_players`: Players available in a game (can swap in/out per round)
- `big2_rounds`: Each round within a game
- `big2_round_entries`: Card counts per player per round

2. Security
- Enable RLS on all tables.
- Allow anon + authenticated CRUD on all tables (single-tenant, no auth).
*/

CREATE TABLE IF NOT EXISTS big2_games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'Big 2 Game',
  denomination numeric(10,2) NOT NULL DEFAULT 0.10,
  status text NOT NULL DEFAULT 'in_progress',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE big2_games ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_big2_games" ON big2_games;
CREATE POLICY "anon_select_big2_games" ON big2_games FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_big2_games" ON big2_games;
CREATE POLICY "anon_insert_big2_games" ON big2_games FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_big2_games" ON big2_games;
CREATE POLICY "anon_update_big2_games" ON big2_games FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_big2_games" ON big2_games;
CREATE POLICY "anon_delete_big2_games" ON big2_games FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS big2_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid NOT NULL REFERENCES big2_games(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE big2_players ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_big2_players" ON big2_players;
CREATE POLICY "anon_select_big2_players" ON big2_players FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_big2_players" ON big2_players;
CREATE POLICY "anon_insert_big2_players" ON big2_players FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_big2_players" ON big2_players;
CREATE POLICY "anon_update_big2_players" ON big2_players FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_big2_players" ON big2_players;
CREATE POLICY "anon_delete_big2_players" ON big2_players FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS big2_rounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid NOT NULL REFERENCES big2_games(id) ON DELETE CASCADE,
  round_number integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE big2_rounds ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_big2_rounds" ON big2_rounds;
CREATE POLICY "anon_select_big2_rounds" ON big2_rounds FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_big2_rounds" ON big2_rounds;
CREATE POLICY "anon_insert_big2_rounds" ON big2_rounds FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_big2_rounds" ON big2_rounds;
CREATE POLICY "anon_update_big2_rounds" ON big2_rounds FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_big2_rounds" ON big2_rounds;
CREATE POLICY "anon_delete_big2_rounds" ON big2_rounds FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS big2_round_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  round_id uuid NOT NULL REFERENCES big2_rounds(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES big2_players(id) ON DELETE CASCADE,
  cards integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE big2_round_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_big2_entries" ON big2_round_entries;
CREATE POLICY "anon_select_big2_entries" ON big2_round_entries FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_big2_entries" ON big2_round_entries;
CREATE POLICY "anon_insert_big2_entries" ON big2_round_entries FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_big2_entries" ON big2_round_entries;
CREATE POLICY "anon_update_big2_entries" ON big2_round_entries FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_big2_entries" ON big2_round_entries;
CREATE POLICY "anon_delete_big2_entries" ON big2_round_entries FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_big2_players_game_id ON big2_players(game_id);
CREATE INDEX IF NOT EXISTS idx_big2_rounds_game_id ON big2_rounds(game_id);
CREATE INDEX IF NOT EXISTS idx_big2_entries_round_id ON big2_round_entries(round_id);
CREATE INDEX IF NOT EXISTS idx_big2_entries_player_id ON big2_round_entries(player_id);
