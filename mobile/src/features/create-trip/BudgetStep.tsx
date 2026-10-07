import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme';
import { StepHeading } from './StepHeading';

const CURRENCIES = ['AUD', 'USD', 'EUR', 'GBP', 'INR', 'NPR', 'JPY', 'SGD'];

type Props = {
  budget: string;
  currency: string;
  nights: number | null;
  travellers: number;
  onChange: (patch: { budget?: string; currency?: string }) => void;
};

export function BudgetStep({ budget, currency, nights, travellers, onChange }: Props) {
  const amount = Number(budget);
  const perPersonPerDay = amount > 0 && nights && nights > 0 ? Math.round(amount / (travellers * nights)) : null;

  return (
    <View>
      <StepHeading
        title="What's your total budget?"
        subtitle="Include everything: flights, stay, food, activities and spending money."
      />

      <View style={styles.amountWrap}>
        <Text style={styles.currencyLabel}>{currency}</Text>
        <TextInput
          style={styles.amount}
          value={budget}
          onChangeText={(t) => onChange({ budget: t.replace(/[^0-9]/g, '') })}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={colors.textSecondary}
        />
      </View>

      {perPersonPerDay !== null && (
        <Text style={styles.hint}>
          About {currency} {perPersonPerDay.toLocaleString()} per person per day, flights included.
        </Text>
      )}

      <Text style={styles.label}>Currency</Text>
      <View style={styles.chips}>
        {CURRENCIES.map((c) => (
          <Pressable
            key={c}
            onPress={() => onChange({ currency: c })}
            style={[styles.chip, c === currency && styles.chipActive]}
          >
            <Text style={[styles.chipText, c === currency && styles.chipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  amountWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
  },
  currencyLabel: { ...typography.heading, color: colors.textSecondary },
  amount: { flex: 1, fontSize: 36, fontWeight: '700', color: colors.navy, paddingVertical: spacing.md },
  hint: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.sm },
  label: { ...typography.body, color: colors.navy, fontWeight: '600', marginTop: spacing.lg, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { ...typography.body, color: colors.navy },
  chipTextActive: { color: colors.textInverse, fontWeight: '600' },
});