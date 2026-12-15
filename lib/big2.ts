import type { Big2RoundEntry, Big2Player } from '@/lib/storage';

export type RoundScore = {
  playerId: string;
  playerName: string;
  cards: number;
  amount: number;
};

export type GameTotal = {
  playerId: string;
  playerName: string;
  total: number;
};

export function calculateRoundAmount(
  cards: number,
  denomination: number
): number {
  if (cards === 0) return 0;
  const base = cards * denomination;
  return cards === 13 ? Math.round(base * 2 * 100) / 100 : Math.round(base * 100) / 100;
}

export function calculateRoundScores(
  entries: Big2RoundEntry[],
  players: Big2Player[],
  denomination: number
): RoundScore[] {
  const winner = entries.find((e) => e.cards === 0);
  return entries.map((entry) => {
    const player = players.find((p) => p.id === entry.player_id);
    const amount = calculateRoundAmount(entry.cards, denomination);
    return {
      playerId: entry.player_id,
      playerName: player?.name ?? 'Unknown',
      cards: entry.cards,
      amount: entry.cards === 0 && winner ? 0 : -amount,
    };
  });
}

export function calculateGameTotals(
  allRoundEntries: Big2RoundEntry[][],
  players: Big2Player[],
  denomination: number
): GameTotal[] {
  const totals = new Map<string, number>();

  for (const player of players) {
    totals.set(player.id, 0);
  }

  for (const entries of allRoundEntries) {
    const winner = entries.find((e) => e.cards === 0);
    if (!winner) continue;

    const winnerTotal = entries
      .filter((e) => e.player_id !== winner.player_id)
      .reduce((sum, e) => sum + calculateRoundAmount(e.cards, denomination), 0);

    for (const entry of entries) {
      const current = totals.get(entry.player_id) ?? 0;
      if (entry.player_id === winner.player_id) {
        totals.set(entry.player_id, Math.round((current + winnerTotal) * 100) / 100);
      } else {
        const lost = calculateRoundAmount(entry.cards, denomination);
        totals.set(entry.player_id, Math.round((current - lost) * 100) / 100);
      }
    }
  }

  return players.map((player) => ({
    playerId: player.id,
    playerName: player.name,
    total: Math.round((totals.get(player.id) ?? 0) * 100) / 100,
  }));
}

export type Big2Settlement = {
  from: string;
  to: string;
  amount: number;
};

export function calculateBig2Settlements(totals: GameTotal[]): Big2Settlement[] {
  const debtors = totals
    .filter((t) => t.total < 0)
    .map((t) => ({ name: t.playerName, balance: -t.total }))
    .sort((a, b) => b.balance - a.balance);

  const creditors = totals
    .filter((t) => t.total > 0)
    .map((t) => ({ name: t.playerName, balance: t.total }))
    .sort((a, b) => b.balance - a.balance);

  const settlements: Big2Settlement[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const transfer = Math.min(debtor.balance, creditor.balance);

    settlements.push({
      from: debtor.name,
      to: creditor.name,
      amount: Math.round(transfer * 100) / 100,
    });

    debtor.balance -= transfer;
    creditor.balance -= transfer;

    if (debtor.balance < 0.01) i++;
    if (creditor.balance < 0.01) j++;
  }

  return settlements;
}
