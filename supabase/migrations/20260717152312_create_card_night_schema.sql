/*
# Create Card Night Tracker schema (single-tenant, no auth)

1. New Tables
- `poker_sessions`: A poker night session with a name and timestamp.
- `poker_players`: Players in a poker session with buy-in and cash-out amounts.
- `big2_games`: A Big 2 game with a name and timestamp.
- `big2_players`: Players in a Big 2 game.
- `big2_rounds`: Rounds in a Big 2 game, tracking the winner and multiplier.

2. Security
- RLS enabled on all tables.
- All tables allow anon + authenticated CRUD (single-tenant, intentionally public data).
*/

CREATE TABLE IF NOT EXISTS poker_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'Poker Night',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE poker_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_poker_sessions" ON poker_sessions;
CREATE POLICY "anon_select_poker_sessions" ON poker_sessions FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_poker_sessions" ON poker_sessions;
CREATE POLICY "anon_insert_poker_sessions" ON poker_sessions FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_poker_sessions" ON poker_sessions;
CREATE POLICY "anon_update_poker_sessions" ON poker_sessions FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_poker_sessions" ON poker_sessions;
CREATE POLICY "anon_delete_poker_sessions" ON poker_sessions FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS poker_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES poker_sessions(id) ON DELETE CASCADE,
  name text NOT NULL,
  buy_in numeric NOT NULL DEFAULT 0,
  cash_out numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE poker_players ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_poker_players" ON poker_players;
CREATE POLICY "anon_select_poker_players" ON poker_players FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_poker_players" ON poker_players;
CREATE POLICY "anon_insert_poker_players" ON poker_players FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_poker_players" ON poker_players;
CREATE POLICY "anon_update_poker_players" ON poker_players FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_poker_players" ON poker_players;
CREATE POLICY "anon_delete_poker_players" ON poker_players FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS big2_games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'Big 2 Game',
  created_at timestamptz DEFAULT now()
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
  round_number int NOT NULL DEFAULT 1,
  winner text NOT NULL,
  multiplier numeric NOT NULL DEFAULT 1,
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
