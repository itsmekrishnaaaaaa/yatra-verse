import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { colors, radius, spacing, typography } from '../theme';
import { useTripPlan } from '../store/tripPlan';
import { useTripDraft } from '../store/tripDraft';
import { planTrip } from '../services/tripService';
import { Button } from '../components/ui/Button';
import { COVER } from '../mock/covers';

const STEPS = [
  'Finding your destination...',
  'Understanding your preferences...',
  'Picking real places with AI...',
  'Checking accommodation...',
  'Locating everything on the map...',
  'Optimising your budget...',
];

// Roughly how long the AI planner takes; the last step waits for the real result.
const STEP_MS = 5000;

export default function Planning() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const setCurrent = useTripPlan((s) => s.setCurrent);
  const destination = useTripDraft((s) => s.destination);
  const [completedStep, setCompletedStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const ticker = setInterval(() => {
      setCompletedStep((step) => Math.min(step + 1, STEPS.length - 1));
    }, STEP_MS);

    planTrip()
      .then((trip) => {
        if (cancelled) return;
        setCompletedStep(STEPS.length);
        setCurrent(trip);
        setTimeout(() => !cancelled && router.replace('/trip' as never), 400);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Something went wrong while planning.');
      })
      .finally(() => clearInterval(ticker));

    return () => {
      cancelled = true;
      clearInterval(ticker);
    };
  }, [attempt, router, setCurrent]);

  const retry = () => {
    setError(null);
    setCompletedStep(0);
    setAttempt((n) => n + 1);
  };

  const progress = Math.min(1, completedStep / STEPS.length);

  if (error) {
    return (
      <View style={styles.container}>
        <Image source={{ uri: COVER.splash }} style={StyleSheet.absoluteFill} contentFit="cover" />
        <View style={styles.overlay} />
        <View
          style={[
            styles.errorContent,
            { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.xl },
          ]}
        >
          <Ionicons name="cloud-offline-outline" size={44} color={colors.textInverse} />
          <Text style={styles.title}>We couldn&apos;t plan your trip</Text>
          <Text style={styles.errorText}>{error}</Text>
          <View style={styles.errorActions}>
            <Button title="Try Again" variant="teal" onPress={retry} />
            <Button
              title="Go Back"
              variant="ghost"
              textStyle={{ color: colors.textInverse }}
              onPress={() => router.back()}
            />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image source={{ uri: COVER.splash }} style={StyleSheet.absoluteFill} contentFit="cover" />
      <View style={styles.overlay} />

      <View
        style={[styles.content, { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.xl }]}
      >
        {/* Glowing AI badge */}
        <View style={styles.badgeGlow}>
          <View style={styles.badgeInner}>
            <Ionicons name="sparkles" size={16} color={colors.blue} style={{ marginRight: 4 }} />
            <Text style={styles.badgeText}>Ai</Text>
          </View>
        </View>

        <Text style={styles.title}>
          Yatra Verse is planning{'\n'}your trip to {destination?.name ?? 'your destination'}...
        </Text>

        {/* Steps checklist */}
        <View style={styles.stepsList}>
          {STEPS.map((step, idx) => {
            const isDone = completedStep > idx;
            const isCurrent = completedStep === idx;
            return (
              <View
                key={step}
                style={[styles.stepRow, isDone && styles.stepRowDone, isCurrent && styles.stepRowCurrent]}
              >
                <View style={[styles.checkCircle, isDone && styles.checkCircleDone]}>
                  <Ionicons
                    name={isDone ? 'checkmark' : isCurrent ? 'radio-button-on' : 'ellipse-outline'}
                    size={16}
                    color={isDone ? colors.textInverse : isCurrent ? colors.teal : 'rgba(255,255,255,0.3)'}
                  />
                </View>
                <Text style={[styles.stepText, isDone && styles.stepTextDone, isCurrent && styles.stepTextCurrent]}>
                  {step}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Progress Bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.progressPercent}>{Math.round(progress * 100)}%</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050D1A',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(5, 13, 26, 0.88)',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeGlow: {
    width: 88,
    height: 88,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(30, 107, 255, 0.15)',
    borderWidth: 2,
    borderColor: 'rgba(30, 107, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  badgeInner: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(11, 31, 58, 0.95)',
    borderWidth: 1.5,
    borderColor: colors.blue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    ...typography.heading,
    color: colors.textInverse,
    fontSize: 22,
    fontWeight: '700',
  },
  title: {
    ...typography.title,
    color: colors.textInverse,
    textAlign: 'center',
    fontSize: 24,
    lineHeight: 32,
    marginTop: spacing.lg,
  },
  stepsList: {
    width: '100%',
    gap: spacing.md,
    marginVertical: spacing.xl,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    opacity: 0.4,
  },
  stepRowCurrent: {
    opacity: 0.9,
  },
  stepRowDone: {
    opacity: 1,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  checkCircleDone: {
    backgroundColor: colors.teal,
  },
  stepText: {
    ...typography.body,
    color: 'rgba(255,255,255,0.6)',
    fontSize: 15,
  },
  stepTextCurrent: {
    color: colors.textInverse,
    fontWeight: '600',
  },
  stepTextDone: {
    color: colors.textInverse,
  },
  progressSection: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.xs,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.blue,
  },
  errorContent: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  errorText: {
    ...typography.body,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 22,
  },
  errorActions: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  progressPercent: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
});
