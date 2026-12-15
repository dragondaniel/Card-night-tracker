import { supabase } from './supabase';
import type {
  PokerSession,
  PokerPlayer,
  Big2Game,
  Big2Player,
  Big2Round,
  Big2RoundEntry,
  RoundWithEntries,
} from '../types';

export async function getPokerSession(sessionId: string): Promise<PokerSession | null> {
  const { data, error } = await supabase
    .from('poker_sessions')
    .select('*')
    .eq('id', sessionId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createPokerSession(name: string): Promise<PokerSession> {
  const { data, error } = await supabase
    .from('poker_sessions')
    .insert({ name, settled: false })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getLatestPokerSession(): Promise<PokerSession | null> {
  const { data, error } = await supabase
    .from('poker_sessions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getPokerPlayers(sessionId: string): Promise<PokerPlayer[]> {
  const { data, error } = await supabase
    .from('poker_players')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at');
  if (error) throw error;
  return data || [];
}

export async function addPokerPlayer(sessionId: string, name: string): Promise<PokerPlayer> {
  const { data, error } = await supabase
    .from('poker_players')
    .insert({ session_id: sessionId, name, total_buy_in: 0, cash_out: null })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updatePokerPlayer(
  id: string,
  updates: Partial<Pick<PokerPlayer, 'total_buy_in' | 'cash_out'>>
): Promise<void> {
  const { error } = await supabase.from('poker_players').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deletePokerPlayer(id: string): Promise<void> {
  const { error } = await supabase.from('poker_players').delete().eq('id', id);
  if (error) throw error;
}

export async function deletePokerSession(id: string): Promise<void> {
  const { error } = await supabase.from('poker_sessions').delete().eq('id', id);
  if (error) throw error;
}

export async function getBig2Games(): Promise<Big2Game[]> {
  const { data, error } = await supabase
    .from('big2_games')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getBig2Game(id: string): Promise<Big2Game | null> {
  const { data, error } = await supabase
    .from('big2_games')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createBig2Game(name: string, denomination: number): Promise<Big2Game> {
  const { data, error } = await supabase
    .from('big2_games')
    .insert({ name, denomination, status: 'in_progress' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBig2Game(id: string): Promise<void> {
  const { error } = await supabase.from('big2_games').delete().eq('id', id);
  if (error) throw error;
}

export async function getBig2Players(gameId: string): Promise<Big2Player[]> {
  const { data, error } = await supabase
    .from('big2_players')
    .select('*')
    .eq('game_id', gameId)
    .order('created_at');
  if (error) throw error;
  return data || [];
}

export async function addBig2Player(gameId: string, name: string): Promise<Big2Player> {
  const { data, error } = await supabase
    .from('big2_players')
    .insert({ game_id: gameId, name })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBig2Player(id: string): Promise<void> {
  const { error } = await supabase.from('big2_players').delete().eq('id', id);
  if (error) throw error;
}

export async function getBig2Rounds(gameId: string): Promise<RoundWithEntries[]> {
  const { data: rounds, error: roundsError } = await supabase
    .from('big2_rounds')
    .select('*')
    .eq('game_id', gameId)
    .order('round_number');
  if (roundsError) throw roundsError;
  if (!rounds || rounds.length === 0) return [];

  const roundIds = rounds.map((r: Big2Round) => r.id);
  const { data: entries, error: entriesError } = await supabase
    .from('big2_round_entries')
    .select('*')
    .in('round_id', roundIds)
    .order('created_at');
  if (entriesError) throw entriesError;

  return rounds.map((round: Big2Round) => ({
    round,
    entries: (entries || []).filter((e: Big2RoundEntry) => e.round_id === round.id),
  }));
}

export async function createBig2Round(
  gameId: string,
  roundNumber: number,
  entries: { player_id: string; cards: number }[]
): Promise<void> {
  const { data: round, error: roundError } = await supabase
    .from('big2_rounds')
    .insert({ game_id: gameId, round_number: roundNumber })
    .select()
    .single();
  if (roundError) throw roundError;

  const entryInserts = entries.map((e) => ({
    round_id: round.id,
    player_id: e.player_id,
    cards: e.cards,
  }));
  const { error: entriesError } = await supabase.from('big2_round_entries').insert(entryInserts);
  if (entriesError) throw entriesError;
}

export async function deleteBig2Round(roundId: string): Promise<void> {
  const { error } = await supabase.from('big2_rounds').delete().eq('id', roundId);
  if (error) throw error;
}
