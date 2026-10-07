import type { ComponentProps } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { Button } from '../../components/ui/Button';
import { useRequireAccount } from './useRequireAccount';

type Props = {
  title: string;
  message: string;
  icon?: ComponentProps<typeof Ionicons>['name'];
  /** Smaller layout for use inside a screen section. */
  compact?: boolean;
};

/** Shown in place of account-only content (saved trips) for guests. */
export function SignInPrompt({ title, message, icon = 'bookmark-outline', compact }: Props) {
  const { openLogin } = useRequireAccount();

  return (
    <View style={[styles.card, compact && styles.compact]}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={compact ? 20 : 26} color={colors.navy} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      <View style={[styles.actions, compact && styles.actionsCompact]}>
        <Button title="Create Account" onPress={() => openLogin('signup')} style={styles.button} />
        <Button title="Sign In" variant="secondary" onPress={() => openLogin('login')} style={styles.button} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.lg,
    alignItems: 'center',
    ...shadows.card,
  },
  compact: { padding: spacing.md },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: { ...typography.heading, fontSize: 17, fontWeight: '700', textAlign: 'center' },
  message: {
    ...typography.body,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 20,
  },
  actions: { alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.md },
  actionsCompact: { flexDirection: 'row' },
  button: { flex: 1, paddingHorizontal: spacing.md },
});
