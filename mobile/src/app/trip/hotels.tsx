import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { useCurrentTrip } from '../../features/trip/useCurrentTrip';
import { NoTripState } from '../../features/trip/NoTripState';
import { formatMoney, travellersLabel, tripDateRange } from '../../features/trip/tripLabels';
import type { Accommodation, Trip } from '../../types';

type SortKey = 'best' | 'price' | 'rating';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'best', label: 'Best Match' },
  { key: 'price', label: 'Price ↑' },
  { key: 'rating', label: 'Rating' },
];

const TINTS = ['#0D9488', '#0284C7', '#7C3AED', '#EA580C'];

export default function HotelsScreen() {
  const { trip } = useCurrentTrip();
  if (!trip) return <NoTripState />;
  return <Hotels trip={trip} />;
}

function openHotel(hotel: Accommodation, city: string) {
  const query = encodeURIComponent(`${hotel.name}, ${city}`);
  void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
}

function Hotels({ trip }: { trip: Trip }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sort, setSort] = useState<SortKey>('best');
  const currency = trip.budget.currency;

  const sorted = [...trip.accommodationOptions].sort((a, b) => {
    if (sort === 'price') return a.nightlyRate - b.nightlyRate;
    if (sort === 'rating') return b.rating - a.rating;
    return 0;
  });

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.replace('/trip' as never)} hitSlop={12} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Hotels in {trip.destinationName}
          </Text>
          <Text style={styles.headerSub}>
            {tripDateRange(trip)} · {travellersLabel(trip)}
          </Text>
        </View>
        <View style={styles.iconBtn} />
      </View>

      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {SORTS.map((s) => {
            const isSelected = sort === s.key;
            return (
              <Pressable
                key={s.key}
                style={[styles.filterChip, isSelected && styles.filterChipActive]}
                onPress={() => setSort(s.key)}
              >
                <Text style={[styles.filterText, isSelected && styles.filterTextActive]}>{s.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {sorted.length === 0 ? <Text style={styles.empty}>No hotel suggestions for this trip yet.</Text> : null}
        {sorted.map((hotel, idx) => {
          const chosen = trip.accommodation?.id === hotel.id;
          const tint = TINTS[idx % TINTS.length];
          return (
            <View key={hotel.id} style={[styles.hotelCard, chosen && styles.hotelCardChosen]}>
              <View style={[styles.hotelBand, { backgroundColor: `${tint}14` }]}>
                <View style={[styles.hotelIcon, { backgroundColor: `${tint}22` }]}>
                  <Ionicons name="bed" size={22} color={tint} />
                </View>
                <View style={styles.labels}>
                  {chosen ? (
                    <View style={[styles.label, styles.labelChosen]}>
                      <Text style={[styles.labelText, { color: colors.textInverse }]}>In your plan</Text>
                    </View>
                  ) : null}
                  {hotel.labels.map((label) => (
                    <View key={label} style={styles.label}>
                      <Text style={styles.labelText}>{label}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.hotelInfo}>
                <Text style={styles.hotelName}>{hotel.name}</Text>
                <View style={styles.metaRow}>
                  {hotel.rating > 0 ? (
                    <>
                      <Ionicons name="star" size={13} color="#FBBF24" />
                      <Text style={styles.ratingText}>
                        {hotel.rating.toFixed(1)}
                        {hotel.reviewCount > 0 ? ` (${hotel.reviewCount.toLocaleString()})` : ''}
                        {hotel.area ? ` · ${hotel.area}` : ''}
                      </Text>
                    </>
                  ) : (
                    <Text style={styles.ratingText}>{hotel.area}</Text>
                  )}
                </View>

                <View style={styles.footerRow}>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceVal}>{formatMoney(hotel.nightlyRate, currency)}</Text>
                    <Text style={styles.priceSub}> / night (est.)</Text>
                  </View>
                  <Pressable style={styles.mapBtn} onPress={() => openHotel(hotel, trip.destinationName)}>
                    <Ionicons name="navigate-outline" size={14} color={colors.textInverse} />
                    <Text style={styles.mapBtnText}>Maps</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        })}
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
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { ...typography.heading, fontSize: 17, fontWeight: '700', color: colors.navy },
  headerSub: { ...typography.caption, color: colors.textSecondary, fontSize: 12, marginTop: 1 },
  iconBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  filterBar: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  filterScroll: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: '#F1F5F9',
  },
  filterChipActive: { backgroundColor: colors.navy },
  filterText: { ...typography.caption, fontWeight: '600', color: colors.navy, fontSize: 12 },
  filterTextActive: { color: colors.textInverse },
  listContent: { padding: spacing.lg, gap: spacing.md, paddingBottom: 110 },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
  hotelCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  hotelCardChosen: { borderColor: colors.teal, borderWidth: 2 },
  hotelBand: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  hotelIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  labels: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  label: { backgroundColor: colors.surface, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
  labelChosen: { backgroundColor: colors.teal },
  labelText: { ...typography.caption, fontSize: 11, fontWeight: '600', color: colors.navy },
  hotelInfo: { padding: spacing.md, gap: 4 },
  hotelName: { ...typography.heading, fontSize: 15, fontWeight: '700', color: colors.navy },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { ...typography.caption, color: colors.textSecondary, fontSize: 12, fontWeight: '500', flexShrink: 1 },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
    paddingTop: spacing.xs,
  },
  priceRow: { flexDirection: 'row', alignItems: 'baseline' },
  priceVal: { ...typography.title, fontSize: 18, fontWeight: '700', color: colors.navy },
  priceSub: { ...typography.caption, color: colors.textSecondary, fontSize: 12 },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.navy,
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  mapBtnText: { ...typography.caption, fontWeight: '600', color: colors.textInverse, fontSize: 13 },
});
