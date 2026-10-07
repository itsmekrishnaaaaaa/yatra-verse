import { ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../theme';

type Props = { title: string; subtitle?: string; children: ReactNode };

export function PreferenceSection({ title, subtitle, children }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.xl },
  title: { ...typography.heading, color: colors.navy },
  subtitle: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  body: { marginTop: spacing.md },
});
