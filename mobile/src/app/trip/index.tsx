import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { useCurrentTrip } from '../../features/trip/useCurrentTrip';
import { COVER } from '../../mock/covers';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface CategoryTile {
  id: string;
  label: string;
  amount: string;
  icon: IconName;
  iconColor: string;
  bgColor: string;
}

const TILES: CategoryTile[] = [
  { id: 'flight', label: 'Flight', amount: '$1,100', icon: 'airplane-outline', iconColor: '#0284C7', bgColor: '#F0F9FF' },
  { id: 'stay', label: 'Accommodation', amount: '$900', icon: 'bed-outline', iconColor: '#0D9488', bgColor: '#F0FDFA' },
  { id: 'food', label: 'Food', amount: '$450', icon: 'restaurant-outline', iconColor: '#EA580C', bgColor: '#FFF7ED' },
  { id: 'act', label: 'Activities', amount: '$400', icon: 'ticket-outline', iconColor: '#7C3AED', bgColor: '#F5F3FF' },
  { id: 'trans', label: 'Transport', amount: '$250', icon: 'car-outline', iconColor: '#2563EB', bgColor: '#EFF6FF' },
  { id: 'pers', label: 'Personal', amount: '$400', icon: 'bag-handle-outline', iconColor: '#DB2777', bgColor: '#FDF2F8' },
];

export default function TripOverview() {
  const { trip } = useCurrentTrip();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.replace('/home')} hitSlop={12} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Tokyo, Japan</Text>
          <Text style={styles.headerSub}>12 Oct – 19 Oct · 2 travellers</Text>
        </View>
        <Pressable onPress={() => router.push('/trip/edit')} hitSlop={12} style={styles.iconBtn}>
          <Ionicons name="create-outline" size={22} color={colors.navy} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Photo Card matching Screen 8 */}
        <View style={styles.heroCard}>
          <Image
            source={{ uri: COVER.tokyoHero }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
        </View>

        {/* Total Budget Card with 94% Gauge */}
        <View style={styles.budgetCard}>
          <View style={styles.budgetLeft}>
            <Text style={styles.budgetLabel}>Total Budget</Text>
            <Text style={styles.budgetAmount}>$3,500 AUD</Text>
            <Text style={styles.budgetEst}>Estimated: $3,284</Text>
            <Text style={styles.budgetRem}>Remaining: $216</Text>
          </View>

          <View style={styles.gaugeWrap}>
            <View style={styles.gaugeOuter}>
              <View style={styles.gaugeInner}>
                <Text style={styles.gaugeVal}>94%</Text>
                <Text style={styles.gaugeSub}>Used</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 3x2 Category Grid */}
        <View style={styles.grid}>
          {TILES.map((t) => (
            <View key={t.id} style={styles.tileCard}>
              <View style={[styles.tileIconCircle, { backgroundColor: t.bgColor }]}>
                <Ionicons name={t.icon} size={20} color={t.iconColor} />
              </View>
              <Text style={styles.tileLabel}>{t.label}</Text>
              <Text style={styles.tileAmount}>{t.amount}</Text>
            </View>
          ))}
        </View>

        {/* Section: Your 7-Day Itinerary */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Your 7-Day Itinerary</Text>
          <Pressable onPress={() => router.push('/trip/itinerary')}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        {/* Day 1 Preview Card matching Screen 8 */}
        <Pressable
          style={styles.dayCard}
          onPress={() => router.push('/trip/itinerary')}
        >
          <Image
            source={{ uri: COVER.tokyoHero }}
            style={styles.dayThumb}
            contentFit="cover"
          />
          <View style={styles.dayInfo}>
            <Text style={styles.dayTitle}>Day 1 – Arrival & Shibuya</Text>
            <Text style={styles.dayTags}>Hotels · Dinner · Nightlife</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  headerTitleWrap: {
    alignItems: 'center',
  },
  headerTitle: {
    ...typography.heading,
    fontSize: 17,
    fontWeight: '700',
    color: colors.navy,
  },
  headerSub: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    height: 180,
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...shadows.card,
  },
  budgetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  budgetLeft: {
    flex: 1,
  },
  budgetLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  budgetAmount: {
    ...typography.title,
    fontSize: 24,
    fontWeight: '700',
    color: colors.navy,
    marginVertical: 2,
  },
  budgetEst: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  budgetRem: {
    ...typography.caption,
    color: colors.teal,
    fontWeight: '600',
    fontSize: 12,
    marginTop: 2,
  },
  gaugeWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 7,
    borderColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  gaugeInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeVal: {
    ...typography.heading,
    fontSize: 16,
    fontWeight: '700',
    color: colors.navy,
  },
  gaugeSub: {
    ...typography.caption,
    fontSize: 10,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    justifyContent: 'space-between',
  },
  tileCard: {
    width: '31%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  tileIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  tileLabel: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  tileAmount: {
    ...typography.body,
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
    marginTop: 2,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.heading,
    fontSize: 16,
    color: colors.navy,
    fontWeight: '700',
  },
  seeAll: {
    ...typography.caption,
    color: '#0284C7',
    fontWeight: '600',
  },
  dayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    gap: spacing.md,
    ...shadows.card,
  },
  dayThumb: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
  },
  dayInfo: {
    flex: 1,
  },
  dayTitle: {
    ...typography.body,
    fontWeight: '600',
    fontSize: 14,
    color: colors.navy,
  },
  dayTags: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
});
