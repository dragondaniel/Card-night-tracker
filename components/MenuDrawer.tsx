import React, { createContext, useContext, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Menu, X, Spade, Club } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type MenuContextType = {
  openMenu: () => void;
  closeMenu: () => void;
};

const MenuContext = createContext<MenuContextType | null>(null);

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error('useMenu must be used within MenuProvider');
  return ctx;
}

export function MenuProvider({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const openMenu = useCallback(() => setVisible(true), []);
  const closeMenu = useCallback(() => setVisible(false), []);

  const navigateTo = (href: string) => {
    closeMenu();
    router.push(href as any);
  };

  const items = [
    { label: 'Poker Night', href: '/(tabs)/poker', icon: Spade },
    { label: 'Big 2', href: '/(tabs)/big2', icon: Club },
  ];

  return (
    <MenuContext.Provider value={{ openMenu, closeMenu }}>
      {children}
      <Modal visible={visible} transparent animationType="slide" onRequestClose={closeMenu}>
        <Pressable style={styles.overlay} onPress={closeMenu}>
          <Pressable
            style={[styles.drawer, { paddingTop: insets.top + 8 }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>Menu</Text>
              <TouchableOpacity onPress={closeMenu} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
                <X size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {items.map((item) => {
              const Icon = item.icon;
              const active = pathname.includes(item.href.split('/').pop() || '');
              return (
                <TouchableOpacity
                  key={item.href}
                  style={[styles.menuItem, active && styles.menuItemActive]}
                  onPress={() => navigateTo(item.href)}
                >
                  <Icon size={22} color={active ? '#0EA5E9' : '#CBD5E1'} strokeWidth={2.5} />
                  <Text style={[styles.menuItemText, active && styles.menuItemTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </MenuContext.Provider>
  );
}

export function HamburgerButton() {
  const { openMenu } = useMenu();
  return (
    <TouchableOpacity onPress={openMenu} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
      <Menu size={24} color="#94A3B8" strokeWidth={2.5} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 280,
    backgroundColor: '#0F172A',
    borderRightColor: '#1E293B',
    borderRightWidth: 1,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomColor: '#1E293B',
    borderBottomWidth: 1,
  },
  drawerTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: 20,
    color: '#F1F5F9',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  menuItemActive: {
    backgroundColor: '#1E293B',
  },
  menuItemText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: '#CBD5E1',
  },
  menuItemTextActive: {
    color: '#0EA5E9',
  },
});
