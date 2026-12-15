import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  getBig2Games,
  getBig2Game,
  createBig2Game,
  deleteBig2Game,
  getBig2Players,
  addBig2Player,
  getBig2Rounds,
  createBig2Round,
  deleteBig2Round,
} from '../lib/db';
import {
  calculateRoundAmount,
  calculateRoundScores,
  calculateGameTotals,
  calculateBig2Settlements,
} from '../lib/calculations';
import { formatMoney } from '../lib/format';
import { HamburgerButton } from '../components/MenuDrawer';
import type { Big2Game, Big2Player, RoundWithEntries } from '../types';
import {
  Plus,
  X,
  Trash2,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  Scale,
  Trophy,
  Check,
  Share2,
} from 'lucide-react';

const DENOMINATIONS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1];

type View = 'list' | 'create' | 'game';

export default function Big2() {
  const navigate = useNavigate();
  const { gameId } = useParams();
  const [view, setView] = useState<View>('list');
  const [games, setGames] = useState<Big2Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sharedLoaded, setSharedLoaded] = useState(false);

  const [activeGame, setActiveGame] = useState<Big2Game | null>(null);
  const [players, setPlayers] = useState<Big2Player[]>([]);
  const [rounds, setRounds] = useState<RoundWithEntries[]>([]);

  const [newGameName, setNewGameName] = useState('');
  const [newDenomination, setNewDenomination] = useState(0.1);

  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');

  const [pendingCards, setPendingCards] = useState<Record<string, string>>({});

  const loadGames = useCallback(async () => {
    try {
      const data = await getBig2Games();
      setGames(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load games');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGames();
  }, [loadGames]);

  const shareGame = async () => {
    if (!activeGame) return;
    const url = `${window.location.origin}/big2/${activeGame.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: activeGame.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        setError('Link copied to clipboard');
        setTimeout(() => setError(null), 3000);
      }
    } catch {
      // user cancelled the share sheet
    }
  };

  const loadGameData = useCallback(async (gameId: string) => {
    try {
      const [playersData, roundsData] = await Promise.all([
        getBig2Players(gameId),
        getBig2Rounds(gameId),
      ]);
      setPlayers(playersData);
      setRounds(roundsData);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load game');
    }
  }, []);

  // Open a shared game link directly (e.g. /big2/<gameId>)
  useEffect(() => {
    if (!gameId || sharedLoaded) return;
    setSharedLoaded(true);
    (async () => {
      try {
        const game = await getBig2Game(gameId);
        if (game) {
          setActiveGame(game);
          setView('game');
          await loadGameData(game.id);
        } else {
          setError('Game not found');
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to open shared game');
      }
    })();
  }, [gameId, sharedLoaded, loadGameData]);

  const openGame = async (game: Big2Game) => {
    setActiveGame(game);
    setView('game');
    navigate(`/big2/${game.id}`);
    await loadGameData(game.id);
  };

  const handleCreateGame = async () => {
    if (!newGameName.trim()) return;
    try {
      const game = await createBig2Game(newGameName.trim(), newDenomination);
      setNewGameName('');
      await loadGames();
      await openGame(game);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create game');
    }
  };

  const handleDeleteGame = async (id: string) => {
    try {
      await deleteBig2Game(id);
      setGames(games.filter((g) => g.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete game');
    }
  };

  const handleAddPlayer = async () => {
    if (!newPlayerName.trim() || !activeGame) return;
    try {
      const player = await addBig2Player(activeGame.id, newPlayerName.trim());
      setPlayers([...players, player]);
      setNewPlayerName('');
      setShowAddPlayer(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add player');
    }
  };

  const handleSaveRound = async () => {
    if (!activeGame || players.length < 4) return;
    const entries = players.map((p) => ({
      player_id: p.id,
      cards: parseInt(pendingCards[p.id] || '0', 10),
    }));

    const hasWinner = entries.some((e) => e.cards === 0);
    if (!hasWinner) {
      setError('One player must have 0 cards (winner)');
      return;
    }

    try {
      const roundNumber = rounds.length + 1;
      await createBig2Round(activeGame.id, roundNumber, entries);
      await loadGameData(activeGame.id);
      setPendingCards({});
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save round');
    }
  };

  const handleDeleteRound = async (roundId: string) => {
    if (!activeGame) return;
    try {
      await deleteBig2Round(roundId);
      await loadGameData(activeGame.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete round');
    }
  };

  if (view === 'list') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <div className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800 px-5 py-4 pt-[calc(1rem+env(safe-area-inset-top))]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <HamburgerButton />
              <div>
                <h1 className="text-xl font-bold text-slate-100">Big 2</h1>
                <p className="text-sm text-slate-400">
                  {games.length} {games.length === 1 ? 'game' : 'games'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setView('create')}
              className="flex items-center gap-1.5 bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white px-4 py-2 rounded-xl font-semibold text-sm transition-colors"
            >
              <Plus size={18} strokeWidth={2.5} />
              New Game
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
          ) : games.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
              <Trophy size={48} strokeWidth={1.5} className="mb-3" />
              <p className="text-lg font-semibold text-slate-400">No games yet</p>
              <p className="text-sm">Create a new game to start tracking</p>
            </div>
          ) : (
            games.map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-2xl p-4"
              >
                <button
                  onClick={() => openGame(g)}
                  className="flex items-center gap-3 flex-1 text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-500/10 flex items-center justify-center">
                    <Trophy size={20} className="text-sky-400" />
                  </div>
                  <div>
                    <p className="text-base font-bold text-slate-100">{g.name}</p>
                    <p className="text-sm text-slate-400">
                      {formatMoney(g.denomination)}/card ·{' '}
                      {g.status === 'in_progress' ? 'In Progress' : 'Completed'}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDeleteGame(g.id)}
                    className="p-2 text-slate-600 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                  <ChevronRight size={20} className="text-slate-600" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (view === 'create') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <div className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800 px-5 py-4 pt-[calc(1rem+env(safe-area-inset-top))]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <HamburgerButton />
              <button
                onClick={() => setView('list')}
                className="text-slate-400"
              >
                <ArrowLeft size={20} />
              </button>
            </div>
            <h1 className="text-lg font-bold text-slate-100">New Game</h1>
            <div className="w-10" />
          </div>
        </div>

        <div className="px-5 py-4 space-y-4 pb-24">
          {error && (
            <div className="flex items-center justify-between bg-red-950 border border-red-800 rounded-xl px-4 py-3">
              <span className="text-sm text-red-300">{error}</span>
              <button onClick={() => setError(null)}>
                <X size={16} className="text-red-400" />
              </button>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-400 mb-1.5">
              Game name
            </label>
            <input
              type="text"
              value={newGameName}
              onChange={(e) => setNewGameName(e.target.value)}
              placeholder="e.g. Friday Night Big 2"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3.5 text-slate-100 text-base focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-400 mb-1.5 mt-6">
              Denomination per card
            </label>
            <p className="text-sm text-slate-500 mb-3">
              Each card is worth this amount. 13 cards are doubled.
            </p>
            <div className="flex flex-wrap gap-2.5">
              {DENOMINATIONS.map((d) => (
                <button
                  key={d}
                  onClick={() => setNewDenomination(d)}
                  className={`flex-[1_1_30%] py-4 rounded-xl font-semibold text-base transition-colors border ${
                    newDenomination === d
                      ? 'bg-sky-500 border-sky-500 text-sky-50'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  {formatMoney(d)}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-amber-950/30 border border-amber-800/50 rounded-xl p-4 mt-5">
            <p className="text-sm font-semibold text-amber-300 mb-2">Example</p>
            <p className="text-sm text-slate-300">
              10 cards = {formatMoney(calculateRoundAmount(10, newDenomination))}
            </p>
            <p className="text-sm text-slate-300">
              13 cards = {formatMoney(calculateRoundAmount(13, newDenomination))} (doubled)
            </p>
          </div>

          <button
            onClick={handleCreateGame}
            disabled={!newGameName.trim()}
            className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-slate-700 disabled:text-slate-500 text-white py-3.5 rounded-xl font-bold text-base transition-colors"
          >
            Create Game
          </button>
        </div>
      </div>
    );
  }

  const totals = calculateGameTotals(
    rounds.map((r) => r.entries),
    players,
    activeGame?.denomination ?? 0.1
  );
  const settlements = calculateBig2Settlements(totals);
  const sortedTotals = [...totals].sort((a, b) => b.total - a.total);
  const winners = sortedTotals.filter((t) => t.total > 0);
  const losers = sortedTotals.filter((t) => t.total < 0);
  const canStartRound = players.length >= 4;
  const hasPendingWinner = players.some((p) => (parseInt(pendingCards[p.id] || '0', 10)) === 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800 px-5 py-4 pt-[calc(1rem+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <HamburgerButton />
            <button
              onClick={() => {
                setView('list');
                navigate('/big2');
                loadGames();
              }}
              className="text-slate-400"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="text-center">
              <h1 className="text-lg font-bold text-slate-100">{activeGame?.name}</h1>
              <p className="text-sm text-slate-400">
                {formatMoney(activeGame?.denomination ?? 0)}/card · {rounds.length}{' '}
                {rounds.length === 1 ? 'round' : 'rounds'}
              </p>
            </div>
          </div>
          <button
            onClick={shareGame}
            className="p-2 text-slate-400 hover:text-slate-200 transition-colors"
            title="Share game link"
          >
            <Share2 size={20} />
          </button>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4 pb-24">
        {error && (
          <div className="flex items-center justify-between bg-red-950 border border-red-800 rounded-xl px-4 py-3">
            <span className="text-sm text-red-300">{error}</span>
            <button onClick={() => setError(null)}>
              <X size={16} className="text-red-400" />
            </button>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-200">
              Players ({players.length})
            </h2>
            <button
              onClick={() => setShowAddPlayer(true)}
              className="flex items-center gap-1.5 text-sky-400 font-semibold text-sm"
            >
              <Plus size={16} strokeWidth={2.5} />
              Add Player
            </button>
          </div>
          {players.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">No players yet</p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {sortedTotals.map((t) => (
                <div
                  key={t.playerId}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center"
                >
                  <p className="text-sm font-semibold text-slate-200">{t.playerName}</p>
                  <p
                    className={`text-lg font-bold mt-1 ${
                      t.total > 0
                        ? 'text-emerald-400'
                        : t.total < 0
                        ? 'text-red-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {t.total > 0 ? '+' : ''}
                    {formatMoney(t.total)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {rounds.length > 0 && (
          <div className="border-t border-slate-800 pt-4">
            <h2 className="text-base font-bold text-slate-200 mb-3">
              Rounds ({rounds.length})
            </h2>
            <div className="space-y-3">
              {rounds.map((r) => {
                const scores = calculateRoundScores(
                  r.entries,
                  players,
                  activeGame?.denomination ?? 0.1
                );
                return (
                  <div
                    key={r.round.id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-4"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-bold text-slate-300">
                        Round {r.round.round_number}
                      </span>
                      <button
                        onClick={() => handleDeleteRound(r.round.id)}
                        className="text-slate-600 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {scores.map((s) => (
                        <div
                          key={s.playerId}
                          className="flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-slate-300">{s.playerName}</span>
                            <span className="text-xs text-slate-500">{s.cards} cards</span>
                            {s.cards === 0 && (
                              <span className="text-xs font-bold text-amber-400 bg-amber-950/50 px-1.5 py-0.5 rounded">
                                WINNER
                              </span>
                            )}
                            {s.cards === 13 && (
                              <span className="text-xs font-bold text-amber-400 bg-amber-950/50 px-1.5 py-0.5 rounded">
                                x2
                              </span>
                            )}
                          </div>
                          <span
                            className={`text-sm font-bold ${
                              s.amount > 0
                                ? 'text-emerald-400'
                                : s.amount < 0
                                ? 'text-red-400'
                                : 'text-slate-400'
                            }`}
                          >
                            {s.amount > 0 ? '+' : ''}
                            {formatMoney(s.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {canStartRound ? (
          <div className="border-t border-slate-800 pt-4">
            <h2 className="text-base font-bold text-slate-200 mb-1">New Round</h2>
            <p className="text-sm text-slate-500 mb-3">
              Enter cards remaining (0-13). One player must have 0 (winner). 13 = doubled.
            </p>
            <div className="space-y-2 mb-4">
              {players.map((p) => {
                const cards = pendingCards[p.id] || '';
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl px-4 py-3"
                  >
                    <span className="text-sm font-semibold text-slate-200">{p.name}</span>
                    <div className="flex items-center gap-2">
                      {cards !== '' && parseInt(cards, 10) === 0 && (
                        <span className="text-xs font-bold text-amber-400 bg-amber-950/50 px-1.5 py-0.5 rounded">
                          WINNER
                        </span>
                      )}
                      {cards !== '' && parseInt(cards, 10) === 13 && (
                        <span className="text-xs font-bold text-amber-400 bg-amber-950/50 px-1.5 py-0.5 rounded">
                          x2
                        </span>
                      )}
                      <input
                        type="number"
                        inputMode="numeric"
                        maxLength={2}
                        value={cards}
                        onChange={(e) =>
                          setPendingCards({ ...pendingCards, [p.id]: e.target.value })
                        }
                        placeholder="0"
                        className="w-16 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-center text-slate-100 text-sm font-semibold focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              onClick={handleSaveRound}
              disabled={!hasPendingWinner}
              className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-slate-800 disabled:text-slate-500 text-white py-3.5 rounded-xl font-bold text-base transition-colors"
            >
              Save Round
            </button>
          </div>
        ) : (
          <div className="border-t border-slate-800 pt-4">
            <p className="text-sm text-slate-500 text-center py-4">
              Add at least 4 players to start a round
            </p>
          </div>
        )}

        {settlements.length > 0 && (
          <div className="bg-amber-950/30 border border-amber-800 rounded-2xl p-4 mt-4">
            <div className="flex items-center gap-2 mb-4">
              <Scale size={20} className="text-amber-400" />
              <span className="text-base font-bold text-amber-200">Settlement</span>
            </div>
            <div className="space-y-2 mb-4">
              {sortedTotals.map((t) => (
                <div
                  key={t.playerId}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm text-slate-300">{t.playerName}</span>
                  <span
                    className={`text-sm font-bold ${
                      t.total > 0
                        ? 'text-emerald-400'
                        : t.total < 0
                        ? 'text-red-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {t.total > 0 ? '+' : ''}
                    {formatMoney(t.total)}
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
                    <div className="flex items-center gap-2">
                      <ArrowRight size={14} className="text-slate-500" />
                      <span className="text-amber-400 font-semibold">
                        {formatMoney(s.amount)}
                      </span>
                    </div>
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
                <span className="text-sm font-semibold text-emerald-300">Winners</span>
              </div>
              {winners.map((w) => (
                <div key={w.playerId} className="text-sm text-slate-300">
                  {w.playerName} +{formatMoney(w.total)}
                </div>
              ))}
            </div>
            <div className="bg-red-950/30 border border-red-800 rounded-2xl p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-sm font-semibold text-red-300">Losers</span>
              </div>
              {losers.map((l) => (
                <div key={l.playerId} className="text-sm text-slate-300">
                  {l.playerName} {formatMoney(l.total)}
                </div>
              ))}
            </div>
          </div>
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
                value={newPlayerName}
                autoFocus
                onChange={(e) => setNewPlayerName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
                placeholder="e.g. John"
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3.5 text-slate-100 text-base font-semibold focus:outline-none focus:border-sky-500"
              />
              <button
                onClick={handleAddPlayer}
                disabled={!newPlayerName.trim()}
                className="w-[52px] h-[52px] rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-700 flex items-center justify-center transition-colors"
              >
                <Check size={22} className="text-slate-100" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
