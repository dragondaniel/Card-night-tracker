import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { UserPlus, Coins, TrendingUp, RotateCcw, X } from 'lucide-react-native';
import {
  getPokerSessions,
  createPokerSession,
  getPokerPlayers,
  addPokerPlayer,
  updatePokerPlayer,
  deletePokerPlayer,
  deletePokerPlayersForSession,
  type PokerSession,
  type PokerPlayer,
} from '@/lib/storage';
import { formatMoney } from '@/lib/format';
import { PlayerCard } from '@/components/PlayerCard';
import { HamburgerButton } from '@/components/MenuDrawer';
import { ErrorBar } from '@/components/ErrorBar';
import { AddPlayerModal } from '@/components/AddPlayerModal';
import { SettlementSection } from './SettlementSection';

export default function PokerScreen() {
  const insets = useSafeAreaInsets();
  const [session, setSession] = useState<PokerSession | null>(null);
  const [players, setPlayers] = useState<PokerPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');

  // Get or create a session on mount
  const loadSession = useCallback(async () => {
    try {
      const sessions = await getPokerSessions();
      if (sessions.length > 0) {
        setSession(sessions[0]);
        return sessions[0].id;
      }
      const created = await createPokerSession('Poker Night');
      setSession(created);
      return created.id;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load session');
      return null;
    }
  }, []);

  const loadPlayers = useCallback(async (sessionId: string) => {
    try {
      const data = await getPokerPlayers(sessionId);
      setPlayers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load players');
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const sid = await loadSession();
      if (sid) await loadPlayers(sid);
      setLoading(false);
    })();
  }, [loadSession, loadPlayers]);

  async function handleRefresh() {
    if (!session) return;
    setRefreshing(true);
    await loadPlayers(session.id);
    setRefreshing(false);
  }

  async function handleAddPlayer() {
    const name = newPlayerName.trim();
    if (!name || !session) return;
    try {
      const player = await addPokerPlayer(session.id, name);
      setPlayers((prev) => [...prev, player]);
      setNewPlayerName('');
      setShowAddPlayer(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add player');
    }
  }

  async function handleAddBuyIn(playerId: string, amount: number) {
    const player = players.find((p) => p.id === playerId);
    if (!player) return;
    const newTotal = player.total_buy_in + amount;
    try {
      await updatePokerPlayer(playerId, { total_buy_in: newTotal });
      setPlayers((prev) =>
        prev.map((p) => (p.id === playerId ? { ...p, total_buy_in: newTotal } : p))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update buy-in');
    }
  }

  async function handleSetCashOut(playerId: string, amount: number | null) {
    try {
      await updatePokerPlayer(playerId, { cash_out: amount });
      setPlayers((prev) =>
        prev.map((p) => (p.id === playerId ? { ...p, cash_out: amount } : p))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to set cash out');
    }
  }

  async function handleDeletePlayer(playerId: string) {
    try {
      await deletePokerPlayer(playerId);
      setPlayers((prev) => prev.filter((p) => p.id !== playerId));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete player');
    }
  }

  async function handleResetSession() {
    if (!session) return;
    try {
      await deletePokerPlayersForSession(session.id);
      setPlayers([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to reset session');
    }
  }

  // Calculations
  const totalPot = players.reduce((sum, p) => sum + p.total_buy_in, 0);
  const totalCashedOut = players.reduce(
    (sum, p) => sum + (p.cash_out ?? 0),
    0
  );
  const remainingPot = totalPot - totalCashedOut;
  const allCashedOut =
    players.length > 0 && players.every((p) => p.cash_out != null);
  const difference = totalPot - totalCashedOut;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0EA5E9" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <HamburgerButton />
          <View>
            <Text style={styles.headerTitle}>Poker Night</Text>
            <Text style={styles.headerSubtitle}>
              {players.length} {players.length === 1 ? 'player' : 'players'}
            </Text>
          </View>
        </View>
        {players.length > 0 && (
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={handleResetSession}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <RotateCcw size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Pot summary */}
      <View style={styles.potContainer}>
        <View style={styles.potCard}>
          <View style={styles.potIconWrap}>
            <Coins size={20} color="#0EA5E9" />
          </View>
          <Text style={styles.potLabel}>Total Pot</Text>
          <Text style={styles.potValue}>{formatMoney(totalPot)}</Text>
        </View>
        <View style={styles.potCard}>
          <View style={styles.potIconWrap}>
            <TrendingUp size={20} color={allCashedOut ? '#4ADE80' : '#64748B'} />
          </View>
          <Text style={styles.potLabel}>Cashed Out</Text>
          <Text style={styles.potValue}>{formatMoney(totalCashedOut)}</Text>
        </View>
        <View style={[styles.potCard, styles.potCardRemaining]}>
          <View style={styles.potIconWrap}>
            <Coins size={20} color="#F59E0B" />
          </View>
          <Text style={styles.potLabel}>Left in Pot</Text>
          <Text style={[styles.potValue, styles.potValueRemaining]}>
            {formatMoney(remainingPot)}
          </Text>
        </View>
        {allCashedOut && players.length > 0 && (
          <View
            style={[
              styles.diffBadge,
              difference === 0
                ? styles.diffBalanced
                : difference > 0
                ? styles.diffSurplus
                : styles.diffShort,
            ]}
          >
            <Text style={styles.diffText}>
              {difference === 0
                ? 'Balanced'
                : difference > 0
                ? `${formatMoney(difference)} unaccounted`
                : `${formatMoney(Math.abs(difference))} over`}
            </Text>
          </View>
        )}
      </View>

      {error && <ErrorBar message={error} onDismiss={() => setError(null)} />}

      {/* Players list */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 100 + insets.bottom },
        ]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {players.length === 0 ? (
          <View style={styles.emptyState}>
            <UserPlus size={48} color="#334155" />
            <Text style={styles.emptyTitle}>No players yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the button below to add your first player
            </Text>
          </View>
        ) : (
          <>
            {players.map((player) => (
              <PlayerCard
                key={player.id}
                player={player}
                availablePot={remainingPot}
                onAddBuyIn={handleAddBuyIn}
                onSetCashOut={handleSetCashOut}
                onDeletePlayer={handleDeletePlayer}
              />
            ))}

            {allCashedOut && (
              <SettlementSection players={players} />
            )}
          </>
        )}
      </ScrollView>

      {/* Add player FAB */}
      <View style={[styles.fabContainer, { paddingBottom: 20 + insets.bottom }]}>
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setShowAddPlayer(true)}
        >
          <UserPlus size={24} color="#F0F9FF" strokeWidth={2.5} />
          <Text style={styles.fabText}>Add Player</Text>
        </TouchableOpacity>
      </View>

      {/* Add player modal */}
      <AddPlayerModal
        visible={showAddPlayer}
        value={newPlayerName}
        onChange={setNewPlayerName}
        onSubmit={handleAddPlayer}
        onClose={() => setShowAddPlayer(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontFamily: 'Inter-Regular',
    fontSize: 15,
    color: '#94A3B8',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  headerTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: 28,
    color: '#F8FAFC',
  },
  headerSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  resetBtn: {
    padding: 8,
    backgroundColor: '#1E293B',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  potContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  potCard: {
    flex: 1,
    minWidth: 140,
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  potCardRemaining: {
    borderColor: '#B45309',
    backgroundColor: '#1C1917',
  },
  potValueRemaining: {
    color: '#FBBF24',
  },
  potIconWrap: {
    marginBottom: 8,
  },
  potLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 4,
  },
  potValue: {
    fontFamily: 'Inter-Bold',
    fontSize: 24,
    color: '#F1F5F9',
  },
  diffBadge: {
    flexBasis: '100%',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  diffBalanced: {
    backgroundColor: '#14532D',
  },
  diffSurplus: {
    backgroundColor: '#713F12',
  },
  diffShort: {
    backgroundColor: '#7F1D1D',
  },
  diffText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: '#F1F5F9',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 18,
    color: '#475569',
  },
  emptySubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#334155',
    textAlign: 'center',
  },
  fabContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#0EA5E9',
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 20,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  fabText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 17,
    color: '#F0F9FF',
  },
});
