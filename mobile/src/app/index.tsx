import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { colors, spacing, typography } from '../theme';
import { MOCK_IMAGES } from '../mock/data';
import { LogoMark } from '../components/LogoMark';
import { useAuth } from '../store/auth';

export default function Splash() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    const minDisplay = new Promise((resolve) => setTimeout(resolve, 1800));

    Promise.all([useAuth.getState().hydrate(), minDisplay]).then(() => {
      if (cancelled) return;
      // Accounts are optional: guests browse and plan, and sign in only to save trips.
      router.replace(useAuth.getState().hasOnboarded ? '/home' : '/onboarding');
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: MOCK_IMAGES.splash }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />
      <View style={styles.overlay} />

      <View style={styles.brandContent}>
        <LogoMark size={96} />
        <Text style={styles.logo}>Yatra Verse</Text>
        <Text style={styles.tagline}>Your journey. Your budget. Your way.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A1728',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10, 23, 40, 0.42)',
  },
  brandContent: {
    alignItems: 'center',
    marginBottom: 100, // Positions in upper-middle matching showcase
  },
  logo: {
    ...typography.title,
    color: colors.textInverse,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: spacing.md,
  },
  tagline: {
    ...typography.body,
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 15,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
