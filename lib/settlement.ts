import type { PokerPlayer } from '@/lib/storage';

export type Settlement = {
  from: string;
  to: string;
  amount: number;
};

export type PlayerResult = {
  id: string;
  name: string;
  buyIn: number;
  cashOut: number;
  net: number;
};

export function calculateResults(players: PokerPlayer[]): PlayerResult[] {
  return players.map((p) => ({
    id: p.id,
    name: p.name,
    buyIn: p.total_buy_in,
    cashOut: p.cash_out ?? 0,
    net: (p.cash_out ?? 0) - p.total_buy_in,
  }));
}

export function calculateSettlements(players: PokerPlayer[]): Settlement[] {
  const results = calculateResults(players);

  const debtors = results
    .filter((r) => r.net < 0)
    .map((r) => ({ id: r.id, name: r.name, balance: -r.net }))
    .sort((a, b) => b.balance - a.balance);

  const creditors = results
    .filter((r) => r.net > 0)
    .map((r) => ({ id: r.id, name: r.name, balance: r.net }))
    .sort((a, b) => b.balance - a.balance);

  const settlements: Settlement[] = [];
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
