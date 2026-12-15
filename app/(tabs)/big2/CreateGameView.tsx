import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, X, Check } from 'lucide-react-native';
import { formatMoney } from '@/lib/format';
import { calculateRoundAmount } from '@/lib/big2';
import { HamburgerButton } from '@/components/MenuDrawer';
import { ErrorBar } from '@/components/ErrorBar';
import type { Big2Controller } from './useBig2';
import { sharedStyles } from './sharedStyles';

const DENOMINATIONS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1];

const createStyles = StyleSheet.create({
  inputLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 8,
  },
  helperText: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#475569',
    marginBottom: 12,
  },
  textInput: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 18,
    color: '#F1F5F9',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  denomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  denomBtn: {
    flexBasis: '30%',
    flexGrow: 1,
    paddingVertical: 16,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  denomBtnActive: {
    backgroundColor: '#0EA5E9',
    borderColor: '#0EA5E9',
  },
  denomBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: '#CBD5E1',
  },
  denomBtnTextActive: {
    color: '#F0F9FF',
  },
  previewBox: {
    marginTop: 20,
    backgroundColor: '#1C1917',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#B45309',
    gap: 6,
  },
  previewTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: '#FBBF24',
    marginBottom: 4,
  },
  previewText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#CBD5E1',
  },
  createGameBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0EA5E9',
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 24,
  },
  createGameBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 17,
    color: '#F0F9FF',
  },
});

export function CreateGameView({ screen }: { screen: Big2Controller }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[sharedStyles.container, { paddingTop: insets.top }]}>
      <View style={sharedStyles.header}>
        <View style={sharedStyles.headerLeft}>
          <HamburgerButton />
          <TouchableOpacity style={sharedStyles.backBtn} onPress={screen.handleCancelCreate}>
            <ArrowLeft size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>
        <Text style={sharedStyles.headerTitle}>New Game</Text>
        <View style={{ width: 40 }} />
      </View>

      {screen.error && <ErrorBar message={screen.error} onDismiss={screen.dismissError} />}

      <ScrollView
        style={sharedStyles.scrollView}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 + insets.bottom }}
      >
        <Text style={createStyles.inputLabel}>Game name</Text>
        <TextInput
          style={createStyles.textInput}
          value={screen.newGameName}
          onChangeText={screen.setNewGameName}
          placeholder="e.g. Friday Night Big 2"
          placeholderTextColor="#4B5563"
        />

        <Text style={[createStyles.inputLabel, { marginTop: 24 }]}>Denomination per card</Text>
        <Text style={createStyles.helperText}>
          Each card is worth this amount. 13 cards are doubled.
        </Text>
        <View style={createStyles.denomGrid}>
          {DENOMINATIONS.map((denom) => (
            <TouchableOpacity
              key={denom}
              style={[
                createStyles.denomBtn,
                screen.selectedDenom === denom && createStyles.denomBtnActive,
              ]}
              onPress={() => screen.setSelectedDenom(denom)}
            >
              <Text
                style={[
                  createStyles.denomBtnText,
                  screen.selectedDenom === denom && createStyles.denomBtnTextActive,
                ]}
              >
                {formatMoney(denom)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={createStyles.previewBox}>
          <Text style={createStyles.previewTitle}>Example</Text>
          <Text style={createStyles.previewText}>
            10 cards = {formatMoney(calculateRoundAmount(10, screen.selectedDenom))}
          </Text>
          <Text style={createStyles.previewText}>
            13 cards = {formatMoney(calculateRoundAmount(13, screen.selectedDenom))} (doubled)
          </Text>
        </View>

        <TouchableOpacity style={createStyles.createGameBtn} onPress={screen.handleCreateGame}>
          <Check size={22} color="#F0F9FF" strokeWidth={2.5} />
          <Text style={createStyles.createGameBtnText}>Create Game</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
