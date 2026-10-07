import { forwardRef, useState, type ComponentProps } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, type TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme';

type Props = TextInputProps & {
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  hint?: string;
  /** Adds a show/hide toggle and masks the value. */
  password?: boolean;
};

export const AuthField = forwardRef<TextInput, Props>(function AuthField(
  { label, icon, hint, password, style, onFocus, onBlur, ...input },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, focused && styles.boxFocused]}>
        <Ionicons name={icon} size={20} color={focused ? colors.navy : colors.textSecondary} />
        <TextInput
          ref={ref}
          style={[styles.input, style]}
          placeholderTextColor="#94A3B8"
          secureTextEntry={password && !revealed}
          autoCapitalize="none"
          autoCorrect={false}
          {...input}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
        />
        {password ? (
          <Pressable
            onPress={() => setRevealed((v) => !v)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
          >
            <Ionicons name={revealed ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { ...typography.caption, fontSize: 13, fontWeight: '600', color: colors.navy },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 52,
  },
  boxFocused: { borderColor: colors.navy },
  input: {
    flex: 1,
    ...typography.body,
    fontSize: 15,
    color: colors.navy,
    height: '100%',
    padding: 0,
  },
  hint: { ...typography.caption, fontSize: 12 },
});
