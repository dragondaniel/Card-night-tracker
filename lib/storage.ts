import AsyncStorage from '@react-native-async-storage/async-storage';

// ---- Types (mirrors the old Supabase types, minus server-generated fields) ----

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

// ---- ID + time helpers ----

export function generateId(): string {
  return (
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 10)
  );
}

export function now(): string {
  return new Date().toISOString();
}

// ---- Generic collection helpers ----

async function readCollection<T>(key: string): Promise<T[]> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

async function writeCollection<T>(key: string, items: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(items));
}

// ---- Poker ----

const POKER_SESSIONS_KEY = 'poker_sessions';
const POKER_PLAYERS_KEY = 'poker_players';

export async function getPokerSessions(): Promise<PokerSession[]> {
  const sessions = await readCollection<PokerSession>(POKER_SESSIONS_KEY);
  return sessions.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function createPokerSession(name: string): Promise<PokerSession> {
  const sessions = await readCollection<PokerSession>(POKER_SESSIONS_KEY);
  const session: PokerSession = {
    id: generateId(),
    name,
    created_at: now(),
    settled: false,
  };
  sessions.push(session);
  await writeCollection(POKER_SESSIONS_KEY, sessions);
  return session;
}

export async function getPokerPlayers(sessionId: string): Promise<PokerPlayer[]> {
  const players = await readCollection<PokerPlayer>(POKER_PLAYERS_KEY);
  return players
    .filter((p) => p.session_id === sessionId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export async function addPokerPlayer(sessionId: string, name: string): Promise<PokerPlayer> {
  const players = await readCollection<PokerPlayer>(POKER_PLAYERS_KEY);
  const player: PokerPlayer = {
    id: generateId(),
    session_id: sessionId,
    name,
    total_buy_in: 0,
    cash_out: null,
    created_at: now(),
  };
  players.push(player);
  await writeCollection(POKER_PLAYERS_KEY, players);
  return player;
}

export async function updatePokerPlayer(id: string, patch: Partial<PokerPlayer>): Promise<void> {
  const players = await readCollection<PokerPlayer>(POKER_PLAYERS_KEY);
  const idx = players.findIndex((p) => p.id === id);
  if (idx === -1) return;
  players[idx] = { ...players[idx], ...patch };
  await writeCollection(POKER_PLAYERS_KEY, players);
}

export async function deletePokerPlayer(id: string): Promise<void> {
  const players = await readCollection<PokerPlayer>(POKER_PLAYERS_KEY);
  await writeCollection(
    POKER_PLAYERS_KEY,
    players.filter((p) => p.id !== id)
  );
}

export async function deletePokerPlayersForSession(sessionId: string): Promise<void> {
  const players = await readCollection<PokerPlayer>(POKER_PLAYERS_KEY);
  await writeCollection(
    POKER_PLAYERS_KEY,
    players.filter((p) => p.session_id !== sessionId)
  );
}

// ---- Big2 ----

const BIG2_GAMES_KEY = 'big2_games';
const BIG2_PLAYERS_KEY = 'big2_players';
const BIG2_ROUNDS_KEY = 'big2_rounds';
const BIG2_ENTRIES_KEY = 'big2_round_entries';

export async function getBig2Games(): Promise<Big2Game[]> {
  const games = await readCollection<Big2Game>(BIG2_GAMES_KEY);
  return games.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export async function createBig2Game(name: string, denomination: number): Promise<Big2Game> {
  const games = await readCollection<Big2Game>(BIG2_GAMES_KEY);
  const game: Big2Game = {
    id: generateId(),
    name,
    denomination,
    status: 'in_progress',
    created_at: now(),
    updated_at: now(),
  };
  games.push(game);
  await writeCollection(BIG2_GAMES_KEY, games);
  return game;
}

export async function deleteBig2Game(id: string): Promise<void> {
  const games = await readCollection<Big2Game>(BIG2_GAMES_KEY);
  await writeCollection(
    BIG2_GAMES_KEY,
    games.filter((g) => g.id !== id)
  );
  // cascade delete players, rounds, entries
  const players = await readCollection<Big2Player>(BIG2_PLAYERS_KEY);
  await writeCollection(
    BIG2_PLAYERS_KEY,
    players.filter((p) => p.game_id !== id)
  );
  const rounds = await readCollection<Big2Round>(BIG2_ROUNDS_KEY);
  const roundIds = new Set(rounds.filter((r) => r.game_id === id).map((r) => r.id));
  await writeCollection(
    BIG2_ROUNDS_KEY,
    rounds.filter((r) => r.game_id !== id)
  );
  const entries = await readCollection<Big2RoundEntry>(BIG2_ENTRIES_KEY);
  await writeCollection(
    BIG2_ENTRIES_KEY,
    entries.filter((e) => !roundIds.has(e.round_id))
  );
}

export async function getBig2Players(gameId: string): Promise<Big2Player[]> {
  const players = await readCollection<Big2Player>(BIG2_PLAYERS_KEY);
  return players
    .filter((p) => p.game_id === gameId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export async function addBig2Player(gameId: string, name: string): Promise<Big2Player> {
  const players = await readCollection<Big2Player>(BIG2_PLAYERS_KEY);
  const player: Big2Player = {
    id: generateId(),
    game_id: gameId,
    name,
    created_at: now(),
  };
  players.push(player);
  await writeCollection(BIG2_PLAYERS_KEY, players);
  return player;
}

export async function deleteBig2Player(id: string): Promise<void> {
  const players = await readCollection<Big2Player>(BIG2_PLAYERS_KEY);
  await writeCollection(
    BIG2_PLAYERS_KEY,
    players.filter((p) => p.id !== id)
  );
}

export async function getBig2Rounds(gameId: string): Promise<Big2Round[]> {
  const rounds = await readCollection<Big2Round>(BIG2_ROUNDS_KEY);
  return rounds
    .filter((r) => r.game_id === gameId)
    .sort((a, b) => a.round_number - b.round_number);
}

export async function getBig2RoundEntries(roundId: string): Promise<Big2RoundEntry[]> {
  const entries = await readCollection<Big2RoundEntry>(BIG2_ENTRIES_KEY);
  return entries.filter((e) => e.round_id === roundId);
}

export async function addBig2Round(
  gameId: string,
  roundNumber: number,
  entries: { player_id: string; cards: number }[]
): Promise<Big2Round> {
  const rounds = await readCollection<Big2Round>(BIG2_ROUNDS_KEY);
  const round: Big2Round = {
    id: generateId(),
    game_id: gameId,
    round_number: roundNumber,
    created_at: now(),
  };
  rounds.push(round);
  await writeCollection(BIG2_ROUNDS_KEY, rounds);

  const allEntries = await readCollection<Big2RoundEntry>(BIG2_ENTRIES_KEY);
  for (const e of entries) {
    allEntries.push({
      id: generateId(),
      round_id: round.id,
      player_id: e.player_id,
      cards: e.cards,
      created_at: now(),
    });
  }
  await writeCollection(BIG2_ENTRIES_KEY, allEntries);

  // touch game updated_at
  const games = await readCollection<Big2Game>(BIG2_GAMES_KEY);
  const idx = games.findIndex((g) => g.id === gameId);
  if (idx !== -1) {
    games[idx] = { ...games[idx], updated_at: now() };
    await writeCollection(BIG2_GAMES_KEY, games);
  }

  return round;
}

export async function deleteBig2Round(roundId: string): Promise<void> {
  const rounds = await readCollection<Big2Round>(BIG2_ROUNDS_KEY);
  await writeCollection(
    BIG2_ROUNDS_KEY,
    rounds.filter((r) => r.id !== roundId)
  );
  const entries = await readCollection<Big2RoundEntry>(BIG2_ENTRIES_KEY);
  await writeCollection(
    BIG2_ENTRIES_KEY,
    entries.filter((e) => e.round_id !== roundId)
  );
}
