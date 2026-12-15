import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

export type PokerSession = {
  id: string;
  name: string;
  created_at: string;
  settled: boolean;
};

export type PokerPlayer = {
  id: string;
  session_id: string;
  name: string;
  total_buy_in: number;
  cash_out: number | null;
  created_at: string;
};

export type Big2Game = {
  id: string;
  name: string;
  denomination: number;
  status: string;
  created_at: string;
  updated_at: string;
};

export type Big2Player = {
  id: string;
  game_id: string;
  name: string;
  created_at: string;
};

export type Big2Round = {
  id: string;
  game_id: string;
  round_number: number;
  created_at: string;
};

export type Big2RoundEntry = {
  id: string;
  round_id: string;
  player_id: string;
  cards: number;
  created_at: string;
};
