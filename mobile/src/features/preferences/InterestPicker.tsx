import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme';
import { Chip } from '../../components/ui/Chip';
import { InterestLevel, Option } from '../../types';

type LevelStyle = { label: string; chip: ViewStyle; text: TextStyle };

const LEVELS: Record<InterestLevel, LevelStyle> = {
  nice: {
    label: 'Nice to have',
    chip: { backgroundColor: colors.surface, borderColor: colors.teal },
    text: { color: colors.teal, fontWeight: '600' },
  },
  should: {
    label: 'Should have',
    chip: { backgroundColor: colors.blue, borderColor: colors.blue },
    text: { color: colors.textInverse, fontWeight: '600' },
  },
  must: {
    label: 'Must have',
    chip: { backgroundColor: colors.navy, borderColor: colors.navy },
    text: { color: colors.textInverse, fontWeight: '600' },
  },
  avoid: {
    label: 'Avoid',
    chip: { backgroundColor: colors.surface, borderColor: colors.danger },
    text: { color: colors.danger, fontWeight: '600' },
  },
};

// Tapping cycles: off -> nice -> should -> must -> avoid -> off
const ORDER: (InterestLevel | null)[] = [null, 'nice', 'should', 'must', 'avoid'];

function nextLevel(current?: InterestLevel): InterestLevel | null {
  const i = ORDER.indexOf(current ?? null);
  return ORDER[(i + 1) % ORDER.length];
}

type Props = {
  options: Option[];
  levels: Record<string, InterestLevel>;
  onChange: (levels: Record<string, InterestLevel>) => void;
};

export function InterestPicker({ options, levels, onChange }: Props) {
  const handlePress = (id: string) => {
    const next = nextLevel(levels[id]);
    const copy = { ...levels };
    if (next === null) delete copy[id];
    else copy[id] = next;
    onChange(copy);
  };

  return (
    <View>
      <View style={styles.legend}>
        {(Object.keys(LEVELS) as InterestLevel[]).map((key) => (
          <View key={key} style={[styles.legendItem, LEVELS[key].chip]}>
            <Text style={[styles.legendText, LEVELS[key].text]}>{LEVELS[key].label}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.hint}>Tap an interest to cycle through the levels. Tap again to clear.</Text>

      <View style={styles.row}>
        {options.map((o) => {
          const level = levels[o.id];
          return (
            <Chip
              key={o.id}
              label={level ? `${o.label} · ${LEVELS[level].label.split(' ')[0]}` : o.label}
              onPress={() => handlePress(o.id)}
              style={level ? LEVELS[level].chip : undefined}
              textStyle={level ? LEVELS[level].text : undefined}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  legendItem: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  legendText: { ...typography.caption },
  hint: { ...typography.caption, color: colors.textSecondary, marginVertical: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
