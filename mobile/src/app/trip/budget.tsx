import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { useCurrentTrip } from '../../features/trip/useCurrentTrip';
import { NoTripState } from '../../features/trip/NoTripState';
import { CATEGORY_META } from '../../features/trip/categoryMeta';
import { formatMoney } from '../../features/trip/tripLabels';
import type { Trip } from '../../types';

export default function BudgetBreakdown() {
  const { trip } = useCurrentTrip();
  if (!trip) return <NoTripState />;
  return <Breakdown trip={trip} />;
}

function Breakdown({ trip }: { trip: Trip }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { budget } = trip;
  const usedPct = budget.total > 0 ? Math.round((budget.estimated / budget.total) * 100) : 0;
  const over = budget.remaining < 0;
  const estimatedTotal = budget.lines.reduce((sum, line) => sum + line.amount, 0) || 1;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.replace('/trip' as never)} hitSlop={12} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <Text style={styles.headerTitle}>Budget Breakdown</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.topCard}>
          <Text style={styles.topAmount}>{formatMoney(budget.total, budget.currency)}</Text>
          <Text style={styles.topLabel}>Total Budget</Text>
          <View style={[styles.donutRing, over && { borderColor: colors.danger }]}>
            <Text style={[styles.donutPct, over && { color: colors.danger }]}>{usedPct}%</Text>
            <Text style={styles.donutUsed}>Used</Text>
          </View>
          <Text style={[styles.statusText, over && { color: colors.danger }]}>
            {over
              ? `Estimated ${formatMoney(budget.estimated, budget.currency)} – over by ${formatMoney(budget.overBy, budget.currency)}`
              : `Estimated ${formatMoney(budget.estimated, budget.currency)} – ${formatMoney(budget.remaining, budget.currency)} to spare`}
          </Text>
        </View>

        <View style={styles.rowsList}>
          {budget.lines.map((line, idx) => {
            const meta = CATEGORY_META[line.category];
            const share = line.amount / estimatedTotal;
            return (
              <View key={line.category} style={[styles.catRow, idx === budget.lines.length - 1 && styles.lastRow]}>
                <View style={styles.catTop}>
                  <View style={[styles.iconDot, { backgroundColor: meta.bg }]}>
                    <Ionicons name={meta.icon} size={16} color={meta.color} />
                  </View>
                  <Text style={styles.catName}>{line.label}</Text>
                  <Text style={styles.catAmount}>{formatMoney(line.amount, budget.currency)}</Text>
                  <Text style={styles.catPct}>{Math.round(share * 100)}%</Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[styles.barFill, { width: `${Math.min(100, share * 100)}%`, backgroundColor: meta.color }]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {budget.options.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>{over ? 'Ways to fit your budget' : 'Ways to save more'}</Text>
            {budget.options.map((option) => (
              <View key={option.id} style={styles.optionCard}>
                <View style={styles.optionIcon}>
                  <Ionicons name="bulb-outline" size={18} color={colors.teal} />
                </View>
                <View style={styles.optionBody}>
                  <Text style={styles.optionTitle}>{option.label}</Text>
                  <Text style={styles.optionDetail}>{option.detail}</Text>
                </View>
                {option.savings > 0 ? (
                  <Text style={styles.optionSavings}>
                    {option.id === 'increase-budget' ? '+' : '−'}
                    {formatMoney(option.savings, budget.currency)}
                  </Text>
                ) : null}
              </View>
            ))}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  headerTitle: { ...typography.heading, fontSize: 17, fontWeight: '700', color: colors.navy },
  iconBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  scrollContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: 110 },
  topCard: { alignItems: 'center', marginBottom: spacing.lg },
  topAmount: { ...typography.title, fontSize: 28, fontWeight: '700', color: colors.navy },
  topLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
    marginBottom: spacing.lg,
  },
  donutRing: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 14,
    borderColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutPct: { ...typography.title, fontSize: 26, fontWeight: '700', color: colors.navy },
  donutUsed: {
    ...typography.caption,
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  statusText: {
    ...typography.caption,
    color: colors.teal,
    fontWeight: '600',
    marginTop: spacing.md,
    textAlign: 'center',
  },
  rowsList: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  catRow: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', gap: spacing.sm },
  lastRow: { borderBottomWidth: 0 },
  catTop: { flexDirection: 'row', alignItems: 'center' },
  iconDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  catName: { ...typography.body, fontSize: 14, color: colors.navy, fontWeight: '500', flex: 1 },
  catAmount: { ...typography.body, fontSize: 14, fontWeight: '700', color: colors.navy, marginRight: spacing.md },
  catPct: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
    width: 36,
    textAlign: 'right',
  },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: '#F1F5F9', overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  sectionTitle: {
    ...typography.heading,
    fontSize: 16,
    fontWeight: '700',
    color: colors.navy,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  optionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E6F6F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionBody: { flex: 1 },
  optionTitle: { ...typography.body, fontSize: 14, fontWeight: '600', color: colors.navy },
  optionDetail: { ...typography.caption, fontSize: 12, marginTop: 2 },
  optionSavings: { ...typography.body, fontSize: 13, fontWeight: '700', color: colors.teal },
});
