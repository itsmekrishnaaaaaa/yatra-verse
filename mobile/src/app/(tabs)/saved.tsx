import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { Button } from '../../components/ui/Button';
import { useTripPlan } from '../../store/tripPlan';
import { useTripDraft } from '../../store/tripDraft';
import { useAuth } from '../../store/auth';
import { SignInPrompt } from '../../features/auth/SignInPrompt';
import { isPastTrip } from '../../features/trip/tripLabels';
import type { UpcomingTrip } from '../../types';

const TABS = ['Upcoming', 'Past'] as const;
type Tab = (typeof TABS)[number];

export default function SavedTrips() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const status = useAuth((s) => s.status);
  const saved = useTripPlan((s) => s.saved);
  const savedStatus = useTripPlan((s) => s.savedStatus);
  const savedError = useTripPlan((s) => s.savedError);
  const loadSaved = useTripPlan((s) => s.loadSaved);
  const openSavedTrip = useTripPlan((s) => s.openSavedTrip);
  const [activeTab, setActiveTab] = useState<Tab>('Upcoming');
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'signedIn') void loadSaved();
  }, [status, loadSaved]);

  const visible = saved.filter((trip) => (activeTab === 'Past') === isPastTrip(trip));

  const openTrip = async (trip: UpcomingTrip) => {
    if (openingId) return;
    setOpeningId(trip.id);
    setOpenError(null);
    try {
      await openSavedTrip(trip.id);
      router.push('/trip' as never);
    } catch (err) {
      setOpenError(err instanceof Error ? err.message : 'Could not open this trip.');
    } finally {
      setOpeningId(null);
    }
  };

  const planTrip = () => {
    useTripDraft.getState().reset();
    router.push('/search');
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={styles.headerTitle}>Saved Trips</Text>
      </View>

      {status !== 'signedIn' ? (
        <View style={styles.promptWrap}>
          <SignInPrompt
            title="Keep your trips in one place"
            message="Create a free account to save the trips you plan and come back to them anytime."
          />
        </View>
      ) : (
        <>
          <View style={styles.tabRow}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <Pressable
                  key={tab}
                  style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                  onPress={() => setActiveTab(tab)}
                >
                  <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab}</Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={savedStatus === 'loading' && saved.length > 0} onRefresh={loadSaved} />
            }
          >
            {openError ? <Text style={styles.errorText}>{openError}</Text> : null}

            {savedStatus === 'loading' && saved.length === 0 ? (
              <ActivityIndicator color={colors.navy} style={styles.loader} />
            ) : savedStatus === 'error' && saved.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Ionicons name="cloud-offline-outline" size={32} color={colors.textSecondary} />
                <Text style={styles.emptyTitle}>Couldn&apos;t load your trips</Text>
                <Text style={styles.emptyBody}>{savedError}</Text>
                <Button title="Try Again" onPress={loadSaved} style={styles.emptyButton} />
              </View>
            ) : visible.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Ionicons name="bookmark-outline" size={32} color={colors.textSecondary} />
                <Text style={styles.emptyTitle}>No {activeTab.toLowerCase()} trips yet</Text>
                {activeTab === 'Upcoming' ? (
                  <>
                    <Text style={styles.emptyBody}>Plan a trip and tap Save to keep it here.</Text>
                    <Button title="Plan a Trip" onPress={planTrip} style={styles.emptyButton} />
                  </>
                ) : null}
              </View>
            ) : (
              visible.map((trip) => (
                <Pressable key={trip.id} style={styles.tripCard} onPress={() => openTrip(trip)}>
                  <View style={[styles.thumb, { backgroundColor: trip.color || colors.navy }]}>
                    <Ionicons name="airplane" size={24} color="rgba(255,255,255,0.9)" />
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.tripTitle}>{trip.title ?? `${trip.destination} Trip`}</Text>
                    <Text style={styles.tripDates}>
                      {trip.dates}
                      {trip.travellersLabel ? ` · ${trip.travellersLabel}` : ''}
                    </Text>
                    <View style={styles.statusPill}>
                      <Text style={styles.statusText}>
                        {activeTab === 'Past'
                          ? 'Past'
                          : trip.daysToGo === 0
                            ? 'Happening now'
                            : `${trip.daysToGo} ${trip.daysToGo === 1 ? 'day' : 'days'} to go`}
                      </Text>
                    </View>
                  </View>
                  {openingId === trip.id ? (
                    <ActivityIndicator size="small" color={colors.navy} />
                  ) : (
                    <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
                  )}
                </Pressable>
              ))
            )}
          </ScrollView>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  headerTitle: {
    ...typography.title,
    fontSize: 24,
    color: colors.navy,
    fontWeight: '700',
  },
  promptWrap: { padding: spacing.lg },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: radius.pill,
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
  },
  tabBtnActive: {
    backgroundColor: colors.navy,
  },
  tabText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
    fontSize: 13,
  },
  tabTextActive: {
    color: colors.textInverse,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  loader: { marginTop: 60 },
  errorText: { ...typography.caption, color: colors.danger, textAlign: 'center' },
  tripCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: radius.xl,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  thumb: {
    width: 76,
    height: 76,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    flex: 1,
    gap: 3,
  },
  tripTitle: {
    ...typography.heading,
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
  },
  tripDates: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  statusPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    marginTop: 4,
  },
  statusText: {
    ...typography.caption,
    fontSize: 11,
    color: '#0284C7',
    fontWeight: '600',
  },
  emptyWrap: {
    alignItems: 'center',
    paddingTop: 60,
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.heading,
    fontSize: 16,
    color: colors.navy,
  },
  emptyBody: {
    ...typography.caption,
    fontSize: 14,
    textAlign: 'center',
  },
  emptyButton: { marginTop: spacing.sm },
});
