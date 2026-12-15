import type { PokerPlayer, Big2RoundEntry, Big2Player } from '../types';

export type PokerResult = {
  id: string;
  name: string;
  buyIn: number;
  cashOut: number;
  net: number;
};

export type PokerSettlement = {
  from: string;
  to: string;
  amount: number;
};

export function calculateResults(players: PokerPlayer[]): PokerResult[] {
  return players.map((p) => ({
    id: p.id,
    name: p.name,
    buyIn: p.total_buy_in,
    cashOut: p.cash_out ?? 0,
    net: (p.cash_out ?? 0) - p.total_buy_in,
  }));
}

export function calculateSettlements(players: PokerPlayer[]): PokerSettlement[] {
  const results = calculateResults(players);
  const losers = results
    .filter((r) => r.net < 0)
    .map((r) => ({ id: r.id, name: r.name, balance: -r.net }))
    .sort((a, b) => b.balance - a.balance);
  const winners = results
    .filter((r) => r.net > 0)
    .map((r) => ({ id: r.id, name: r.name, balance: r.net }))
    .sort((a, b) => b.balance - a.balance);
  const settlements: PokerSettlement[] = [];
  let li = 0;
  let wi = 0;
  while (li < losers.length && wi < winners.length) {
    const loser = losers[li];
    const winner = winners[wi];
    const amount = Math.min(loser.balance, winner.balance);
    settlements.push({ from: loser.name, to: winner.name, amount: Math.round(100 * amount) / 100 });
    loser.balance -= amount;
    winner.balance -= amount;
    if (loser.balance < 0.01) li++;
    if (winner.balance < 0.01) wi++;
  }
  return settlements;
}

export function calculateRoundAmount(cards: number, denomination: number): number {
  if (cards === 0) return 0;
  const amount = cards * denomination;
  return cards === 13 ? Math.round(2 * amount * 100) / 100 : Math.round(100 * amount) / 100;
}

export type RoundScore = {
  playerId: string;
  playerName: string;
  cards: number;
  amount: number;
};

export function calculateRoundScores(
  entries: Big2RoundEntry[],
  players: Big2Player[],
  denomination: number
): RoundScore[] {
  const winner = entries.find((e) => e.cards === 0);
  return entries.map((e) => {
    const player = players.find((p) => p.id === e.player_id);
    const amount = calculateRoundAmount(e.cards, denomination);
    return {
      playerId: e.player_id,
      playerName: player?.name ?? 'Unknown',
      cards: e.cards,
      amount: e.cards === 0 && winner ? 0 : -amount,
    };
  });
}

export type GameTotal = {
  playerId: string;
  playerName: string;
  total: number;
};

export function calculateGameTotals(
  rounds: Big2RoundEntry[][],
  players: Big2Player[],
  denomination: number
): GameTotal[] {
  const totals = new Map<string, number>();
  for (const p of players) totals.set(p.id, 0);

  for (const entries of rounds) {
    const winner = entries.find((e) => e.cards === 0);
    if (!winner) continue;
    const loserTotal = entries
      .filter((e) => e.player_id !== winner.player_id)
      .reduce((sum, e) => sum + calculateRoundAmount(e.cards, denomination), 0);

    for (const e of entries) {
      const current = totals.get(e.player_id) ?? 0;
      if (e.player_id === winner.player_id) {
        totals.set(e.player_id, current + loserTotal);
      } else {
        totals.set(e.player_id, current - calculateRoundAmount(e.cards, denomination));
      }
    }
  }

  return players.map((p) => ({
    playerId: p.id,
    playerName: p.name,
    total: Math.round(100 * (totals.get(p.id) ?? 0)) / 100,
  }));
}

export type Big2Settlement = {
  from: string;
  to: string;
  amount: number;
};

export function calculateBig2Settlements(totals: GameTotal[]): Big2Settlement[] {
  const losers = totals
    .filter((t) => t.total < 0)
    .map((t) => ({ name: t.playerName, balance: -t.total }))
    .sort((a, b) => b.balance - a.balance);
  const winners = totals
    .filter((t) => t.total > 0)
    .map((t) => ({ name: t.playerName, balance: t.total }))
    .sort((a, b) => b.balance - a.balance);

  const settlements: Big2Settlement[] = [];
  let li = 0;
  let wi = 0;
  while (li < losers.length && wi < winners.length) {
    const loser = losers[li];
    const winner = winners[wi];
    const amount = Math.min(loser.balance, winner.balance);
    settlements.push({ from: loser.name, to: winner.name, amount: Math.round(100 * amount) / 100 });
    loser.balance -= amount;
    winner.balance -= amount;
    if (loser.balance < 0.01) li++;
    if (winner.balance < 0.01) wi++;
  }
  return settlements;
}
