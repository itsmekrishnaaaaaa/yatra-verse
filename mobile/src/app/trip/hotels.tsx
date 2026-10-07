import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { colors, radius, shadows, spacing, typography } from '../../theme';

interface HotelItem {
  id: string;
  name: string;
  rating: string;
  reviews: string;
  distance: string;
  price: number;
  imageUrl: string;
}

const HOTELS: HotelItem[] = [
  {
    id: 'h1',
    name: 'The Tokyo Central Hotel',
    rating: '4.7',
    reviews: '2.4k',
    distance: '3.5 km',
    price: 180,
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=70',
  },
  {
    id: 'h2',
    name: 'Hotel Gracery Shinjuku',
    rating: '4.5',
    reviews: '1.8k',
    distance: '4.2 km',
    price: 150,
    imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=70',
  },
  {
    id: 'h3',
    name: 'Shibuya Excel Hotel Tokyu',
    rating: '4.3',
    reviews: '1.2k',
    distance: '3.8 km',
    price: 220,
    imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600&q=70',
  },
];

const FILTERS = ['Best Match', 'Price ↑', 'Rating', 'Filter'];

export default function HotelsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedFilter, setSelectedFilter] = useState('Best Match');
  const [bookedId, setBookedId] = useState<string | null>(null);

  const sorted = [...HOTELS].sort((a, b) => {
    if (selectedFilter === 'Price ↑') return a.price - b.price;
    if (selectedFilter === 'Rating') return Number(b.rating) - Number(a.rating);
    return 0;
  });

  return (
    <View style={styles.container}>
      {/* Header matching Screen 11 */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.replace('/trip' as never)} hitSlop={12} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Hotels in Tokyo</Text>
          <Text style={styles.headerSub}>12 Oct – 15 Oct · 2 guests</Text>
        </View>
        <View style={styles.iconBtn} />
      </View>

      {/* Filter Row matching Screen 11 */}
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
                {f === 'Filter' && (
                  <Ionicons
                    name="options-outline"
                    size={14}
                    color={isSelected ? colors.textInverse : colors.navy}
                    style={{ marginRight: 4 }}
                  />
                )}
                <Text style={[styles.filterText, isSelected && styles.filterTextActive]}>{f}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Hotel Cards matching Screen 11 */}
      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {sorted.map((hotel) => {
          const isSelected = bookedId === hotel.id;

          return (
            <View key={hotel.id} style={styles.hotelCard}>
              <Image source={{ uri: hotel.imageUrl }} style={styles.hotelImage} contentFit="cover" />

              <View style={styles.hotelInfo}>
                <Text style={styles.hotelName}>{hotel.name}</Text>

                <View style={styles.metaRow}>
                  <Ionicons name="star" size={13} color="#FBBF24" />
                  <Text style={styles.ratingText}>
                    {hotel.rating} ({hotel.reviews}) · {hotel.distance}
                  </Text>
                </View>

                <View style={styles.footerRow}>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceVal}>${hotel.price}</Text>
                    <Text style={styles.priceSub}> / night</Text>
                  </View>

                  <Pressable
                    style={[styles.bookBtn, isSelected && styles.bookBtnActive]}
                    onPress={() => setBookedId(hotel.id)}
                  >
                    <Text style={[styles.bookBtnText, isSelected && styles.bookBtnTextActive]}>
                      {isSelected ? 'Booked' : 'Book'}
                    </Text>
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
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    ...typography.heading,
    fontSize: 17,
    fontWeight: '700',
    color: colors.navy,
  },
  headerSub: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBar: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  filterScroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: '#F1F5F9',
  },
  filterChipActive: {
    backgroundColor: colors.navy,
  },
  filterText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.navy,
    fontSize: 12,
  },
  filterTextActive: {
    color: colors.textInverse,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: 110,
  },
  hotelCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  hotelImage: {
    width: '100%',
    height: 140,
  },
  hotelInfo: {
    padding: spacing.md,
    gap: 4,
  },
  hotelName: {
    ...typography.heading,
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
    paddingTop: spacing.xs,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceVal: {
    ...typography.title,
    fontSize: 18,
    fontWeight: '700',
    color: colors.navy,
  },
  priceSub: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  bookBtn: {
    backgroundColor: colors.navy,
    paddingVertical: 8,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
  },
  bookBtnActive: {
    backgroundColor: colors.teal,
  },
  bookBtnText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textInverse,
    fontSize: 13,
  },
  bookBtnTextActive: {
    color: colors.textInverse,
  },
});
