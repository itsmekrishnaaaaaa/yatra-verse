import { View, Pressable, Text, StyleSheet } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, spacing, typography } from '../../theme';

type Icon = ComponentProps<typeof Ionicons>['name'];

const TABS: { href: string; label: string; icon: Icon; match: string }[] = [
  { href: '/trip', label: 'Overview', icon: 'grid-outline', match: '/trip' },
  { href: '/trip/itinerary', label: 'Days', icon: 'calendar-outline', match: '/trip/itinerary' },
  { href: '/trip/map', label: 'Map', icon: 'map-outline', match: '/trip/map' },
  { href: '/trip/hotels', label: 'Stay', icon: 'bed-outline', match: '/trip/hotels' },
  { href: '/trip/budget', label: 'Budget', icon: 'wallet-outline', match: '/trip/budget' },
];

export function TripTabs() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  if (pathname.includes('/edit')) return null;

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {TABS.map((tab) => {
        const active = tab.match === '/trip' ? pathname === '/trip' : pathname.startsWith(tab.match);
        return (
          <Pressable key={tab.href} style={styles.item} onPress={() => router.replace(tab.href as never)}>
            <Ionicons name={tab.icon} size={22} color={active ? colors.blue : colors.textSecondary} />
            <Text style={[styles.label, active && styles.active]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  item: { flex: 1, alignItems: 'center', gap: 2 },
  label: { ...typography.caption, color: colors.textSecondary, fontSize: 11 },
  active: { color: colors.blue, fontWeight: '600' },
});
