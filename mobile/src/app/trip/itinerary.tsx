import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, radius, shadows, spacing, typography } from '../../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface ItineraryNode {
  id: string;
  title: string;
  subtitle: string;
  timeMeta: string;
  icon: IconName;
  iconColor: string;
  nodeBg: string;
}

const DAY1_ITEMS: ItineraryNode[] = [
  {
    id: 'i1',
    title: 'Arrive at Narita Airport',
    subtitle: 'Flight arrival & immigration',
    timeMeta: '10:20 AM · 1h 20m',
    icon: 'airplane',
    iconColor: '#0284C7',
    nodeBg: '#E0F2FE',
  },
  {
    id: 'i2',
    title: 'Check-in at Hotel',
    subtitle: 'The Tokyo Central Hotel',
    timeMeta: '2:00 PM · 3 nights',
    icon: 'bed',
    iconColor: '#0D9488',
    nodeBg: '#CCFBF1',
  },
  {
    id: 'i3',
    title: 'Lunch at Tsujihan',
    subtitle: 'Sushi · $25 per person',
    timeMeta: '1:30 PM – 2:30 PM',
    icon: 'restaurant',
    iconColor: '#EA580C',
    nodeBg: '#FFEDD5',
  },
  {
    id: 'i4',
    title: 'Explore Shibuya',
    subtitle: 'Shibuya Crossing · Hachiko',
    timeMeta: '3h',
    icon: 'location',
    iconColor: '#0D9488',
    nodeBg: '#CCFBF1',
  },
  {
    id: 'i5',
    title: 'Dinner at Ichiran Ramen',
    subtitle: 'Ramen · $15 per person',
    timeMeta: '7:00 PM – 8:00 PM',
    icon: 'restaurant',
    iconColor: '#EA580C',
    nodeBg: '#FFEDD5',
  },
  {
    id: 'i6',
    title: 'Shibuya Nightlife',
    subtitle: 'Bars · Rooftop lounges',
    timeMeta: '2h',
    icon: 'wine',
    iconColor: '#9333EA',
    nodeBg: '#F3E8FF',
  },
];

export default function DayItinerary() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedDay, setSelectedDay] = useState(1);

  return (
    <View style={styles.container}>
      {/* Header matching Screen 9 */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.replace('/trip' as never)} hitSlop={12} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Day {selectedDay} – 12 Oct</Text>
          <Text style={styles.headerSub}>Arrival & Shibuya</Text>
        </View>
        <View style={styles.backBtn} />
      </View>

      {/* Day Pills */}
      <View style={styles.daySelectorRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayTabs}>
          {[1, 2, 3, 4, 5, 6, 7].map((d) => {
            const isSelected = selectedDay === d;
            return (
              <Pressable
                key={d}
                style={[styles.dayTab, isSelected && styles.dayTabActive]}
                onPress={() => setSelectedDay(d)}
              >
                <Text style={[styles.dayTabText, isSelected && styles.dayTabTextActive]}>
                  Day {d}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Timeline items matching Screen 9 */}
      <ScrollView
        contentContainerStyle={styles.timelineContent}
        showsVerticalScrollIndicator={false}
      >
        {DAY1_ITEMS.map((item, idx) => {
          const isLast = idx === DAY1_ITEMS.length - 1;

          return (
            <View key={item.id} style={styles.timelineRow}>
              {/* Node Column with connecting line */}
              <View style={styles.nodeColumn}>
                <View style={[styles.nodeCircle, { backgroundColor: item.nodeBg }]}>
                  <Ionicons name={item.icon} size={16} color={item.iconColor} />
                </View>
                {!isLast && <View style={styles.nodeLine} />}
              </View>

              {/* Item Card Content */}
              <View style={styles.itemCard}>
                <View style={styles.itemTopRow}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemTime}>{item.timeMeta}</Text>
                </View>
                <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Floating Bottom Button matching Screen 9 */}
      <View style={[styles.floatingFooter, { paddingBottom: insets.bottom + spacing.md }]}>
        <Pressable
          style={styles.viewMapBtn}
          onPress={() => router.push('/trip/map')}
        >
          <Text style={styles.viewMapText}>View on Map</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
    marginLeft: spacing.sm,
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
  daySelectorRow: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  dayTabs: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  dayTab: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: '#F1F5F9',
  },
  dayTabActive: {
    backgroundColor: colors.navy,
  },
  dayTabText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  dayTabTextActive: {
    color: colors.textInverse,
  },
  timelineContent: {
    padding: spacing.lg,
    paddingBottom: 110,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  nodeColumn: {
    alignItems: 'center',
    width: 34,
  },
  nodeCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  nodeLine: {
    flex: 1,
    width: 2,
    backgroundColor: '#E2E8F0',
    marginVertical: 4,
  },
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
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  itemTitle: {
    ...typography.body,
    fontWeight: '600',
    fontSize: 14,
    color: colors.navy,
    flex: 1,
  },
  itemTime: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  itemSubtitle: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  floatingFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  viewMapBtn: {
    backgroundColor: colors.navy,
    paddingVertical: 14,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.pill,
    ...shadows.card,
  },
  viewMapText: {
    ...typography.body,
    fontSize: 15,
    fontWeight: '600',
    color: colors.textInverse,
  },
});
