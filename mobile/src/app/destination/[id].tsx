import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { Button } from '../../components/ui/Button';
import { destinations } from '../../mock/data';
import { mockAttractions } from '../../mock/attractions';
import { useTripDraft } from '../../store/tripDraft';
import { places } from '../../mock/places';

const FILTERS = ['All', 'Attractions', 'Hotels', 'Food', 'More'];

export default function DestinationDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedFilter, setSelectedFilter] = useState('All');

  const destination = destinations.find((d) => d.id === id) ?? destinations[1];
  const attractions = mockAttractions.filter((a) => a.cityId === destination.id);
  const shown = attractions.length > 0 ? attractions : mockAttractions;

  return (
    <View style={styles.container}>
      {/* Top Search Header matching Screen 5 */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <View style={styles.searchPill}>
          <Text style={styles.searchPillText}>{destination.name}, {destination.country}</Text>
          <Ionicons name="locate-outline" size={18} color={colors.textSecondary} />
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {FILTERS.map((f) => {
            const isSelected = selectedFilter === f;
            return (
              <Pressable
                key={f}
                style={[styles.filterChip, isSelected && styles.filterChipActive]}
                onPress={() => setSelectedFilter(f)}
              >
                <Text style={[styles.filterChipText, isSelected && styles.filterChipTextActive]}>
                  {f}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        {/* Hero Card matching Screen 5 */}
        <View style={styles.heroCard}>
          <Image
            source={{ uri: destination.imageUrl || 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80' }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
          <View style={styles.heroScrim} />
          <View style={styles.heroTextContent}>
            <Text style={styles.heroTitle}>
              {destination.name}, {destination.country}
            </Text>
            <Text style={styles.heroTagline}>
              {destination.tagline || 'A perfect mix of tradition and modernity'}
            </Text>
            <View style={styles.heroRating}>
              <Ionicons name="star" size={14} color="#FBBF24" />
              <Text style={styles.heroRatingText}>4.8 (12k+ reviews)</Text>
            </View>
          </View>
        </View>

        {/* Section: Top Attractions */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Top Attractions</Text>
          <Pressable onPress={() => {}}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        {/* Horizontal Cards matching Screen 5 */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.attractionsList}
        >
          {shown.map((item) => (
            <View key={item.id} style={styles.attractionCard}>
              <Image source={{ uri: item.imageUrl }} style={styles.attractionThumb} contentFit="cover" />
              <View style={styles.attractionInfo}>
                <Text style={styles.attractionName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.attractionArea}>{item.area}</Text>
                <View style={styles.attractionRating}>
                  <Ionicons name="star" size={12} color="#FBBF24" />
                  <Text style={styles.attractionRatingText}>{item.rating}</Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </ScrollView>

      {/* Plan a trip here Button */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button
          title="Plan a trip here"
          onPress={() => {
            const place = places.find((p) => p.id === destination.id) ?? {
              id: destination.id,
              name: destination.name,
              country: destination.country,
              lat: 35.6762,
              lng: 139.6503,
            };
            useTripDraft.getState().update({ destination: place });
            router.push('/create-trip');
          }}
        />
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
    gap: spacing.sm,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchPillText: {
    ...typography.body,
    fontSize: 14,
    color: colors.navy,
    fontWeight: '500',
  },
  filterBar: {
    paddingVertical: spacing.xs,
    marginBottom: spacing.xs,
  },
  filterScroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: '#F1F5F9',
  },
  filterChipActive: {
    backgroundColor: colors.navy,
  },
  filterChipText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.navy,
  },
  filterChipTextActive: {
    color: colors.textInverse,
  },
  heroCard: {
    marginHorizontal: spacing.lg,
    height: 220,
    borderRadius: radius.xl,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    marginVertical: spacing.sm,
    ...shadows.card,
  },
  heroScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 30, 54, 0.45)',
  },
  heroTextContent: {
    padding: spacing.lg,
  },
  heroTitle: {
    ...typography.title,
    color: colors.textInverse,
    fontSize: 22,
    fontWeight: '700',
  },
  heroTagline: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 13,
    marginTop: 2,
  },
  heroRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  heroRatingText: {
    ...typography.caption,
    color: colors.textInverse,
    fontWeight: '600',
    fontSize: 12,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.heading,
    fontSize: 16,
    color: colors.navy,
    fontWeight: '700',
  },
  seeAll: {
    ...typography.caption,
    color: '#0284C7',
    fontWeight: '600',
  },
  attractionsList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  attractionCard: {
    width: 150,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  attractionThumb: {
    width: '100%',
    height: 100,
  },
  attractionInfo: {
    padding: spacing.sm,
  },
  attractionName: {
    ...typography.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.navy,
  },
  attractionArea: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  attractionRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 4,
  },
  attractionRatingText: {
    ...typography.caption,
    color: colors.navy,
    fontWeight: '600',
    fontSize: 11,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: colors.background,
  },
});
