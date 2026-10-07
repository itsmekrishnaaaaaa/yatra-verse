import { Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../theme';

export function EstimateHint({ text = 'Figures are estimates for UI preview, not live prices.' }: { text?: string }) {
  return <Text style={styles.text}>{text}</Text>;
}

const styles = StyleSheet.create({
  text: {
    ...typography.caption,
    color: colors.textSecondary,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
  },
});
