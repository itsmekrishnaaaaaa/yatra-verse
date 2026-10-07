import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { useTripPlan } from '../../store/tripPlan';
import { getSampleTrip } from '../../services/tripService';

const TABS = ['Upcoming', 'Past', 'Drafts'];

const MOCK_SAVED = [
  {
    id: 's-bali',
    title: 'Bali Adventure',
    dates: '12 – 19 Apr 2025 · 2 travellers',
    tag: 'Upcoming',
    imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=70',
  },
  {
    id: 's-tokyo',
    title: 'Tokyo Explorer',
    dates: '12 – 19 Oct 2025 · 2 travellers',
    tag: 'Upcoming',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=70',
  },
];

export default function SavedTrips() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const setCurrent = useTripPlan((s) => s.setCurrent);
  const [activeTab, setActiveTab] = useState('Upcoming');

  const openTrip = () => {
    setCurrent(getSampleTrip());
    router.push('/trip' as never);
  };

  return (
    <View style={styles.container}>
      {/* Header matching Screen 14 */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={styles.headerTitle}>Saved Trips</Text>
      </View>

      {/* Segmented Tabs matching Screen 14 */}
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

      {/* Cards matching Screen 14 */}
      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {activeTab === 'Upcoming' ? (
          MOCK_SAVED.map((trip) => (
            <Pressable key={trip.id} style={styles.tripCard} onPress={openTrip}>
              <Image source={{ uri: trip.imageUrl }} style={styles.thumb} contentFit="cover" />
              <View style={styles.cardInfo}>
                <Text style={styles.tripTitle}>{trip.title}</Text>
                <Text style={styles.tripDates}>{trip.dates}</Text>
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{trip.tag}</Text>
                </View>
              </View>
            </Pressable>
          ))
        ) : (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>No {activeTab.toLowerCase()} trips</Text>
          </View>
        )}
      </ScrollView>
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
    paddingTop: 80,
  },
  emptyTitle: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 14,
  },
});
