import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '../theme';
import { Button } from '../components/ui/Button';
import { COVER } from '../mock/covers';

export default function JourneyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* Background Hero Image matching Screen 18 */}
      <Image
        source={{ uri: COVER.tokyoHero }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />
      <View style={styles.overlay} />

      {/* Content at Bottom matching Screen 18 */}
      <View style={[styles.bottomContent, { paddingBottom: insets.bottom + spacing.xl }]}>
        <Text style={styles.title}>
          More than a trip,{'\n'}it's a journey.
        </Text>
        <Text style={styles.subtitle}>
          Yatra Verse helps you explore the world, your way.
        </Text>

        <View style={styles.actions}>
          <Button
            title="Start Planning"
            onPress={() => router.push('/create-trip')}
          />

          <Pressable onPress={() => router.replace('/home')} style={styles.laterBtn}>
            <Text style={styles.laterText}>Maybe Later</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1E36',
    justifyContent: 'flex-end',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 30, 54, 0.48)',
  },
  bottomContent: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  title: {
    ...typography.title,
    fontSize: 30,
    lineHeight: 38,
    color: colors.textInverse,
    fontWeight: '700',
  },
  subtitle: {
    ...typography.body,
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: spacing.md,
  },
  actions: {
    gap: spacing.md,
  },
  laterBtn: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  laterText: {
    ...typography.body,
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.75)',
    fontWeight: '500',
  },
});
