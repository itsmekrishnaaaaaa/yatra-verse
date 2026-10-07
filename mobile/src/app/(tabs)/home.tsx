import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, FlatList, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { DestinationCard } from '../../components/DestinationCard';
import { getPopularDestinations } from '../../services/homeService';
import { Destination } from '../../types';
import { SignInPrompt } from '../../features/auth/SignInPrompt';
import { isPastTrip } from '../../features/trip/tripLabels';
import { useRouter } from 'expo-router';
import { useTripPlan } from '../../store/tripPlan';
import { useTripDraft } from '../../store/tripDraft';
import { resolveCity } from '../../services/locationService';
import { firstName, initials, useAuth } from '../../store/auth';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

const ACTIONS = [
  {
    id: 'plan',
    label: 'Plan Trip',
    icon: 'map-outline' as const,
    color: '#2563EB',
    bg: '#EFF6FF',
    href: '/create-trip',
  },
  {
    id: 'saved',
    label: 'Saved Trips',
    icon: 'bookmark-outline' as const,
    color: '#7C3AED',
    bg: '#F5F3FF',
    href: '/saved',
  },
  {
    id: 'hotels',
    label: 'Hotels',
    icon: 'bed-outline' as const,
    color: '#059669',
    bg: '#ECFDF5',
    href: '/trip/hotels',
  },
];

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const hasCurrentTrip = useTripPlan((s) => s.current !== null);
  const openSavedTrip = useTripPlan((s) => s.openSavedTrip);
  const saved = useTripPlan((s) => s.saved);
  const savedStatus = useTripPlan((s) => s.savedStatus);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const user = useAuth((s) => s.user);
  const signedIn = useAuth((s) => s.status === 'signedIn');
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [startingId, setStartingId] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);

  const upcoming = saved.filter((trip) => !isPastTrip(trip)).slice(0, 3);

  useEffect(() => {
    getPopularDestinations().then(setDestinations);
  }, []);

  const planDestination = async (item: Destination) => {
    if (startingId) return;
    setStartingId(item.id);
    setStartError(null);
    try {
      const destination = await resolveCity({ placeId: item.id, name: item.name, region: item.country });
      const draft = useTripDraft.getState();
      draft.reset();
      draft.update({ destination });
      router.push('/create-trip');
    } catch {
      setStartError(`Couldn't open ${item.name}. Please try again.`);
    } finally {
      setStartingId(null);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingTop: insets.top + spacing.sm,
        paddingBottom: spacing.xxl,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting()},</Text>
          <Text style={styles.explorer}>{firstName(user) || 'Explorer'}! ☀️</Text>
        </View>
        <Pressable style={styles.avatarWrap} onPress={() => router.push('/profile')} accessibilityLabel="Profile">
          {user?.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
          ) : (
            <Text style={styles.avatarInitials}>{initials(user)}</Text>
          )}
        </Pressable>
      </View>

      {/* Search Input Bar */}
      <Pressable
        style={styles.search}
        onPress={() => router.push('/search')}
        accessibilityRole="search"
        accessibilityLabel="Search locations"
      >
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <Text style={styles.searchText}>Where do you want to go?</Text>
      </Pressable>

      <View style={styles.actions}>
        {ACTIONS.map((action) => (
          <Pressable
            key={action.id}
            style={styles.action}
            onPress={() => {
              if (action.id === 'plan') useTripDraft.getState().reset();
              if (action.id === 'hotels' && !hasCurrentTrip) {
                useTripDraft.getState().reset();
                router.push('/search');
                return;
              }
              router.push(action.href as never);
            }}
          >
            <View style={[styles.actionIcon, { backgroundColor: action.bg }]}>
              <Ionicons name={action.icon} size={22} color={action.color} />
            </View>
            <Text style={styles.actionLabel}>{action.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Popular Destinations */}
      <View style={styles.sectionRow}>
        <Text style={styles.section}>Popular Destinations</Text>
        {startingId ? <ActivityIndicator size="small" color={colors.navy} /> : null}
      </View>
      {startError ? <Text style={styles.startError}>{startError}</Text> : null}

      <FlatList
        data={destinations}
        keyExtractor={(d) => d.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.destList}
        renderItem={({ item }) => (
          <DestinationCard item={item} width={140} height={190} onPress={() => planDestination(item)} />
        )}
      />

      {/* Your Upcoming Trips */}
      <View style={styles.sectionRow}>
        <Text style={styles.section}>Your Upcoming Trips</Text>
        <Pressable onPress={() => router.push('/saved')}>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>

      {!signedIn ? (
        <View style={styles.promptWrap}>
          <SignInPrompt
            compact
            title="Save trips for later"
            message="Sign in to keep the trips you plan and see them here."
          />
        </View>
      ) : savedStatus === 'loading' && saved.length === 0 ? (
        <ActivityIndicator color={colors.navy} />
      ) : upcoming.length === 0 ? (
        <Text style={styles.noTrips}>No upcoming trips yet. Search a destination to plan one.</Text>
      ) : (
        upcoming.map((t) => (
          <Pressable
            key={t.id}
            style={styles.tripCard}
            onPress={async () => {
              if (openingId) return;
              setOpeningId(t.id);
              try {
                await openSavedTrip(t.id);
                router.push('/trip' as never);
              } catch {
                router.push('/saved');
              } finally {
                setOpeningId(null);
              }
            }}
          >
            <View style={[styles.tripImage, styles.tripImageFallback, { backgroundColor: t.color || colors.navy }]}>
              <Ionicons name="airplane" size={20} color="rgba(255,255,255,0.9)" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.tripTitle}>{t.title ?? `${t.destination} Trip`}</Text>
              <Text style={styles.tripMeta}>
                {t.dates}
                {t.travellersLabel ? ` · ${t.travellersLabel}` : ''}
              </Text>
            </View>
            {openingId === t.id ? (
              <ActivityIndicator size="small" color={colors.navy} />
            ) : (
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            )}
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xs,
  },
  greeting: { ...typography.body, color: colors.textSecondary, fontSize: 14 },
  explorer: { ...typography.title, color: colors.navy, fontSize: 24, fontWeight: '700' },
  avatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  avatarInitials: { color: colors.textInverse, fontWeight: '700', fontSize: 16 },
  avatar: {
    width: '100%',
    height: '100%',
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  searchText: { ...typography.body, color: colors.textSecondary, fontSize: 14 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs,
  },
  action: { alignItems: 'center', width: 76, gap: 6 },
  actionIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  actionLabel: {
    ...typography.caption,
    color: colors.navy,
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 12,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  section: { ...typography.heading, color: colors.navy, fontSize: 17, fontWeight: '700' },
  seeAll: { ...typography.caption, color: '#0284C7', fontWeight: '600', fontSize: 13 },
  destList: { paddingHorizontal: spacing.lg, gap: spacing.md },
  tripCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  tripImage: { width: 60, height: 60, borderRadius: radius.md },
  tripImageFallback: { alignItems: 'center', justifyContent: 'center' },
  promptWrap: { marginHorizontal: spacing.lg },
  noTrips: { ...typography.caption, fontSize: 13, marginHorizontal: spacing.lg },
  startError: { ...typography.caption, color: colors.danger, marginHorizontal: spacing.lg, marginBottom: spacing.sm },
  tripTitle: { ...typography.heading, color: colors.navy, fontSize: 15, fontWeight: '600' },
  tripMeta: { ...typography.caption, color: colors.textSecondary, marginTop: 2, fontSize: 12 },
});
