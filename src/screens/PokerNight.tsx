import { useState, useEffect, useCallback } from 'react';
import {
  getPokerPlayers,
  addPokerPlayer,
  updatePokerPlayer,
  deletePokerPlayer,
  getLatestPokerSession,
  createPokerSession,
} from '../lib/db';
import { calculateResults, calculateSettlements } from '../lib/calculations';
import { formatMoney } from '../lib/format';
import { HamburgerButton } from '../components/MenuDrawer';
import type { PokerPlayer } from '../types';
import { Plus, X, Check, Trash2, Scale, TrendingUp, TrendingDown, Users } from 'lucide-react';

const QUICK_AMOUNTS = [5, 10, 15, 20, 25];

export default function PokerNight() {
  const [players, setPlayers] = useState<PokerPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [newName, setNewName] = useState('');
  const [buyInPlayer, setBuyInPlayer] = useState<PokerPlayer | null>(null);
  const [buyInAmount, setBuyInAmount] = useState('');
  const [cashOutPlayer, setCashOutPlayer] = useState<PokerPlayer | null>(null);
  const [cashOutAmount, setCashOutAmount] = useState('');
  const [cashOutError, setCashOutError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPlayers = useCallback(async () => {
    if (!sessionId) return;
    try {
      const data = await getPokerPlayers(sessionId);
      setPlayers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load players');
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    (async () => {
      try {
        let session = await getLatestPokerSession();
        if (!session) {
          session = await createPokerSession('Poker Night');
        }
        setSessionId(session.id);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load session');
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (sessionId) loadPlayers();
  }, [sessionId, loadPlayers]);

  const handleAddPlayer = async () => {
    if (!newName.trim() || !sessionId) return;
    try {
      const player = await addPokerPlayer(sessionId, newName.trim());
      setPlayers([...players, player]);
      setNewName('');
      setShowAddPlayer(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add player');
    }
  };

  const handleDeletePlayer = async (id: string) => {
    try {
      await deletePokerPlayer(id);
      setPlayers(players.filter((p) => p.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete player');
    }
  };

  const handleAddBuyIn = async (playerId: string, amount: number) => {
    const player = players.find((p) => p.id === playerId);
    if (!player) return;
    const newTotal = player.total_buy_in + amount;
    try {
      await updatePokerPlayer(playerId, { total_buy_in: newTotal });
      setPlayers(players.map((p) => (p.id === playerId ? { ...p, total_buy_in: newTotal } : p)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update buy-in');
    }
  };

  const handleCashOut = async (playerId: string, amount: number) => {
    try {
      await updatePokerPlayer(playerId, { cash_out: amount });
      setPlayers(players.map((p) => (p.id === playerId ? { ...p, cash_out: amount } : p)));
      setCashOutAmount('');
      setCashOutPlayer(null);
      setCashOutError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update cash out');
    }
  };

  const totalBuyIn = players.reduce((sum, p) => sum + p.total_buy_in, 0);
  const totalCashOut = players.reduce((sum, p) => sum + (p.cash_out ?? 0), 0);
  const potRemaining = totalBuyIn - totalCashOut;

  const results = calculateResults(players);
  const settlements = calculateSettlements(players);
  const winners = results.filter((r) => r.net > 0).sort((a, b) => b.net - a.net);
  const losers = results.filter((r) => r.net < 0).sort((a, b) => a.net - b.net);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800 px-5 py-4 pt-[calc(1rem+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <HamburgerButton />
            <div>
              <h1 className="text-xl font-bold text-slate-100">Poker Night</h1>
              <p className="text-sm text-slate-400">
                {players.length} {players.length === 1 ? 'player' : 'players'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowAddPlayer(true)}
            className="flex items-center gap-1.5 bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white px-4 py-2 rounded-xl font-semibold text-sm transition-colors"
          >
            <Plus size={18} strokeWidth={2.5} />
            Add Player
          </button>
        </div>
      </div>

      <div className="px-5 py-4 space-y-3 pb-24">
        {error && (
          <div className="flex items-center justify-between bg-red-950 border border-red-800 rounded-xl px-4 py-3">
            <span className="text-sm text-red-300">{error}</span>
            <button onClick={() => setError(null)}>
              <X size={16} className="text-red-400" />
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-slate-700 border-t-sky-500 rounded-full animate-spin" />
          </div>
        ) : players.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Users size={48} strokeWidth={1.5} className="mb-3" />
            <p className="text-lg font-semibold text-slate-400">No players yet</p>
            <p className="text-sm">Tap the button below to add your first player</p>
          </div>
        ) : (
          <>
            {players.map((p) => {
              const profit = (p.cash_out ?? 0) - p.total_buy_in;
              const cashedOut = p.cash_out !== null;
              return (
                <div
                  key={p.id}
                  className={`rounded-2xl p-4 border ${
                    cashedOut
                      ? 'bg-slate-900 border-slate-800'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <span className="text-lg font-bold text-slate-100">{p.name}</span>
                      <p className="text-sm text-slate-400 mt-0.5">
                        Buy-in: {formatMoney(p.total_buy_in)}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeletePlayer(p.id)}
                      className="text-slate-600 hover:text-red-400 transition-colors p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {cashedOut ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-400">Cashed out</span>
                        <span className="text-sm font-semibold text-slate-200">
                          {formatMoney(p.cash_out!)}
                        </span>
                      </div>
                      <div
                        className={`flex items-center justify-between rounded-lg px-3 py-2 ${
                          profit > 0
                            ? 'bg-emerald-950/50'
                            : profit < 0
                            ? 'bg-red-950/50'
                            : 'bg-slate-800/50'
                        }`}
                      >
                        <span className="text-sm text-slate-400">
                          {profit > 0 ? 'Profit' : profit < 0 ? 'Loss' : 'Even'}
                        </span>
                        <span
                          className={`text-sm font-bold ${
                            profit > 0
                              ? 'text-emerald-400'
                              : profit < 0
                              ? 'text-red-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {profit > 0 ? '+' : ''}
                          {formatMoney(profit)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setBuyInPlayer(p);
                          setBuyInAmount('');
                        }}
                        className="flex-1 bg-sky-500 hover:bg-sky-600 text-white py-2.5 rounded-lg font-semibold text-sm transition-colors"
                      >
                        Add Buy-in
                      </button>
                      <button
                        onClick={() => {
                          setCashOutPlayer(p);
                          setCashOutAmount(p.cash_out !== null ? String(p.cash_out) : '');
                          setCashOutError(null);
                        }}
                        className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 rounded-lg font-semibold text-sm transition-colors border border-slate-700"
                      >
                        Cash Out
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mt-4">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Total Buy-in
                  </p>
                  <p className="text-lg font-bold text-slate-200 mt-1">
                    {formatMoney(totalBuyIn)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Cashed Out
                  </p>
                  <p className="text-lg font-bold text-slate-200 mt-1">
                    {formatMoney(totalCashOut)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Left in Pot
                  </p>
                  <p
                    className={`text-lg font-bold mt-1 ${
                      potRemaining > 0 ? 'text-amber-400' : 'text-slate-200'
                    }`}
                  >
                    {formatMoney(potRemaining)}
                  </p>
                </div>
              </div>
            </div>

            {settlements.length > 0 && (
              <div className="bg-amber-950/30 border border-amber-800 rounded-2xl p-4 mt-4">
                <div className="flex items-center gap-2 mb-4">
                  <Scale size={20} className="text-amber-400" />
                  <span className="text-base font-bold text-amber-200">Settlement</span>
                </div>
                <div className="space-y-2 mb-4">
                  {results
                    .sort((a, b) => b.net - a.net)
                    .map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between"
                      >
                        <span className="text-sm text-slate-300">{r.name}</span>
                        <span
                          className={`text-sm font-bold ${
                            r.net > 0
                              ? 'text-emerald-400'
                              : r.net < 0
                              ? 'text-red-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {r.net > 0 ? '+' : ''}
                          {formatMoney(r.net)}
                        </span>
                      </div>
                    ))}
                </div>
                {settlements.length > 0 && (
                  <div className="border-t border-amber-800/50 pt-3 space-y-2">
                    {settlements.map((s, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-slate-300">{s.from}</span>
                        <span className="text-amber-400 font-semibold">
                          {formatMoney(s.amount)}
                        </span>
                        <span className="text-slate-300">{s.to}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {winners.length > 0 && losers.length > 0 && settlements.length === 0 && (
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="bg-emerald-950/30 border border-emerald-800 rounded-2xl p-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <TrendingUp size={14} className="text-emerald-400" />
                    <span className="text-sm font-semibold text-emerald-300">Winners</span>
                  </div>
                  {winners.map((w) => (
                    <div key={w.id} className="text-sm text-slate-300">
                      {w.name} +{formatMoney(w.net)}
                    </div>
                  ))}
                </div>
                <div className="bg-red-950/30 border border-red-800 rounded-2xl p-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <TrendingDown size={14} className="text-red-400" />
                    <span className="text-sm font-semibold text-red-300">Losers</span>
                  </div>
                  {losers.map((l) => (
                    <div key={l.id} className="text-sm text-slate-300">
                      {l.name} {formatMoney(l.net)}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showAddPlayer && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-start justify-center animate-fade-in"
          onClick={() => setShowAddPlayer(false)}
        >
          <div
            className="w-full max-w-md bg-slate-900 border-b border-slate-800 rounded-b-2xl pt-[calc(1.5rem+env(safe-area-inset-top))] px-5 pb-5 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-slate-100">Add Player</h2>
              <button
                onClick={() => setShowAddPlayer(false)}
                className="text-slate-500 hover:text-slate-300"
              >
                <X size={22} />
              </button>
            </div>
            <div className="flex gap-2.5">
              <input
                type="text"
                value={newName}
                autoFocus
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
                placeholder="e.g. John"
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3.5 text-slate-100 text-base font-semibold focus:outline-none focus:border-sky-500"
              />
              <button
                onClick={handleAddPlayer}
                disabled={!newName.trim()}
                className="w-[52px] h-[52px] rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-700 flex items-center justify-center transition-colors"
              >
                <Check size={22} className="text-slate-100" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>
      )}

      {buyInPlayer && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center animate-fade-in"
          onClick={() => setBuyInPlayer(null)}
        >
          <div
            className="w-full max-w-sm bg-slate-900 rounded-2xl p-5 mx-4 border border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-100">
                Add buy-in for {buyInPlayer.name}
              </h2>
              <button
                onClick={() => setBuyInPlayer(null)}
                className="text-slate-500 hover:text-slate-300"
              >
                <X size={22} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2.5 mb-5">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  onClick={() => {
                    handleAddBuyIn(buyInPlayer.id, amt);
                    setBuyInPlayer(null);
                  }}
                  className="flex-[1_1_30%] bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl py-3.5 font-semibold text-slate-100 transition-colors"
                >
                  £{amt}
                </button>
              ))}
            </div>
            <p className="text-sm font-medium text-slate-400 mb-2">Custom amount</p>
            <div className="flex gap-2.5">
              <div className="flex-1 flex items-center bg-slate-950 border border-slate-700 rounded-xl pl-4 pr-3">
                <span className="text-slate-500 font-semibold text-lg mr-1">£</span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={buyInAmount}
                  onChange={(e) => setBuyInAmount(e.target.value)}
                  placeholder="0"
                  autoFocus
                  className="flex-1 bg-transparent py-3.5 text-slate-100 text-lg font-semibold focus:outline-none w-full"
                />
              </div>
              <button
                onClick={() => {
                  const amt = parseFloat(buyInAmount);
                  if (!isNaN(amt) && amt > 0) {
                    handleAddBuyIn(buyInPlayer.id, amt);
                    setBuyInAmount('');
                    setBuyInPlayer(null);
                  }
                }}
                className="w-[52px] h-[52px] rounded-xl bg-sky-500 hover:bg-sky-600 flex items-center justify-center transition-colors"
              >
                <Check size={22} className="text-slate-100" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>
      )}

      {cashOutPlayer && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center animate-fade-in"
          onClick={() => setCashOutPlayer(null)}
        >
          <div
            className="w-full max-w-sm bg-slate-900 rounded-2xl p-5 mx-4 border border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-100">
                Cash out {cashOutPlayer.name}
              </h2>
              <button
                onClick={() => setCashOutPlayer(null)}
                className="text-slate-500 hover:text-slate-300"
              >
                <X size={22} />
              </button>
            </div>
            <p className="text-sm font-medium text-slate-400 mb-2">Final chip count</p>
            <div className="flex gap-2.5">
              <div className="flex-1 flex items-center bg-slate-950 border border-slate-700 rounded-xl pl-4 pr-3">
                <span className="text-slate-500 font-semibold text-lg mr-1">£</span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={cashOutAmount}
                  onChange={(e) => {
                    setCashOutAmount(e.target.value);
                    setCashOutError(null);
                  }}
                  placeholder="0"
                  autoFocus
                  className="flex-1 bg-transparent py-3.5 text-slate-100 text-lg font-semibold focus:outline-none w-full"
                />
              </div>
              <button
                onClick={() => {
                  const amt = parseFloat(cashOutAmount);
                  if (isNaN(amt) || amt < 0) {
                    setCashOutError('Enter a valid amount');
                  } else if (amt > potRemaining) {
                    setCashOutError(`Only ${formatMoney(potRemaining)} left in the pot`);
                  } else {
                    handleCashOut(cashOutPlayer.id, amt);
                  }
                }}
                className="w-[52px] h-[52px] rounded-xl bg-sky-500 hover:bg-sky-600 flex items-center justify-center transition-colors"
              >
                <Check size={22} className="text-slate-100" strokeWidth={2.5} />
              </button>
            </div>
            {cashOutError && (
              <p className="text-sm text-red-400 mt-2.5 text-center">{cashOutError}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
