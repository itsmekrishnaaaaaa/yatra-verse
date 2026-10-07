import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { LogoMark } from '../components/LogoMark';

interface NotifCard {
  id: string;
  timeAgo: string;
  title: string;
  subtitle: string;
  actionText?: string;
}

const NOTIFICATIONS: NotifCard[] = [
  {
    id: 'n1',
    timeAgo: '9m ago',
    title: 'Your flight to Tokyo is confirmed!',
    subtitle: 'View details →',
    actionText: 'View details →',
  },
  {
    id: 'n2',
    timeAgo: '2h ago',
    title: 'Hotel check-in is tomorrow',
    subtitle: "Don't forget to bring your ID.",
  },
  {
    id: 'n3',
    timeAgo: '5h ago',
    title: 'New recommendation',
    subtitle: 'Check out these hidden gems in Tokyo!',
  },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* Top Back Navigation */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.textInverse} />
        </Pressable>
      </View>

      {/* Lockscreen Clock & Date matching Screen 17 */}
      <View style={styles.clockWrap}>
        <Text style={styles.clockText}>9:41</Text>
        <Text style={styles.dateText}>Monday, 12 October</Text>
      </View>

      {/* Notifications List matching Screen 17 */}
      <View style={styles.notifsList}>
        {NOTIFICATIONS.map((n) => (
          <Pressable
            key={n.id}
            style={styles.notifCard}
            onPress={() => router.push('/trip' as never)}
          >
            <View style={styles.notifTopRow}>
              <View style={styles.logoTitleRow}>
                <LogoMark size={20} />
                <Text style={styles.appTitle}>Yatra Verse</Text>
              </View>
              <Text style={styles.timeAgoText}>{n.timeAgo}</Text>
            </View>

            <Text style={styles.notifTitle}>{n.title}</Text>
            <Text style={styles.notifSubtitle}>{n.subtitle}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A', // Dark lockscreen theme matching Screen 17
    paddingHorizontal: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clockWrap: {
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.xxl,
  },
  clockText: {
    fontSize: 72,
    fontWeight: '300',
    color: colors.textInverse,
    letterSpacing: -1,
  },
  dateText: {
    ...typography.body,
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '500',
    marginTop: 2,
  },
  notifsList: {
    gap: spacing.md,
  },
  notifCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    ...shadows.card,
  },
  notifTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  logoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  appTitle: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: '600',
  },
  timeAgoText: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
  },
  notifTitle: {
    ...typography.body,
    color: colors.textInverse,
    fontWeight: '600',
    fontSize: 14,
    marginTop: 2,
  },
  notifSubtitle: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 13,
    marginTop: 2,
  },
});
