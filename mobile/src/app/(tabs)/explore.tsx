import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';

const FILTERS = ['Cheapest', 'Fastest', 'Best'];

const FLIGHTS = [
  {
    id: 'f1',
    airline: 'Qantas',
    depart: '10:30',
    arrive: '19:45',
    duration: '12h 15m',
    price: 1120,
    ago: '5h ago',
  },
  {
    id: 'f2',
    airline: 'Emirates',
    depart: '22:10',
    arrive: '07:25',
    duration: '11h 15m',
    price: 1200,
    ago: '2h ago',
  },
  {
    id: 'f3',
    airline: 'Singapore Airlines',
    depart: '11:20',
    arrive: '20:50',
    duration: '12h 30m',
    price: 1350,
    ago: '5h ago',
  },
];

export default function ExploreFlights() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState('Cheapest');
  const [selectedId, setSelectedId] = useState('f1');

  const sorted = [...FLIGHTS].sort((a, b) => {
    if (activeFilter === 'Cheapest') return a.price - b.price;
    if (activeFilter === 'Fastest') return a.duration.localeCompare(b.duration);
    return 0;
  });

  return (
    <View style={styles.container}>
      {/* Header matching Screen 16 */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.headerTitleRow}>
          <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.navy} />
          </Pressable>
          <View style={styles.headerTexts}>
            <Text style={styles.headerTitle}>Flight Options</Text>
            <Text style={styles.headerSub}>SYD → NRT · 12 Oct 2025 · 1 passenger</Text>
          </View>
        </View>

        {/* Filter Pills matching Screen 16 */}
        <View style={styles.filterBar}>
          {FILTERS.map((f) => {
            const isActive = activeFilter === f;
            return (
              <Pressable
                key={f}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
                onPress={() => setActiveFilter(f)}
              >
                <Text style={[styles.filterText, isActive && styles.filterTextActive]}>{f}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Flight Cards matching Screen 16 */}
      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {sorted.map((flight) => {
          const isSelected = selectedId === flight.id;

          return (
            <View key={flight.id} style={styles.flightCard}>
              <View style={styles.cardHeader}>
                <View style={styles.airlineRow}>
                  <View style={styles.airlineDot} />
                  <Text style={styles.airlineName}>{flight.airline}</Text>
                </View>
                <Text style={styles.agoText}>{flight.ago}</Text>
              </View>

              <View style={styles.routeRow}>
                <Text style={styles.timeVal}>
                  {flight.depart} → {flight.arrive} · {flight.duration}
                </Text>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.priceVal}>${flight.price.toLocaleString()}</Text>

                <Pressable
                  style={[styles.selectBtn, isSelected && styles.selectBtnActive]}
                  onPress={() => setSelectedId(flight.id)}
                >
                  <Text style={[styles.selectBtnText, isSelected && styles.selectBtnTextActive]}>
                    {isSelected ? 'Selected' : 'Select'}
                  </Text>
                </Pressable>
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
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTexts: {
    flex: 1,
  },
  headerTitle: {
    ...typography.heading,
    fontSize: 18,
    fontWeight: '700',
    color: colors.navy,
  },
  headerSub: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 1,
  },
  filterBar: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  filterChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: radius.pill,
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
  },
  filterChipActive: {
    backgroundColor: colors.navy,
  },
  filterText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
    fontSize: 13,
  },
  filterTextActive: {
    color: colors.textInverse,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  flightCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  airlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  airlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EF4444',
  },
  airlineName: {
    ...typography.body,
    fontWeight: '700',
    color: colors.navy,
    fontSize: 15,
  },
  agoText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 11,
  },
  routeRow: {
    marginVertical: spacing.md,
  },
  timeVal: {
    ...typography.body,
    fontSize: 14,
    color: colors.navy,
    fontWeight: '500',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceVal: {
    ...typography.title,
    fontSize: 20,
    fontWeight: '700',
    color: colors.navy,
  },
  selectBtn: {
    backgroundColor: colors.navy,
    paddingVertical: 8,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
  },
  selectBtnActive: {
    backgroundColor: colors.teal,
  },
  selectBtnText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textInverse,
    fontSize: 13,
  },
  selectBtnTextActive: {
    color: colors.textInverse,
  },
});
