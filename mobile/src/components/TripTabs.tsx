import { View, Text, Pressable, StyleSheet } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../theme';

const TABS = [
  { href: '/trip', label: 'Overview', icon: 'grid-outline' as const },
  { href: '/trip/itinerary', label: 'Days', icon: 'calendar-outline' as const },
  { href: '/trip/map', label: 'Map', icon: 'map-outline' as const },
  { href: '/trip/hotels', label: 'Stay', icon: 'bed-outline' as const },
  { href: '/trip/budget', label: 'Budget', icon: 'wallet-outline' as const },
];

export function TripTabs() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {TABS.map((tab) => {
        const active = pathname === tab.href;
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
  item: { flex: 1, alignItems: 'center', gap: 4 },
  label: { ...typography.caption, color: colors.textSecondary },
  active: { color: colors.blue, fontWeight: '600' },
});
