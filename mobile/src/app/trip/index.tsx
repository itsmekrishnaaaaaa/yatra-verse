import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { useCurrentTrip } from '../../features/trip/useCurrentTrip';
import { NoTripState } from '../../features/trip/NoTripState';
import { useTripPlan } from '../../store/tripPlan';
import { useRequireAccount } from '../../features/auth/useRequireAccount';
import { CATEGORY_META } from '../../features/trip/categoryMeta';
import { formatMoney, shortDate, travellersLabel, tripDateRange } from '../../features/trip/tripLabels';
import type { Trip } from '../../types';

export default function TripOverview() {
  const { trip } = useCurrentTrip();
  if (!trip) return <NoTripState />;
  return <Overview trip={trip} />;
}

function Overview({ trip }: { trip: Trip }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signedIn, openLogin } = useRequireAccount();
  const isSaved = useTripPlan((s) => trip.status === 'saved' || s.saved.some((item) => item.id === trip.id));
  const saveTrip = useTripPlan((s) => s.saveTrip);
  const unsaveTrip = useTripPlan((s) => s.unsaveTrip);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  // Set when a guest taps Save; the save completes once they have signed in.
  const saveAfterSignIn = useRef(false);

  const runSave = async (action: () => Promise<void>) => {
    setBusy(true);
    setSaveError(null);
    try {
      await action();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not update your saved trips.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (saveAfterSignIn.current && signedIn) {
      saveAfterSignIn.current = false;
      void runSave(() => saveTrip(trip));
    }
    // runSave is recreated each render; the trigger is the sign-in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn]);

  const toggleSave = () => {
    if (busy) return;
    if (!signedIn) {
      saveAfterSignIn.current = true;
      openLogin('signup');
      return;
    }
    void runSave(() => (isSaved ? unsaveTrip(trip.id) : saveTrip(trip)));
  };

  const { budget } = trip;
  const usedPct = budget.total > 0 ? Math.round((budget.estimated / budget.total) * 100) : 0;
  const over = budget.remaining < 0;
  const hotel = trip.accommodation;
  const nights = trip.days.length - 1;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          onPress={() => router.replace('/home')}
          hitSlop={12}
          style={styles.iconBtn}
          accessibilityLabel="Home"
        >
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {trip.destinationName}, {trip.destinationCountry}
          </Text>
          <Text style={styles.headerSub}>
            {tripDateRange(trip)} · {travellersLabel(trip)}
          </Text>
        </View>
        <Pressable
          onPress={toggleSave}
          hitSlop={8}
          style={styles.iconBtn}
          accessibilityRole="button"
          accessibilityLabel={isSaved ? 'Remove from saved trips' : 'Save trip'}
        >
          {busy ? (
            <ActivityIndicator size="small" color={colors.navy} />
          ) : (
            <Ionicons name={isSaved ? 'bookmark' : 'bookmark-outline'} size={22} color={colors.navy} />
          )}
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        {saveError ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
            <Text style={styles.errorText}>{saveError}</Text>
          </View>
        ) : isSaved ? (
          <View style={[styles.saveBanner, styles.savedBanner]}>
            <Ionicons name="checkmark-circle" size={18} color={colors.teal} />
            <Text style={styles.saveBannerText}>Saved to your trips</Text>
          </View>
        ) : (
          <Pressable style={styles.saveBanner} onPress={toggleSave} accessibilityRole="button">
            <Ionicons name="bookmark-outline" size={18} color={colors.teal} />
            <Text style={styles.saveBannerText}>
              {signedIn ? 'Save this trip to find it later' : 'Create a free account to save this trip'}
            </Text>
            <Text style={styles.saveBannerAction}>{busy ? 'Saving…' : 'Save'}</Text>
          </Pressable>
        )}

        <View style={[styles.hero, { backgroundColor: trip.coverColor || colors.navy }]}>
          <View style={styles.heroBadge}>
            <Ionicons name="sparkles" size={12} color={colors.textInverse} />
            <Text style={styles.heroBadgeText}>Planned with AI</Text>
          </View>
          <Text style={styles.heroTitle}>{trip.destinationName}</Text>
          <Text style={styles.heroSub}>
            {trip.days.length} days from {trip.originName}
          </Text>
        </View>

        <View style={styles.budgetCard}>
          <View style={styles.budgetLeft}>
            <Text style={styles.budgetLabel}>Total Budget</Text>
            <Text style={styles.budgetAmount}>{formatMoney(budget.total, budget.currency)}</Text>
            <Text style={styles.budgetEst}>Estimated: {formatMoney(budget.estimated, budget.currency)}</Text>
            <Text style={[styles.budgetRem, over && { color: colors.danger }]}>
              {over
                ? `Over by ${formatMoney(budget.overBy, budget.currency)}`
                : `Remaining: ${formatMoney(budget.remaining, budget.currency)}`}
            </Text>
          </View>
          <View style={[styles.gaugeOuter, over && { borderColor: colors.danger }]}>
            <Text style={styles.gaugeVal}>{usedPct}%</Text>
            <Text style={styles.gaugeSub}>Used</Text>
          </View>
        </View>

        <View style={styles.grid}>
          {budget.lines.map((line) => {
            const meta = CATEGORY_META[line.category];
            return (
              <Pressable key={line.category} style={styles.tileCard} onPress={() => router.replace('/trip/budget')}>
                <View style={[styles.tileIconCircle, { backgroundColor: meta.bg }]}>
                  <Ionicons name={meta.icon} size={20} color={meta.color} />
                </View>
                <Text style={styles.tileLabel}>{meta.short}</Text>
                <Text style={styles.tileAmount}>{formatMoney(line.amount, budget.currency)}</Text>
              </Pressable>
            );
          })}
        </View>

        {hotel ? (
          <>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>Where you&apos;ll stay</Text>
              <Pressable onPress={() => router.replace('/trip/hotels')}>
                <Text style={styles.seeAll}>See options</Text>
              </Pressable>
            </View>
            <Pressable style={styles.dayCard} onPress={() => router.replace('/trip/hotels')}>
              <View style={[styles.dayBadge, { backgroundColor: '#F0FDFA' }]}>
                <Ionicons name="bed" size={22} color="#0D9488" />
              </View>
              <View style={styles.dayInfo}>
                <Text style={styles.dayTitle} numberOfLines={1}>
                  {hotel.name}
                </Text>
                <Text style={styles.dayTags}>
                  {hotel.area ? `${hotel.area} · ` : ''}
                  {formatMoney(hotel.nightlyRate, budget.currency)}/night · {nights} {nights === 1 ? 'night' : 'nights'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </Pressable>
          </>
        ) : null}

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Your {trip.days.length}-Day Itinerary</Text>
          <Pressable onPress={() => router.replace('/trip/itinerary')}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        {trip.days.map((day) => (
          <Pressable
            key={day.id}
            style={[styles.dayCard, styles.dayCardSpacing]}
            onPress={() => router.replace(`/trip/itinerary?day=${day.index}` as never)}
          >
            <View style={styles.dayBadge}>
              <Text style={styles.dayBadgeLabel}>Day</Text>
              <Text style={styles.dayBadgeNum}>{day.index}</Text>
            </View>
            <View style={styles.dayInfo}>
              <Text style={styles.dayTitle} numberOfLines={1}>
                {day.summary || day.area}
              </Text>
              <Text style={styles.dayTags} numberOfLines={1}>
                {shortDate(day.date)} · {day.items.length} stops{day.area ? ` · ${day.area}` : ''}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  headerTitleWrap: { flex: 1, alignItems: 'center' },
  headerTitle: { ...typography.heading, fontSize: 17, fontWeight: '700', color: colors.navy },
  headerSub: { ...typography.caption, color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  iconBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  saveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.lg,
    backgroundColor: '#E6F6F3',
  },
  savedBanner: { backgroundColor: '#F0FDF4' },
  saveBannerText: { ...typography.body, flex: 1, fontSize: 13, color: colors.navy },
  saveBannerAction: { ...typography.body, fontSize: 13, fontWeight: '700', color: colors.teal },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: '#FEF2F2',
  },
  errorText: { ...typography.body, flex: 1, fontSize: 13, color: '#B91C1C' },
  hero: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    height: 150,
    borderRadius: radius.xl,
    padding: spacing.lg,
    justifyContent: 'flex-end',
    ...shadows.card,
  },
  heroBadge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  heroBadgeText: { color: colors.textInverse, fontSize: 11, fontWeight: '600' },
  heroTitle: { ...typography.title, color: colors.textInverse, fontSize: 30 },
  heroSub: { ...typography.body, color: 'rgba(255,255,255,0.85)', fontSize: 14, marginTop: 2 },
  budgetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  budgetLeft: { flex: 1 },
  budgetLabel: { ...typography.caption, color: colors.textSecondary, fontSize: 12 },
  budgetAmount: { ...typography.title, fontSize: 24, fontWeight: '700', color: colors.navy, marginVertical: 2 },
  budgetEst: { ...typography.caption, color: colors.textSecondary, fontSize: 12 },
  budgetRem: { ...typography.caption, color: colors.teal, fontWeight: '600', fontSize: 12, marginTop: 2 },
  gaugeOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 7,
    borderColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  gaugeVal: { ...typography.heading, fontSize: 16, fontWeight: '700', color: colors.navy },
  gaugeSub: { ...typography.caption, fontSize: 10, color: colors.textSecondary, fontWeight: '600' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  tileCard: {
    flexBasis: '31%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  tileIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  tileLabel: { ...typography.caption, fontSize: 11, color: colors.textSecondary, textAlign: 'center' },
  tileAmount: { ...typography.body, fontSize: 14, fontWeight: '700', color: colors.navy, marginTop: 2 },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionTitle: { ...typography.heading, fontSize: 16, color: colors.navy, fontWeight: '700' },
  seeAll: { ...typography.caption, color: '#0284C7', fontWeight: '600' },
  dayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    gap: spacing.md,
    ...shadows.card,
  },
  dayCardSpacing: { marginBottom: spacing.sm },
  dayBadge: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBadgeLabel: { ...typography.caption, fontSize: 10, fontWeight: '600' },
  dayBadgeNum: { ...typography.heading, fontSize: 18, fontWeight: '700' },
  dayInfo: { flex: 1 },
  dayTitle: { ...typography.body, fontWeight: '600', fontSize: 14, color: colors.navy },
  dayTags: { ...typography.caption, color: colors.textSecondary, fontSize: 12, marginTop: 4 },
});
