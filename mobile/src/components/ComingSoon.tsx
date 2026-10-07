import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../theme';

export function ComingSoon({ title }: { title: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.sub}>Coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  title: { ...typography.title, color: colors.navy },
  sub: { ...typography.body, color: colors.textSecondary, marginTop: spacing.sm },
});