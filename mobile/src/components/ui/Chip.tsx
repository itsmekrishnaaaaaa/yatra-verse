import { Pressable, Text, StyleSheet, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme';

type Props = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function Chip({ label, onPress, selected, style, textStyle }: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.selected, style]}>
      <Text style={[styles.text, selected && styles.textSelected, textStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.navy, borderColor: colors.navy },
  text: { ...typography.body, color: colors.navy },
  textSelected: { color: colors.textInverse, fontWeight: '600' },
});
