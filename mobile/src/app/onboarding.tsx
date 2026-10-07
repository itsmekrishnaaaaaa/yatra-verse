import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '../theme';
import { Button } from '../components/ui/Button';
import { MOCK_IMAGES } from '../mock/data';
import { useAuth } from '../store/auth';

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const finish = () => {
    void useAuth.getState().completeOnboarding();
    router.replace('/home');
  };

  return (
    <View style={styles.container}>
      {/* Top 60% Hero Image */}
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: MOCK_IMAGES.onboarding }}
          style={styles.hero}
          contentFit="cover"
        />
      </View>

      {/* Bottom Content Sheet */}
      <View style={[styles.content, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Text style={styles.title}>
          Plan Smarter.{'\n'}Travel Further.
        </Text>
        <Text style={styles.body}>
          Let AI create the perfect trip based on your budget, preferences and travel style.
        </Text>

        {/* 4 Pagination Dots */}
        <View style={styles.dotsRow}>
          <View style={styles.activeDot} />
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        {/* Actions */}
        <Button title="Get Started" onPress={finish} />

        <Pressable onPress={finish} style={styles.skipBtn}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  imageWrap: {
    flex: 1.25,
    width: '100%',
    overflow: 'hidden',
  },
  hero: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
  },
  title: {
    ...typography.title,
    fontSize: 28,
    lineHeight: 34,
    color: colors.navy,
    fontWeight: '700',
  },
  body: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: spacing.xs,
  },
  activeDot: {
    width: 20,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.navy,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  skipText: {
    ...typography.body,
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});
