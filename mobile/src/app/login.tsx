import { useRef, useState } from 'react';
import { Text, StyleSheet, TextInput } from 'react-native';
import { colors, typography } from '../theme';
import { useAuthExit } from '../features/auth/useAuthExit';
import { Button } from '../components/ui/Button';
import { AuthField } from '../features/auth/AuthField';
import { AuthScreen } from '../features/auth/AuthScreen';
import { useAuth } from '../store/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const { leave, switchTo } = useAuthExit();
  const signIn = useAuth((s) => s.signIn);
  const passwordRef = useRef<TextInput>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (submitting) return;
    if (!EMAIL_RE.test(email.trim())) return setError('Please enter a valid email address.');
    if (!password) return setError('Please enter your password.');

    setError(null);
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      leave();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <AuthScreen
      title="Welcome back"
      subtitle="Sign in to see and save your trips."
      error={error}
      onClose={leave}
      footer={
        <Text style={styles.footerText}>
          New to Yatra Verse?{' '}
          <Text style={styles.link} onPress={() => switchTo('signup')} accessibilityRole="link">
            Create an account
          </Text>
        </Text>
      }
    >
      <AuthField
        label="Email"
        icon="mail-outline"
        placeholder="you@example.com"
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        value={email}
        onChangeText={setEmail}
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <AuthField
        ref={passwordRef}
        label="Password"
        icon="lock-closed-outline"
        placeholder="Your password"
        password
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={submit}
      />
      <Button title={submitting ? 'Signing in…' : 'Sign In'} onPress={submit} disabled={submitting} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  footerText: { ...typography.caption, fontSize: 14 },
  link: { color: colors.teal, fontWeight: '700' },
});
