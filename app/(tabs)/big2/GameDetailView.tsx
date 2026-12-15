import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Plus,
  X,
  Check,
  Trash2,
  Users,
  Play,
  ArrowLeft,
  Scale,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Trophy,
  RotateCw,
} from 'lucide-react-native';
import { formatMoney } from '@/lib/format';
import {
  calculateRoundScores,
  calculateGameTotals,
  calculateBig2Settlements,
} from '@/lib/big2';
import { HamburgerButton } from '@/components/MenuDrawer';
import { ErrorBar } from '@/components/ErrorBar';
import { AddPlayerModal } from '@/components/AddPlayerModal';
import type { Big2Controller } from './useBig2';
import { sharedStyles } from './sharedStyles';

const gameStyles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 17,
    color: '#F1F5F9',
  },
  addBtnSmall: {
    padding: 8,
    backgroundColor: '#1E293B',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  emptyHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    paddingVertical: 8,
  },
  playersChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  playerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  playerChipText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#CBD5E1',
  },
  pendingRoundCard: {
    backgroundColor: '#0C4A6E',
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#0EA5E9',
  },
  pendingRoundHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  pendingRoundTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: 17,
    color: '#F0F9FF',
  },
  playerSelectContainer: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  playerSelectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  playerSelectHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#64748B',
    flex: 1,
  },
  playerSelectRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  playerSelectBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  playerSelectBtnActive: {
    backgroundColor: '#0EA5E9',
    borderColor: '#0EA5E9',
  },
  playerSelectText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#CBD5E1',
  },
  playerSelectTextActive: {
    color: '#F0F9FF',
  },
  roundCard: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  roundCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  roundTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: '#F1F5F9',
  },
  roundEntryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  roundEntryName: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#CBD5E1',
    flex: 1,
  },
  roundEntryCards: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#64748B',
    flex: 1,
    textAlign: 'center',
  },
  roundEntryAmount: {
    fontFamily: 'Inter-Bold',
    fontSize: 15,
    minWidth: 60,
    textAlign: 'right',
  },
  amountOwe: {
    color: '#F87171',
  },
  amountWin: {
    color: '#4ADE80',
  },
  amountZero: {
    color: '#94A3B8',
  },
  startFirstRoundBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0EA5E9',
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 8,
  },
  startFirstRoundBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: '#F0F9FF',
  },
  postRoundBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  repeatBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#0EA5E9',
  },
  repeatBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: '#0EA5E9',
  },
  newRoundBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  newRoundBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: '#CBD5E1',
  },
  settlementContainer: {
    marginTop: 12,
    marginBottom: 8,
    backgroundColor: '#1C1917',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#B45309',
  },
  settlementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  settlementTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: 20,
    color: '#FBBF24',
  },
  totalsList: {
    gap: 4,
    marginBottom: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#292524',
  },
  totalName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: '#F1F5F9',
  },
  totalAmount: {
    fontFamily: 'Inter-Bold',
    fontSize: 16,
  },
  totalPositive: {
    color: '#4ADE80',
  },
  totalNegative: {
    color: '#F87171',
  },
  totalNeutral: {
    color: '#94A3B8',
  },
  transfersSection: {
    backgroundColor: '#292524',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  transfersTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: '#FBBF24',
    marginBottom: 10,
  },
  transferRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1C1917',
  },
  transferName: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#F1F5F9',
    flex: 1,
  },
  transferMiddle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  transferAmount: {
    fontFamily: 'Inter-Bold',
    fontSize: 14,
    color: '#FBBF24',
  },
  balancedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#14532D',
    borderRadius: 12,
    marginBottom: 12,
  },
  balancedText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: '#4ADE80',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  summaryWin: {
    backgroundColor: '#052E16',
  },
  summaryLose: {
    backgroundColor: '#450A0A',
  },
  summaryLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 4,
  },
  summaryItem: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#CBD5E1',
  },
  cardEntryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    gap: 12,
  },
  cardEntryName: {
    fontFamily: 'Inter-Medium',
    fontSize: 15,
    color: '#F1F5F9',
    flex: 1,
  },
  cardInput: {
    width: 70,
    fontFamily: 'Inter-Bold',
    fontSize: 18,
    color: '#F1F5F9',
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    paddingVertical: 10,
    paddingHorizontal: 12,
    textAlign: 'center',
  },
  doubledBadge: {
    fontFamily: 'Inter-Bold',
    fontSize: 12,
    color: '#FBBF24',
    backgroundColor: '#78350F',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  winnerBadge: {
    fontFamily: 'Inter-Bold',
    fontSize: 11,
    color: '#4ADE80',
    backgroundColor: '#14532D',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  roundErrorBar: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#7F1D1D',
    borderRadius: 10,
  },
  roundErrorText: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: '#FCA5A5',
    textAlign: 'center',
  },
  saveRoundBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0EA5E9',
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 16,
  },
  saveRoundBtnDisabled: {
    backgroundColor: '#334155',
  },
  saveRoundBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: '#F0F9FF',
  },
});

export function GameDetailView({ screen }: { screen: Big2Controller }) {
  const insets = useSafeAreaInsets();
  const { activeGame } = screen;
  if (!activeGame) return null;

  const allEntries = screen.rounds.map((r) => r.entries);
  const totals = calculateGameTotals(allEntries, screen.players, activeGame.denomination);
  const settlements = calculateBig2Settlements(totals);
  const sortedTotals = [...totals].sort((a, b) => b.total - a.total);
  const winners = sortedTotals.filter((t) => t.total > 0);
  const losers = sortedTotals.filter((t) => t.total < 0);
  const hasPending = screen.pendingPlayers.length === 4;
  const isSelecting =
    screen.pendingPlayers.length > 0 && screen.pendingPlayers.length < 4;
  const canSaveRound =
    screen.pendingPlayers.length === 4 &&
    screen.pendingPlayers.every((pid) => {
      const val = parseInt(screen.pendingCards[pid] ?? '', 10);
      return !isNaN(val) && val >= 0 && val <= 13;
    });

  return (
    <View style={[sharedStyles.container, { paddingTop: insets.top }]}>
      <View style={sharedStyles.header}>
        <View style={sharedStyles.headerLeft}>
          <HamburgerButton />
          <TouchableOpacity style={sharedStyles.backBtn} onPress={screen.handleExitGame}>
            <ArrowLeft size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>
        <View>
          <Text style={sharedStyles.headerTitle}>{activeGame.name}</Text>
          <Text style={sharedStyles.headerSubtitle}>
            {formatMoney(activeGame.denomination)}/card · {screen.rounds.length}{' '}
            {screen.rounds.length === 1 ? 'round' : 'rounds'}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {screen.error && <ErrorBar message={screen.error} onDismiss={screen.dismissError} />}

      {screen.gameLoading ? (
        <View style={sharedStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#0EA5E9" />
        </View>
      ) : (
        <ScrollView
          style={sharedStyles.scrollView}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 + insets.bottom }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Players section */}
          <View style={gameStyles.sectionHeader}>
            <View style={gameStyles.sectionHeaderLeft}>
              <Users size={18} color="#94A3B8" />
              <Text style={gameStyles.sectionTitle}>Players ({screen.players.length})</Text>
            </View>
            <TouchableOpacity
              style={gameStyles.addBtnSmall}
              onPress={() => screen.setShowAddPlayer(true)}
            >
              <Plus size={16} color="#0EA5E9" />
            </TouchableOpacity>
          </View>

          {screen.players.length === 0 ? (
            <Text style={gameStyles.emptyHint}>Add players before starting a round</Text>
          ) : (
            <View style={gameStyles.playersChips}>
              {screen.players.map((player) => (
                <View key={player.id} style={gameStyles.playerChip}>
                  <Text style={gameStyles.playerChipText}>{player.name}</Text>
                  <TouchableOpacity
                    onPress={() => screen.handleDeletePlayer(player.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                  >
                    <X size={14} color="#64748B" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Rounds section */}
          <View style={gameStyles.sectionHeader}>
            <View style={gameStyles.sectionHeaderLeft}>
              <Play size={18} color="#94A3B8" />
              <Text style={gameStyles.sectionTitle}>Rounds ({screen.rounds.length})</Text>
            </View>
          </View>

          {screen.rounds.length === 0 && screen.players.length < 4 && (
            <Text style={gameStyles.emptyHint}>Add at least 4 players to start a round</Text>
          )}

          {screen.rounds.map((rwd, idx) => {
            const scores = calculateRoundScores(
              rwd.entries,
              screen.players,
              activeGame.denomination
            );
            return (
              <View key={rwd.round.id} style={gameStyles.roundCard}>
                <View style={gameStyles.roundCardHeader}>
                  <Text style={gameStyles.roundTitle}>Round {rwd.round.round_number}</Text>
                  <TouchableOpacity
                    onPress={() => screen.handleDeleteRound(rwd.round.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Trash2 size={15} color="#64748B" />
                  </TouchableOpacity>
                </View>
                {scores.map((score) => (
                  <View key={score.playerId} style={gameStyles.roundEntryRow}>
                    <Text style={gameStyles.roundEntryName}>{score.playerName}</Text>
                    <Text style={gameStyles.roundEntryCards}>{score.cards} cards</Text>
                    <Text
                      style={[
                        gameStyles.roundEntryAmount,
                        score.amount < 0 && gameStyles.amountOwe,
                        score.amount > 0 && gameStyles.amountWin,
                        score.amount === 0 && gameStyles.amountZero,
                      ]}
                    >
                      {score.amount > 0 ? '+' : ''}
                      {formatMoney(score.amount)}
                    </Text>
                  </View>
                ))}
              </View>
            );
          })}

          {/* Action area — between rounds and settlement */}
          {hasPending && (
            <View style={gameStyles.pendingRoundCard}>
              <View style={gameStyles.pendingRoundHeader}>
                <Text style={gameStyles.pendingRoundTitle}>
                  Round {screen.rounds.length + 1} — Enter Cards
                </Text>
                <TouchableOpacity onPress={screen.handleCancelPending}>
                  <X size={18} color="#64748B" />
                </TouchableOpacity>
              </View>
              <Text style={gameStyles.pendingRoundHint}>
                Enter cards remaining (0-13). One player must have 0 (winner). 13 = doubled.
              </Text>
              {screen.pendingPlayers.map((pid) => {
                const player = screen.players.find((p) => p.id === pid);
                if (!player) return null;
                const val = screen.pendingCards[pid] ?? '';
                const num = parseInt(val, 10);
                return (
                  <View key={pid} style={gameStyles.cardEntryRow}>
                    <Text style={gameStyles.cardEntryName}>{player.name}</Text>
                    <TextInput
                      style={gameStyles.cardInput}
                      value={val}
                      onChangeText={(text) =>
                        screen.setPendingCards((prev) => ({ ...prev, [pid]: text }))
                      }
                      placeholder="0"
                      placeholderTextColor="#4B5563"
                      keyboardType="numeric"
                      maxLength={2}
                      selectTextOnFocus
                    />
                    {num === 13 && <Text style={gameStyles.doubledBadge}>x2</Text>}
                    {num === 0 && val !== '' && (
                      <Text style={gameStyles.winnerBadge}>WINNER</Text>
                    )}
                  </View>
                );
              })}
              {screen.pendingError && (
                <View style={gameStyles.roundErrorBar}>
                  <Text style={gameStyles.roundErrorText}>{screen.pendingError}</Text>
                </View>
              )}
              <TouchableOpacity
                style={[
                  gameStyles.saveRoundBtn,
                  !canSaveRound && gameStyles.saveRoundBtnDisabled,
                ]}
                onPress={screen.handleSaveRound}
                disabled={!canSaveRound}
              >
                <Check size={20} color="#F0F9FF" strokeWidth={2.5} />
                <Text style={gameStyles.saveRoundBtnText}>Save Round</Text>
              </TouchableOpacity>
            </View>
          )}

          {!hasPending && (screen.selectingActive || isSelecting) && screen.players.length >= 4 && (
            <View style={gameStyles.playerSelectContainer}>
              <View style={gameStyles.playerSelectHeader}>
                <Text style={gameStyles.playerSelectHint}>
                  {isSelecting
                    ? `${screen.pendingPlayers.length}/4 selected — tap more to continue`
                    : 'Tap to select 4 players for the next round'}
                </Text>
                <TouchableOpacity onPress={screen.handleCancelPending}>
                  <X size={18} color="#64748B" />
                </TouchableOpacity>
              </View>
              <View style={gameStyles.playerSelectRow}>
                {screen.players.map((player) => {
                  const selected = screen.pendingPlayers.includes(player.id);
                  return (
                    <TouchableOpacity
                      key={player.id}
                      style={[
                        gameStyles.playerSelectBtn,
                        selected && gameStyles.playerSelectBtnActive,
                      ]}
                      onPress={() => screen.togglePendingPlayer(player.id)}
                    >
                      <Text
                        style={[
                          gameStyles.playerSelectText,
                          selected && gameStyles.playerSelectTextActive,
                        ]}
                      >
                        {player.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {!hasPending &&
            !screen.selectingActive &&
            !isSelecting &&
            screen.rounds.length === 0 &&
            screen.players.length >= 4 && (
              <TouchableOpacity
                style={gameStyles.startFirstRoundBtn}
                onPress={() => screen.startNewRound()}
              >
                <Play size={18} color="#F0F9FF" strokeWidth={2.5} />
                <Text style={gameStyles.startFirstRoundBtnText}>Start First Round</Text>
              </TouchableOpacity>
            )}

          {!hasPending &&
            !screen.selectingActive &&
            !isSelecting &&
            screen.rounds.length > 0 && (
              <View style={gameStyles.postRoundBtnRow}>
                <TouchableOpacity
                  style={gameStyles.repeatBtn}
                  onPress={() => screen.startNewRound(screen.lastRoundPlayers)}
                >
                  <RotateCw size={16} color="#0EA5E9" />
                  <Text style={gameStyles.repeatBtnText}>Repeat Players</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={gameStyles.newRoundBtn}
                  onPress={() => screen.startNewRound()}
                >
                  <Plus size={16} color="#CBD5E1" />
                  <Text style={gameStyles.newRoundBtnText}>New Round</Text>
                </TouchableOpacity>
              </View>
            )}

          {/* Settlement section */}
          {screen.rounds.length > 0 && (
            <View style={gameStyles.settlementContainer}>
              <View style={gameStyles.settlementHeader}>
                <Scale size={20} color="#FBBF24" />
                <Text style={gameStyles.settlementTitle}>Settlement</Text>
              </View>

              <View style={gameStyles.totalsList}>
                {sortedTotals.map((t) => (
                  <View key={t.playerId} style={gameStyles.totalRow}>
                    <Text style={gameStyles.totalName}>{t.playerName}</Text>
                    <Text
                      style={[
                        gameStyles.totalAmount,
                        t.total > 0 && gameStyles.totalPositive,
                        t.total < 0 && gameStyles.totalNegative,
                        t.total === 0 && gameStyles.totalNeutral,
                      ]}
                    >
                      {t.total > 0 ? '+' : ''}
                      {formatMoney(t.total)}
                    </Text>
                  </View>
                ))}
              </View>

              {settlements.length > 0 ? (
                <View style={gameStyles.transfersSection}>
                  <Text style={gameStyles.transfersTitle}>Who pays who</Text>
                  {settlements.map((s, idx) => (
                    <View key={idx} style={gameStyles.transferRow}>
                      <Text style={gameStyles.transferName}>{s.from}</Text>
                      <View style={gameStyles.transferMiddle}>
                        <ArrowRight size={16} color="#64748B" />
                        <Text style={gameStyles.transferAmount}>{formatMoney(s.amount)}</Text>
                      </View>
                      <Text style={gameStyles.transferName}>{s.to}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <View style={gameStyles.balancedBox}>
                  <Trophy size={18} color="#4ADE80" />
                  <Text style={gameStyles.balancedText}>Everyone broke even</Text>
                </View>
              )}

              {(winners.length > 0 || losers.length > 0) && (
                <View style={gameStyles.summaryRow}>
                  {winners.length > 0 && (
                    <View style={[gameStyles.summaryCard, gameStyles.summaryWin]}>
                      <TrendingUp size={14} color="#4ADE80" />
                      <Text style={gameStyles.summaryLabel}>Winners</Text>
                      {winners.map((w) => (
                        <Text key={w.playerId} style={gameStyles.summaryItem}>
                          {w.playerName} +{formatMoney(w.total)}
                        </Text>
                      ))}
                    </View>
                  )}
                  {losers.length > 0 && (
                    <View style={[gameStyles.summaryCard, gameStyles.summaryLose]}>
                      <TrendingDown size={14} color="#F87171" />
                      <Text style={gameStyles.summaryLabel}>Losers</Text>
                      {losers.map((l) => (
                        <Text key={l.playerId} style={gameStyles.summaryItem}>
                          {l.playerName} {formatMoney(l.total)}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </View>
          )}
        </ScrollView>
      )}

      <AddPlayerModal
        visible={screen.showAddPlayer}
        value={screen.newPlayerName}
        onChange={screen.setNewPlayerName}
        onSubmit={screen.handleAddPlayer}
        onClose={() => screen.setShowAddPlayer(false)}
      />
    </View>
  );
}
