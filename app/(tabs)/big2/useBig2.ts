import { useEffect, useState, useCallback } from 'react';
import {
  getBig2Games,
  createBig2Game,
  deleteBig2Game,
  getBig2Players,
  addBig2Player,
  deleteBig2Player,
  getBig2Rounds,
  getBig2RoundEntries,
  addBig2Round,
  deleteBig2Round,
  type Big2Game,
  type Big2Round,
  type Big2RoundEntry,
} from '@/lib/storage';

export type ViewName = 'list' | 'create' | 'game';

export type RoundWithEntries = {
  round: Big2Round;
  entries: Big2RoundEntry[];
};

export function useBig2() {
  const [view, setView] = useState<ViewName>('list');
  const [games, setGames] = useState<Big2Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newGameName, setNewGameName] = useState('');
  const [selectedDenom, setSelectedDenom] = useState(0.1);

  const [activeGame, setActiveGame] = useState<Big2Game | null>(null);
  const [players, setPlayers] = useState<import('@/lib/storage').Big2Player[]>([]);
  const [rounds, setRounds] = useState<RoundWithEntries[]>([]);
  const [gameLoading, setGameLoading] = useState(false);

  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');

  // Pending round state (inline, no modal)
  const [pendingPlayers, setPendingPlayers] = useState<string[]>([]);
  const [pendingCards, setPendingCards] = useState<Record<string, string>>({});
  const [pendingError, setPendingError] = useState<string | null>(null);
  const [lastRoundPlayers, setLastRoundPlayers] = useState<string[]>([]);
  const [selectingActive, setSelectingActive] = useState(false);

  const dismissError = useCallback(() => setError(null), []);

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

  const loadGameData = useCallback(async (gameId: string) => {
    setGameLoading(true);
    try {
      const games = await getBig2Games();
      const game = games.find((g) => g.id === gameId);
      if (game) setActiveGame(game);

      const pls = await getBig2Players(gameId);
      setPlayers(pls);

      const rds = await getBig2Rounds(gameId);
      const roundsWithData: RoundWithEntries[] = [];

      for (const round of rds) {
        const entries = await getBig2RoundEntries(round.id);
        roundsWithData.push({ round, entries });
      }

      setRounds(roundsWithData);

      if (roundsWithData.length > 0) {
        const lastEntries = roundsWithData[roundsWithData.length - 1].entries;
        setLastRoundPlayers(lastEntries.map((e) => e.player_id));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load game');
    } finally {
      setGameLoading(false);
    }
  }, []);

  async function handleCreateGame() {
    const name = newGameName.trim() || 'Big 2 Game';
    try {
      const game = await createBig2Game(name, selectedDenom);

      setNewGameName('');
      setSelectedDenom(0.1);
      setActiveGame(game);
      setView('game');
      await loadGameData(game.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create game');
    }
  }

  async function handleOpenGame(game: Big2Game) {
    setActiveGame(game);
    setView('game');
    setPendingPlayers([]);
    setPendingCards({});
    setPendingError(null);
    await loadGameData(game.id);
  }

  async function handleAddPlayer() {
    const name = newPlayerName.trim();
    if (!name || !activeGame) return;
    try {
      const player = await addBig2Player(activeGame.id, name);
      setPlayers((prev) => [...prev, player]);
      setNewPlayerName('');
      setShowAddPlayer(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add player');
    }
  }

  async function handleDeletePlayer(playerId: string) {
    try {
      await deleteBig2Player(playerId);
      setPlayers((prev) => prev.filter((p) => p.id !== playerId));
      setPendingPlayers((prev) => prev.filter((id) => id !== playerId));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete player');
    }
  }

  async function handleDeleteGame(gameId: string) {
    try {
      await deleteBig2Game(gameId);
      await loadGames();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete game');
    }
  }

  function togglePendingPlayer(playerId: string) {
    setPendingError(null);
    if (pendingPlayers.includes(playerId)) {
      setPendingPlayers((prev) => prev.filter((id) => id !== playerId));
      setPendingCards((prev) => {
        const next = { ...prev };
        delete next[playerId];
        return next;
      });
    } else if (pendingPlayers.length < 4) {
      setPendingPlayers((prev) => [...prev, playerId]);
    }
  }

  function startNewRound(playerIds?: string[]) {
    if (playerIds && playerIds.length === 4) {
      setPendingPlayers(playerIds);
      setSelectingActive(false);
    } else {
      setPendingPlayers([]);
      setSelectingActive(true);
    }
    setPendingCards({});
    setPendingError(null);
  }

  async function handleSaveRound() {
    if (!activeGame) return;
    setPendingError(null);

    if (pendingPlayers.length !== 4) {
      setPendingError('Select exactly 4 players');
      return;
    }

    const cardCounts: number[] = [];
    for (const pid of pendingPlayers) {
      const val = parseInt(pendingCards[pid] ?? '', 10);
      if (isNaN(val) || val < 0 || val > 13) {
        setPendingError('Cards must be 0-13 for all players');
        return;
      }
      cardCounts.push(val);
    }

    const zeros = cardCounts.filter((c) => c === 0).length;
    if (zeros !== 1) {
      setPendingError('Exactly one player must have 0 cards (the winner)');
      return;
    }

    try {
      const nextRoundNumber = rounds.length + 1;
      const entriesToInsert = pendingPlayers.map((pid) => ({
        player_id: pid,
        cards: parseInt(pendingCards[pid] ?? '0', 10),
      }));

      await addBig2Round(activeGame.id, nextRoundNumber, entriesToInsert);

      setLastRoundPlayers([...pendingPlayers]);
      setPendingPlayers([]);
      setPendingCards({});
      setSelectingActive(false);
      await loadGameData(activeGame.id);
      await loadGames();
    } catch (e) {
      setPendingError(e instanceof Error ? e.message : 'Failed to save round');
    }
  }

  async function handleDeleteRound(roundId: string) {
    if (!activeGame) return;
    try {
      await deleteBig2Round(roundId);
      await loadGameData(activeGame.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete round');
    }
  }

  function handleExitGame() {
    setView('list');
    setPendingPlayers([]);
    setPendingCards({});
    loadGames();
  }

  function handleStartCreate() {
    setNewGameName('');
    setSelectedDenom(0.1);
    setView('create');
  }

  function handleCancelCreate() {
    setView('list');
  }

  function handleCancelPending() {
    setPendingPlayers([]);
    setPendingCards({});
    setPendingError(null);
    setSelectingActive(false);
  }

  return {
    view,
    setView,
    games,
    loading,
    error,
    dismissError,
    newGameName,
    setNewGameName,
    selectedDenom,
    setSelectedDenom,
    activeGame,
    players,
    rounds,
    gameLoading,
    showAddPlayer,
    setShowAddPlayer,
    newPlayerName,
    setNewPlayerName,
    pendingPlayers,
    pendingCards,
    setPendingCards,
    pendingError,
    lastRoundPlayers,
    selectingActive,
    loadGames,
    handleCreateGame,
    handleOpenGame,
    handleAddPlayer,
    handleDeletePlayer,
    handleDeleteGame,
    togglePendingPlayer,
    startNewRound,
    handleSaveRound,
    handleDeleteRound,
    handleExitGame,
    handleStartCreate,
    handleCancelCreate,
    handleCancelPending,
  };
}

export type Big2Controller = ReturnType<typeof useBig2>;
