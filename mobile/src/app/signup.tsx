import { useRef, useState } from 'react';
import { Text, StyleSheet, TextInput } from 'react-native';
import { colors, typography } from '../theme';
import { useAuthExit } from '../features/auth/useAuthExit';
import { Button } from '../components/ui/Button';
import { AuthField } from '../features/auth/AuthField';
import { AuthScreen } from '../features/auth/AuthScreen';
import { useAuth } from '../store/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUpScreen() {
  const { leave, switchTo } = useAuthExit();
  const signUp = useAuth((s) => s.signUp);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (submitting) return;
    if (!name.trim()) return setError('Please enter your name.');
    if (!EMAIL_RE.test(email.trim())) return setError('Please enter a valid email address.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');

    setError(null);
    setSubmitting(true);
    try {
      await signUp(name.trim(), email.trim(), password);
      leave();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create your account. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <AuthScreen
      title="Create your account"
      subtitle="Save trips, track budgets and pick up where you left off."
      error={error}
      onClose={leave}
      footer={
        <Text style={styles.footerText}>
          Already have an account?{' '}
          <Text style={styles.link} onPress={() => switchTo('login')} accessibilityRole="link">
            Sign in
          </Text>
        </Text>
      }
    >
      <AuthField
        label="Name"
        icon="person-outline"
        placeholder="Your name"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        value={name}
        onChangeText={setName}
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <AuthField
        ref={emailRef}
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
        placeholder="Create a password"
        hint="At least 8 characters."
        password
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={submit}
      />
      <Button title={submitting ? 'Creating account…' : 'Create Account'} onPress={submit} disabled={submitting} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  footerText: { ...typography.caption, fontSize: 14 },
  link: { color: colors.teal, fontWeight: '700' },
});
