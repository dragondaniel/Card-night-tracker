import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, Spade, ChevronRight, Trash2 } from 'lucide-react-native';
import { formatMoney } from '@/lib/format';
import { HamburgerButton } from '@/components/MenuDrawer';
import { ErrorBar } from '@/components/ErrorBar';
import type { Big2Controller } from './useBig2';
import { sharedStyles } from './sharedStyles';

const listStyles = StyleSheet.create({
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
  gameCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  gameCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  gameIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#0EA5E9',
  },
  gameName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 17,
    color: '#F1F5F9',
    marginBottom: 4,
  },
  gameMeta: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#64748B',
  },
  gameCardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteGameBtn: {
    padding: 6,
  },
});

export function GameListView({ screen }: { screen: Big2Controller }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[sharedStyles.container, { paddingTop: insets.top }]}>
      <View style={sharedStyles.header}>
        <View style={sharedStyles.headerLeft}>
          <HamburgerButton />
          <View>
            <Text style={sharedStyles.headerTitle}>Big 2</Text>
            <Text style={sharedStyles.headerSubtitle}>
              {screen.games.length} {screen.games.length === 1 ? 'game' : 'games'}
            </Text>
          </View>
        </View>
      </View>

      {screen.error && <ErrorBar message={screen.error} onDismiss={screen.dismissError} />}

      {screen.loading ? (
        <View style={sharedStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#0EA5E9" />
        </View>
      ) : (
        <ScrollView
          style={sharedStyles.scrollView}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 + insets.bottom }}
        >
          {screen.games.length === 0 ? (
            <View style={listStyles.emptyState}>
              <Spade size={48} color="#334155" />
              <Text style={listStyles.emptyTitle}>No games yet</Text>
              <Text style={listStyles.emptySubtitle}>Create a new game to start tracking</Text>
            </View>
          ) : (
            screen.games.map((game) => (
              <TouchableOpacity
                key={game.id}
                style={listStyles.gameCard}
                onPress={() => screen.handleOpenGame(game)}
              >
                <View style={listStyles.gameCardLeft}>
                  <View style={listStyles.gameIconWrap}>
                    <Spade size={20} color="#0EA5E9" />
                  </View>
                  <View>
                    <Text style={listStyles.gameName}>{game.name}</Text>
                    <Text style={listStyles.gameMeta}>
                      {formatMoney(game.denomination)}/card ·{' '}
                      {game.status === 'in_progress' ? 'In Progress' : 'Completed'}
                    </Text>
                  </View>
                </View>
                <View style={listStyles.gameCardRight}>
                  <TouchableOpacity
                    style={listStyles.deleteGameBtn}
                    onPress={() => screen.handleDeleteGame(game.id)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Trash2 size={16} color="#64748B" />
                  </TouchableOpacity>
                  <ChevronRight size={20} color="#475569" />
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}

      <View style={[listStyles.fabContainer, { paddingBottom: 20 + insets.bottom }]}>
        <TouchableOpacity style={listStyles.fab} onPress={screen.handleStartCreate}>
          <Plus size={24} color="#F0F9FF" strokeWidth={2.5} />
          <Text style={listStyles.fabText}>New Game</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
