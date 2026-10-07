import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Linking, ScrollView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { useCurrentTrip } from '../../features/trip/useCurrentTrip';
import { NoTripState } from '../../features/trip/NoTripState';
import { ITEM_META } from '../../features/trip/categoryMeta';
import { TripMapCanvas } from '../../features/trip/TripMapCanvas';
import type { MapStop } from '../../features/trip/mapTypes';
import { displayTime, formatMoney } from '../../features/trip/tripLabels';
import type { Trip } from '../../types';

const CARD_SPACE = 120;

export default function MapViewScreen() {
  const { trip } = useCurrentTrip();
  if (!trip) return <NoTripState />;
  return <TripMap trip={trip} />;
}

function directions(lat: number, lng: number) {
  const url =
    Platform.OS === 'ios'
      ? `http://maps.apple.com/?daddr=${lat},${lng}`
      : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  void Linking.openURL(url);
}

function TripMap({ trip }: { trip: Trip }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ day?: string }>();
  const initialDay = Number(params.day);
  const [dayIndex, setDayIndex] = useState(initialDay >= 1 && initialDay <= trip.days.length ? initialDay : 1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const day = trip.days[dayIndex - 1] ?? trip.days[0];
  const stops = useMemo(() => day.items.filter((item): item is MapStop => !!item.place), [day]);
  const hotel = useMemo(
    () =>
      trip.accommodation
        ? { name: trip.accommodation.name, lat: trip.accommodation.lat, lng: trip.accommodation.lng }
        : null,
    [trip.accommodation],
  );
  const selected = stops.find((s) => s.id === selectedId) ?? stops[0];
  const bottomInset = insets.bottom + spacing.md + CARD_SPACE;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          onPress={() => router.replace(`/trip/itinerary?day=${day.index}` as never)}
          hitSlop={12}
          style={styles.iconBtn}
        >
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Day {day.index} – {day.area || trip.destinationName}
        </Text>
        <View style={styles.iconBtn} />
      </View>

      <View style={styles.tabBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayTabs}>
          {trip.days.map((d) => {
            const isActive = d.index === day.index;
            return (
              <Pressable
                key={d.id}
                style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                onPress={() => {
                  setDayIndex(d.index);
                  setSelectedId(null);
                }}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>Day {d.index}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.mapArea}>
        <TripMapCanvas
          stops={stops}
          hotel={hotel}
          selectedId={selected?.id ?? null}
          onSelect={setSelectedId}
          bottomInset={bottomInset}
        />

        {stops.length === 0 ? (
          <View style={styles.emptyWrap} pointerEvents="none">
            <Text style={styles.emptyText}>No mapped stops for this day.</Text>
          </View>
        ) : null}

        {selected ? (
          <View style={[styles.cardWrap, { bottom: insets.bottom + spacing.md }]}>
            <View style={styles.poiCard}>
              <View style={[styles.poiThumb, { backgroundColor: ITEM_META[selected.kind].bg }]}>
                <Ionicons name={ITEM_META[selected.kind].icon} size={24} color={ITEM_META[selected.kind].color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.poiName} numberOfLines={1}>
                  {stops.indexOf(selected) + 1}. {selected.title}
                </Text>
                <Text style={styles.poiTime}>
                  {displayTime(selected.startTime)} – {displayTime(selected.endTime)}
                </Text>
                <Text style={styles.poiMeta} numberOfLines={1}>
                  {selected.estimatedCost > 0 ? formatMoney(selected.estimatedCost, trip.budget.currency) : 'Free'}
                  {' · '}
                  {selected.place.name}
                </Text>
              </View>
              <Pressable style={styles.directBtn} onPress={() => directions(selected.place.lat, selected.place.lng)}>
                <Text style={styles.directBtnText}>Directions</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>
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
  },
  headerTitle: {
    ...typography.heading,
    fontSize: 17,
    fontWeight: '700',
    color: colors.navy,
    flex: 1,
    textAlign: 'center',
  },
  iconBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  tabBar: {
    backgroundColor: colors.surface,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  dayTabs: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  tabBtn: { paddingHorizontal: spacing.md, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: '#F1F5F9' },
  tabBtnActive: { backgroundColor: colors.navy },
  tabText: { ...typography.caption, fontWeight: '600', color: colors.textSecondary, fontSize: 13 },
  tabTextActive: { color: colors.textInverse },
  mapArea: { flex: 1, position: 'relative', backgroundColor: '#E2EAF4', overflow: 'hidden' },
  emptyWrap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  emptyText: { ...typography.body, color: colors.textSecondary },
  cardWrap: { position: 'absolute', left: spacing.lg, right: spacing.lg },
  poiCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  poiThumb: { width: 56, height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  poiName: { ...typography.body, fontWeight: '700', color: colors.navy, fontSize: 14 },
  poiTime: { ...typography.caption, color: '#0284C7', fontWeight: '600', fontSize: 11, marginTop: 2 },
  poiMeta: { ...typography.caption, color: colors.textSecondary, fontSize: 11, marginTop: 1 },
  directBtn: {
    backgroundColor: colors.navy,
    paddingVertical: 9,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  directBtnText: { ...typography.caption, color: colors.textInverse, fontWeight: '600', fontSize: 12 },
});
