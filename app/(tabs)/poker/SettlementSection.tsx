import { View, Text, StyleSheet } from 'react-native';
import { Scale, TrendingUp, TrendingDown, ArrowRight, Trophy } from 'lucide-react-native';
import { formatMoney } from '@/lib/format';
import { calculateResults, calculateSettlements } from '@/lib/settlement';
import type { PokerPlayer } from '@/lib/storage';

export function SettlementSection({ players }: { players: PokerPlayer[] }) {
  const results = calculateResults(players);
  const settlements = calculateSettlements(players);
  const winners = results.filter((r) => r.net > 0).sort((a, b) => b.net - a.net);
  const losers = results.filter((r) => r.net < 0).sort((a, b) => a.net - b.net);

  return (
    <View style={styles.settlementContainer}>
      <View style={styles.settlementHeader}>
        <Scale size={22} color="#FBBF24" />
        <Text style={styles.settlementTitle}>Settlement</Text>
      </View>

      {/* Per-player results */}
      <View style={styles.resultsList}>
        {results.map((r) => (
          <View key={r.id} style={styles.resultRow}>
            <View style={styles.resultNameWrap}>
              <View style={styles.resultAvatar}>
                <Text style={styles.resultAvatarText}>
                  {r.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.resultName}>{r.name}</Text>
            </View>
            <View style={styles.resultNumbers}>
              <Text style={styles.resultBuyIn}>{formatMoney(r.buyIn)}</Text>
              <Text
                style={[
                  styles.resultNet,
                  r.net > 0 && styles.resultNetPositive,
                  r.net < 0 && styles.resultNetNegative,
                  r.net === 0 && styles.resultNetNeutral,
                ]}
              >
                {r.net > 0 ? '+' : ''}
                {formatMoney(r.net)}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Who pays who */}
      {settlements.length > 0 ? (
        <View style={styles.transfersSection}>
          <Text style={styles.transfersTitle}>Who pays who</Text>
          {settlements.map((s, idx) => (
            <View key={idx} style={styles.transferRow}>
              <View style={styles.transferPlayer}>
                <Text style={styles.transferName}>{s.from}</Text>
              </View>
              <View style={styles.transferMiddle}>
                <ArrowRight size={18} color="#64748B" />
                <Text style={styles.transferAmount}>{formatMoney(s.amount)}</Text>
              </View>
              <View style={styles.transferPlayer}>
                <Text style={styles.transferName}>{s.to}</Text>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.balancedBox}>
          <Trophy size={20} color="#4ADE80" />
          <Text style={styles.balancedText}>Everyone broke even</Text>
        </View>
      )}

      {/* Winners / Losers summary */}
      {(winners.length > 0 || losers.length > 0) && (
        <View style={styles.summaryRow}>
          {winners.length > 0 && (
            <View style={[styles.summaryCard, styles.summaryWin]}>
              <TrendingUp size={16} color="#4ADE80" />
              <Text style={styles.summaryLabel}>Winners</Text>
              {winners.map((w) => (
                <Text key={w.id} style={styles.summaryItem}>
                  {w.name} +{formatMoney(w.net)}
                </Text>
              ))}
            </View>
          )}
          {losers.length > 0 && (
            <View style={[styles.summaryCard, styles.summaryLose]}>
              <TrendingDown size={16} color="#F87171" />
              <Text style={styles.summaryLabel}>Losers</Text>
              {losers.map((l) => (
                <Text key={l.id} style={styles.summaryItem}>
                  {l.name} {formatMoney(l.net)}
                </Text>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  settlementContainer: {
    marginTop: 8,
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
  resultsList: {
    gap: 8,
    marginBottom: 16,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#292524',
  },
  resultNameWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  resultAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0EA5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultAvatarText: {
    fontFamily: 'Inter-Bold',
    fontSize: 14,
    color: '#F8FAFC',
  },
  resultName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: '#F1F5F9',
  },
  resultNumbers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resultBuyIn: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#94A3B8',
  },
  resultNet: {
    fontFamily: 'Inter-Bold',
    fontSize: 16,
    minWidth: 70,
    textAlign: 'right',
  },
  resultNetPositive: {
    color: '#4ADE80',
  },
  resultNetNegative: {
    color: '#F87171',
  },
  resultNetNeutral: {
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
  transferPlayer: {
    flex: 1,
  },
  transferName: {
    fontFamily: 'Inter-Medium',
    fontSize: 15,
    color: '#F1F5F9',
  },
  transferMiddle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  transferAmount: {
    fontFamily: 'Inter-Bold',
    fontSize: 15,
    color: '#FBBF24',
  },
  balancedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    backgroundColor: '#14532D',
    borderRadius: 12,
    marginBottom: 12,
  },
  balancedText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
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
});
