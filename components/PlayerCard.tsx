import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { Plus, Minus, LogOut, Check, X, Trash2 } from 'lucide-react-native';
import { formatMoney } from '@/lib/format';
import type { PokerPlayer } from '@/lib/storage';

type Props = {
  player: PokerPlayer;
  availablePot: number;
  onAddBuyIn: (playerId: string, amount: number) => void;
  onSetCashOut: (playerId: string, amount: number | null) => void;
  onDeletePlayer: (playerId: string) => void;
};

const QUICK_AMOUNTS = [5, 10, 15, 20, 25];

export function PlayerCard({ player, availablePot, onAddBuyIn, onSetCashOut, onDeletePlayer }: Props) {
  const [showBuyIn, setShowBuyIn] = useState(false);
  const [showCashOut, setShowCashOut] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [cashOutAmount, setCashOutAmount] = useState(
    player.cash_out != null ? String(player.cash_out) : ''
  );
  const [cashOutError, setCashOutError] = useState<string | null>(null);

  const profit = player.cash_out != null ? player.cash_out - player.total_buy_in : null;
  const isCashedOut = player.cash_out != null;

  function handleCustomBuyIn() {
    const val = parseFloat(customAmount);
    if (!isNaN(val) && val > 0) {
      onAddBuyIn(player.id, val);
      setCustomAmount('');
      setShowBuyIn(false);
    }
  }

  const remainingPot = availablePot + (player.cash_out ?? 0);

  function handleCashOut() {
    const val = parseFloat(cashOutAmount);
    if (isNaN(val) || val < 0) {
      setCashOutError('Enter a valid amount');
      return;
    }
    if (val > remainingPot) {
      setCashOutError(
        `Only ${formatMoney(remainingPot)} left in the pot`
      );
      return;
    }
    onSetCashOut(player.id, val);
    setCashOutError(null);
    setShowCashOut(false);
  }

  function handleUndoCashOut() {
    onSetCashOut(player.id, null);
    setCashOutAmount('');
    setCashOutError(null);
  }

  return (
    <View style={[styles.card, isCashedOut && styles.cardCashedOut]}>
      <View style={styles.cardHeader}>
        <View style={styles.playerInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {player.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text style={styles.playerName}>{player.name}</Text>
            <Text style={styles.buyInLabel}>
              Buy-in: {formatMoney(player.total_buy_in)}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => onDeletePlayer(player.id)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Trash2 size={18} color="#6B7280" />
        </TouchableOpacity>
      </View>

      {isCashedOut ? (
        <View style={styles.cashOutRow}>
          <View style={styles.cashOutInfo}>
            <Text style={styles.cashOutLabel}>Cashed out</Text>
            <Text style={styles.cashOutValue}>{formatMoney(player.cash_out!)}</Text>
          </View>
          <View style={styles.profitContainer}>
            <Text
              style={[
                styles.profitText,
                profit != null && profit > 0 && styles.profitPositive,
                profit != null && profit < 0 && styles.profitNegative,
                profit === 0 && styles.profitNeutral,
              ]}
            >
              {profit != null && profit > 0 ? '+' : ''}
              {profit != null ? formatMoney(profit) : ''}
            </Text>
          </View>
          <TouchableOpacity style={styles.undoBtn} onPress={handleUndoCashOut}>
            <Text style={styles.undoText}>Undo</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.buyInBtn}
            onPress={() => setShowBuyIn(true)}
          >
            <Plus size={18} color="#E5E7EB" strokeWidth={2.5} />
            <Text style={styles.buyInBtnText}>Buy-in</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cashOutBtn}
            onPress={() => {
              setCashOutAmount('');
              setShowCashOut(true);
            }}
          >
            <LogOut size={18} color="#1F2937" strokeWidth={2.5} />
            <Text style={styles.cashOutBtnText}>Cash out</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Buy-in modal */}
      <Modal
        visible={showBuyIn}
        transparent
        animationType="slide"
        onRequestClose={() => setShowBuyIn(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <Pressable style={styles.modalOverlay} onPress={() => setShowBuyIn(false)}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add buy-in for {player.name}</Text>
                <TouchableOpacity onPress={() => setShowBuyIn(false)}>
                  <X size={22} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.quickAmounts}>
                {QUICK_AMOUNTS.map((amt) => (
                  <TouchableOpacity
                    key={amt}
                    style={styles.quickBtn}
                    onPress={() => {
                      onAddBuyIn(player.id, amt);
                      setShowBuyIn(false);
                    }}
                  >
                    <Text style={styles.quickBtnText}>£{amt}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Custom amount</Text>
              <View style={styles.customRow}>
                <View style={styles.inputWrapper}>
                  <Text style={styles.currencyPrefix}>£</Text>
                  <TextInput
                    style={styles.customInput}
                    value={customAmount}
                    onChangeText={setCustomAmount}
                    placeholder="0"
                    placeholderTextColor="#4B5563"
                    keyboardType="decimal-pad"
                    autoFocus
                  />
                </View>
                <TouchableOpacity
                  style={styles.customAddBtn}
                  onPress={handleCustomBuyIn}
                >
                  <Check size={22} color="#E5E7EB" strokeWidth={2.5} />
                </TouchableOpacity>
              </View>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

      {/* Cash-out modal */}
      <Modal
        visible={showCashOut}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCashOut(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <Pressable style={styles.modalOverlay} onPress={() => setShowCashOut(false)}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Cash out {player.name}</Text>
                <TouchableOpacity onPress={() => setShowCashOut(false)}>
                  <X size={22} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Final chip count</Text>
              <View style={styles.customRow}>
                <View style={styles.inputWrapper}>
                  <Text style={styles.currencyPrefix}>£</Text>
                  <TextInput
                    style={styles.customInput}
                    value={cashOutAmount}
                    onChangeText={(text) => {
                      setCashOutAmount(text);
                      setCashOutError(null);
                    }}
                    placeholder="0"
                    placeholderTextColor="#4B5563"
                    keyboardType="decimal-pad"
                    autoFocus
                  />
                </View>
                <TouchableOpacity
                  style={styles.customAddBtn}
                  onPress={handleCashOut}
                >
                  <Check size={22} color="#E5E7EB" strokeWidth={2.5} />
                </TouchableOpacity>
              </View>
              <Text style={styles.potRemainingHint}>
                {formatMoney(remainingPot)} left in pot
              </Text>
              {cashOutError && (
                <View style={styles.cashOutErrorBar}>
                  <Text style={styles.cashOutErrorText}>{cashOutError}</Text>
                </View>
              )}
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardCashedOut: {
    borderColor: '#22C55E',
    opacity: 0.95,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0EA5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: 'Inter-Bold',
    fontSize: 18,
    color: '#F8FAFC',
  },
  playerName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 17,
    color: '#F1F5F9',
    marginBottom: 2,
  },
  buyInLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#94A3B8',
  },
  deleteBtn: {
    padding: 6,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  buyInBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#0EA5E9',
    paddingVertical: 12,
    borderRadius: 12,
  },
  buyInBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: '#F0F9FF',
  },
  cashOutBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    paddingVertical: 12,
    borderRadius: 12,
  },
  cashOutBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: '#1F2937',
  },
  cashOutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  cashOutInfo: {
    flex: 1,
  },
  cashOutLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 2,
  },
  cashOutValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 18,
    color: '#F1F5F9',
  },
  profitContainer: {
    alignItems: 'flex-end',
  },
  profitText: {
    fontFamily: 'Inter-Bold',
    fontSize: 18,
  },
  profitPositive: {
    color: '#4ADE80',
  },
  profitNegative: {
    color: '#F87171',
  },
  profitNeutral: {
    color: '#94A3B8',
  },
  undoBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: '#334155',
    borderRadius: 10,
  },
  undoText: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: '#CBD5E1',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalContent: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 36,
    borderColor: '#334155',
    borderTopWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 18,
    color: '#F1F5F9',
  },
  quickAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  quickBtn: {
    flexBasis: '30%',
    flexGrow: 1,
    paddingVertical: 14,
    backgroundColor: '#334155',
    borderRadius: 12,
    alignItems: 'center',
  },
  quickBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: '#F1F5F9',
  },
  inputLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 8,
  },
  customRow: {
    flexDirection: 'row',
    gap: 10,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  currencyPrefix: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 18,
    color: '#64748B',
    marginRight: 4,
  },
  customInput: {
    flex: 1,
    fontFamily: 'Inter-SemiBold',
    fontSize: 18,
    color: '#F1F5F9',
    paddingVertical: 14,
  },
  customAddBtn: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#0EA5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  potRemainingHint: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: '#64748B',
    marginTop: 10,
    textAlign: 'center',
  },
  cashOutErrorBar: {
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#7F1D1D',
    borderRadius: 10,
  },
  cashOutErrorText: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: '#FCA5A5',
    textAlign: 'center',
  },
});
