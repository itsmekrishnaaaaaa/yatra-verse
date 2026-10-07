import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { useCurrentTrip } from '../../features/trip/useCurrentTrip';
import { NoTripState } from '../../features/trip/NoTripState';
import { ITEM_META } from '../../features/trip/categoryMeta';
import { displayTime, formatMoney, shortDate } from '../../features/trip/tripLabels';
import type { ItineraryItem, Trip } from '../../types';

export default function DayItinerary() {
  const { trip } = useCurrentTrip();
  if (!trip) return <NoTripState />;
  return <Itinerary trip={trip} />;
}

function openInMaps(item: ItineraryItem) {
  if (!item.place) return;
  const query = encodeURIComponent(`${item.place.lat},${item.place.lng}`);
  void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
}

function Itinerary({ trip }: { trip: Trip }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ day?: string }>();
  const requestedDay = (param?: string) => {
    const requested = Number(param);
    return requested >= 1 && requested <= trip.days.length ? requested : null;
  };
  const [selectedDay, setSelectedDay] = useState(() => requestedDay(params.day) ?? 1);
  // Follow ?day= when the screen is re-opened with a different day while still mounted.
  const [dayParam, setDayParam] = useState(params.day);
  if (params.day !== dayParam) {
    setDayParam(params.day);
    const requested = requestedDay(params.day);
    if (requested) setSelectedDay(requested);
  }

  const day = trip.days[selectedDay - 1] ?? trip.days[0];
  const currency = trip.budget.currency;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.replace('/trip' as never)} hitSlop={12} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>
            Day {day.index} – {shortDate(day.date)}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {day.summary || day.area}
          </Text>
        </View>
      </View>

      <View style={styles.daySelectorRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayTabs}>
          {trip.days.map((d) => {
            const isSelected = selectedDay === d.index;
            return (
              <Pressable
                key={d.id}
                style={[styles.dayTab, isSelected && styles.dayTabActive]}
                onPress={() => setSelectedDay(d.index)}
              >
                <Text style={[styles.dayTabText, isSelected && styles.dayTabTextActive]}>Day {d.index}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.timelineContent} showsVerticalScrollIndicator={false}>
        {day.items.map((item, idx) => {
          const meta = ITEM_META[item.kind];
          const isLast = idx === day.items.length - 1;
          return (
            <View key={item.id} style={styles.timelineRow}>
              <View style={styles.nodeColumn}>
                <View style={[styles.nodeCircle, { backgroundColor: meta.bg }]}>
                  <Ionicons name={meta.icon} size={16} color={meta.color} />
                </View>
                {!isLast && <View style={styles.nodeLine} />}
              </View>

              <View style={styles.itemCard}>
                <View style={styles.itemTopRow}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemTime}>
                    {displayTime(item.startTime)} – {displayTime(item.endTime)}
                  </Text>
                </View>
                {item.subtitle ? <Text style={styles.itemSubtitle}>{item.subtitle}</Text> : null}
                <View style={styles.itemMetaRow}>
                  <Text style={styles.itemCost}>
                    {item.estimatedCost > 0 ? formatMoney(item.estimatedCost, currency) : 'Free'}
                  </Text>
                  {item.place ? (
                    <Pressable style={styles.mapLink} onPress={() => openInMaps(item)} hitSlop={6}>
                      <Ionicons name="navigate-outline" size={13} color="#0284C7" />
                      <Text style={styles.mapLinkText}>Maps</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.floatingFooter, { paddingBottom: spacing.md }]}>
        <Pressable style={styles.viewMapBtn} onPress={() => router.replace(`/trip/map?day=${day.index}` as never)}>
          <Text style={styles.viewMapText}>View on Map</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerInfo: { flex: 1, marginLeft: spacing.sm },
  headerTitle: { ...typography.heading, fontSize: 17, fontWeight: '700', color: colors.navy },
  headerSub: { ...typography.caption, color: colors.textSecondary, fontSize: 12, marginTop: 1 },
  daySelectorRow: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  dayTabs: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  dayTab: { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: '#F1F5F9' },
  dayTabActive: { backgroundColor: colors.navy },
  dayTabText: { ...typography.caption, fontWeight: '600', color: colors.textSecondary },
  dayTabTextActive: { color: colors.textInverse },
  timelineContent: { padding: spacing.lg, paddingBottom: 110 },
  timelineRow: { flexDirection: 'row', gap: spacing.md },
  nodeColumn: { alignItems: 'center', width: 34 },
  nodeCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  nodeLine: { flex: 1, width: 2, backgroundColor: '#E2E8F0', marginVertical: 4 },
  itemCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  itemTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.xs },
  itemTitle: { ...typography.body, fontWeight: '600', fontSize: 14, color: colors.navy, flex: 1 },
  itemTime: { ...typography.caption, fontSize: 11, color: colors.textSecondary, fontWeight: '500' },
  itemSubtitle: { ...typography.caption, fontSize: 12, color: colors.textSecondary, marginTop: 4 },
  itemMetaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  itemCost: { ...typography.caption, fontSize: 12, fontWeight: '600', color: colors.navy },
  mapLink: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  mapLinkText: { ...typography.caption, fontSize: 12, fontWeight: '600', color: '#0284C7' },
  floatingFooter: { position: 'absolute', bottom: 0, left: 0, right: 0, alignItems: 'center', paddingTop: spacing.sm },
  viewMapBtn: {
    backgroundColor: colors.navy,
    paddingVertical: 14,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.pill,
    ...shadows.card,
  },
  viewMapText: { ...typography.body, fontSize: 15, fontWeight: '600', color: colors.textInverse },
});
