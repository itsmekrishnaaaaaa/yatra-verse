import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, radius, shadows, spacing, typography } from '../../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const MENU_ITEMS: { id: string; label: string; icon: IconName; href?: string }[] = [
  { id: 'trips', label: 'My Trips', icon: 'briefcase-outline', href: '/saved' },
  { id: 'places', label: 'Saved Places', icon: 'bookmark-outline', href: '/saved' },
  { id: 'budget', label: 'Budget & Preferences', icon: 'wallet-outline', href: '/preferences' },
  { id: 'notifs', label: 'Notifications', icon: 'notifications-outline', href: '/notifications' },
  { id: 'settings', label: 'Settings', icon: 'settings-outline' },
  { id: 'help', label: 'Help & Support', icon: 'help-circle-outline' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* Profile Header matching Screen 15 */}
      <View style={[styles.profileHeader, { paddingTop: insets.top + spacing.lg }]}>
        <View style={styles.avatarWrap}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
            }}
            style={styles.avatar}
          />
        </View>
        <Text style={styles.userName}>Alex Carter</Text>
        <Text style={styles.userSub}>Explorer since 2025</Text>
      </View>

      {/* Menu List matching Screen 15 */}
      <ScrollView contentContainerStyle={styles.menuContent} showsVerticalScrollIndicator={false}>
        <View style={styles.menuGroup}>
          {MENU_ITEMS.map((item, idx) => {
            const isLast = idx === MENU_ITEMS.length - 1;
            return (
              <Pressable
                key={item.id}
                style={[styles.menuRow, !isLast && styles.menuRowBorder]}
                onPress={() => {
                  if (item.href) router.push(item.href as never);
                }}
              >
                <View style={styles.iconWrap}>
                  <Ionicons name={item.icon} size={20} color={colors.navy} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  profileHeader: {
    backgroundColor: colors.surface,
    alignItems: 'center',
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  avatarWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
    marginBottom: spacing.sm,
    ...shadows.card,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  userName: {
    ...typography.title,
    fontSize: 20,
    fontWeight: '700',
    color: colors.navy,
  },
  userSub: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  menuContent: {
    padding: spacing.lg,
  },
  menuGroup: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  iconWrap: {
    width: 24,
    alignItems: 'center',
  },
  menuLabel: {
    ...typography.body,
    fontWeight: '500',
    color: colors.navy,
    flex: 1,
    fontSize: 15,
  },
});
