/*
# Poker Buy-in/Cash-out Calculator Tables

1. New Tables
- `poker_sessions`: represents a single poker game night
  - `id` (uuid, primary key)
  - `name` (text, name of the session, e.g. "Friday Night")
  - `created_at` (timestamptz)
  - `settled` (boolean, whether the session has been finalized)
- `poker_players`: players within a session
  - `id` (uuid, primary key)
  - `session_id` (uuid, FK to poker_sessions, cascade delete)
  - `name` (text, player display name)
  - `total_buy_in` (numeric, total amount bought in across re-buys)
  - `cash_out` (numeric, amount the player cashed out with, nullable until they cash out)
  - `created_at` (timestamptz)

2. Security
- Enable RLS on both tables.
- Single-tenant app with no sign-in: allow anon + authenticated full CRUD
  because the data is intentionally shared/public on this device.

3. Notes
- `total_buy_in` accumulates each re-buy (buttons add £5/£10/£15/custom).
- `cash_out` is set once when the player finishes.
- Profit/loss = cash_out - total_buy_in, computed in the app.
*/

CREATE TABLE IF NOT EXISTS poker_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'Poker Night',
  created_at timestamptz NOT NULL DEFAULT now(),
  settled boolean NOT NULL DEFAULT false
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
  total_buy_in numeric NOT NULL DEFAULT 0,
  cash_out numeric,
  created_at timestamptz NOT NULL DEFAULT now()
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

CREATE INDEX IF NOT EXISTS idx_poker_players_session_id ON poker_players(session_id);
