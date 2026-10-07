import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme';
import { StepHeading } from './StepHeading';

type Props = {
  adults: number;
  children: number;
  onChange: (patch: { adults?: number; children?: number }) => void;
};

export function TravellersStep({ adults, children, onChange }: Props) {
  return (
    <View>
      <StepHeading title="Who's going?" subtitle="This helps us size rooms and costs." />
      <Counter
        label="Adults"
        hint="Age 13 and over"
        value={adults}
        min={1}
        max={10}
        onChange={(v) => onChange({ adults: v })}
      />
      <Counter
        label="Children"
        hint="Under 13"
        value={children}
        min={0}
        max={10}
        onChange={(v) => onChange({ children: v })}
      />
    </View>
  );
}

type CounterProps = {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

function Counter({ label, hint, value, min, max, onChange }: CounterProps) {
  const atMin = value <= min;
  const atMax = value >= max;
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.hint}>{hint}</Text>
      </View>
      <Pressable
        onPress={() => onChange(value - 1)}
        disabled={atMin}
        style={[styles.btn, atMin && styles.btnOff]}
      >
        <Ionicons name="remove" size={22} color={colors.blue} />
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable
        onPress={() => onChange(value + 1)}
        disabled={atMax}
        style={[styles.btn, atMax && styles.btnOff]}
      >
        <Ionicons name="add" size={22} color={colors.blue} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  label: { ...typography.body, color: colors.navy, fontWeight: '600' },
  hint: { ...typography.caption, color: colors.textSecondary },
  btn: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOff: { opacity: 0.3 },
  value: { ...typography.heading, color: colors.navy, minWidth: 28, textAlign: 'center' },
});