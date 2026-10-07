import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { Button } from '../../components/ui/Button';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface BudgetRow {
  id: string;
  label: string;
  amount: string;
  pct: string;
  icon: IconName;
  iconColor: string;
  circleColor: string;
}

const BUDGET_ROWS: BudgetRow[] = [
  { id: 'flight', label: 'Flight', amount: '$1,100', pct: '31%', icon: 'airplane', iconColor: '#0284C7', circleColor: '#0284C7' },
  { id: 'stay', label: 'Accommodation', amount: '$900', pct: '26%', icon: 'bed', iconColor: '#0D9488', circleColor: '#0D9488' },
  { id: 'food', label: 'Food', amount: '$450', pct: '13%', icon: 'restaurant', iconColor: '#EA580C', circleColor: '#EA580C' },
  { id: 'act', label: 'Activities', amount: '$400', pct: '11%', icon: 'ticket', iconColor: '#7C3AED', circleColor: '#7C3AED' },
  { id: 'trans', label: 'Transport', amount: '$250', pct: '7%', icon: 'car', iconColor: '#2563EB', circleColor: '#2563EB' },
  { id: 'pers', label: 'Personal Spending', amount: '$400', pct: '11%', icon: 'bag-handle', iconColor: '#DB2777', circleColor: '#DB2777' },
];

export default function BudgetBreakdown() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* Header matching Screen 12 */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.replace('/trip' as never)} hitSlop={12} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <Text style={styles.headerTitle}>Budget Breakdown</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Total Budget and Donut Gauge matching Screen 12 */}
        <View style={styles.topCard}>
          <Text style={styles.topAmount}>$3,500 AUD</Text>
          <Text style={styles.topLabel}>Total Budget</Text>

          {/* Donut Chart Visual */}
          <View style={styles.donutContainer}>
            <View style={styles.donutRing}>
              <View style={styles.donutCenter}>
                <Text style={styles.donutPct}>94%</Text>
                <Text style={styles.donutUsed}>Used</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Category Rows matching Screen 12 */}
        <View style={styles.rowsList}>
          {BUDGET_ROWS.map((row) => (
            <View key={row.id} style={styles.catRow}>
              <View style={[styles.iconDot, { backgroundColor: `${row.iconColor}18` }]}>
                <Ionicons name={row.icon} size={16} color={row.iconColor} />
              </View>
              <Text style={styles.catName}>{row.label}</Text>
              <Text style={styles.catAmount}>{row.amount}</Text>
              <Text style={styles.catPct}>{row.pct}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* View Details Button matching Screen 12 */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button
          title="View Details"
          onPress={() => router.push('/trip/edit')}
        />
      </View>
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
  headerTitle: {
    ...typography.heading,
    fontSize: 17,
    fontWeight: '700',
    color: colors.navy,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 110,
  },
  topCard: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  topAmount: {
    ...typography.title,
    fontSize: 28,
    fontWeight: '700',
    color: colors.navy,
  },
  topLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
    marginBottom: spacing.lg,
  },
  donutContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutRing: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 14,
    borderColor: '#0284C7',
    borderTopColor: '#0D9488',
    borderRightColor: '#EA580C',
    borderBottomColor: '#0F1E36',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  donutCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutPct: {
    ...typography.title,
    fontSize: 26,
    fontWeight: '700',
    color: colors.navy,
  },
  donutUsed: {
    ...typography.caption,
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  rowsList: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  iconDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  catName: {
    ...typography.body,
    fontSize: 14,
    color: colors.navy,
    fontWeight: '500',
    flex: 1,
  },
  catAmount: {
    ...typography.body,
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
    marginRight: spacing.md,
  },
  catPct: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
    width: 32,
    textAlign: 'right',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: colors.background,
  },
});
