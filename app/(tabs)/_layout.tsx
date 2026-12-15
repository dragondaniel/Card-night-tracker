import { Tabs } from 'expo-router';
import { Spade, Spade as Spade2 } from 'lucide-react-native';
import { useMemo } from 'react';

export default function TabLayout() {
  const tabBarStyle = useMemo(
    () => ({
      display: 'none' as const,
      backgroundColor: '#0F172A',
      borderTopColor: '#1E293B',
      borderTopWidth: 1,
    }),
    []
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle,
        tabBarActiveTintColor: '#0EA5E9',
        tabBarInactiveTintColor: '#64748B',
        tabBarLabelStyle: {
          fontFamily: 'Inter-SemiBold',
          fontSize: 13,
        },
      }}
    >
      <Tabs.Screen
        name="poker"
        options={{
          title: 'Poker Night',
          tabBarIcon: ({ size, color }) => (
            <Spade size={size} color={color} strokeWidth={2.5} />
          ),
        }}
      />
      <Tabs.Screen
        name="big2"
        options={{
          title: 'Big 2',
          tabBarIcon: ({ size, color }) => (
            <Spade2 size={size} color={color} strokeWidth={2.5} />
          ),
        }}
      />
    </Tabs>
  );
}
