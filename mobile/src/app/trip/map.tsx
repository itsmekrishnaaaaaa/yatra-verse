import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { COVER } from '../../mock/covers';

const TABS = ['Map', 'Itinerary', 'Details'];

export default function MapViewScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('Map');
  const [selectedPin, setSelectedPin] = useState(1);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.replace('/trip/itinerary')} hitSlop={12} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <Text style={styles.headerTitle}>Day 1 – Tokyo</Text>
        <View style={styles.iconBtn} />
      </View>

      {/* Segmented Control matching Screen 10 */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <Pressable
              key={tab}
              style={[styles.tabBtn, isActive && styles.tabBtnActive]}
              onPress={() => {
                if (tab === 'Itinerary') router.replace('/trip/itinerary');
                else if (tab === 'Details') router.replace('/trip' as never);
                else setActiveTab(tab);
              }}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Map Surface */}
      <View style={styles.mapArea}>
        {/* Map stylized texture */}
        <View style={styles.mapBg}>
          <View style={styles.waterway} />
          <View style={styles.roadMain} />
          <View style={styles.roadCross} />

          {/* Hotel marker */}
          <View style={[styles.pin, styles.hotelPin, { top: '24%', left: '42%' }]}>
            <Ionicons name="bed" size={14} color={colors.textInverse} />
          </View>

          {/* Pins 1, 2, 3, 4 */}
          {[
            { num: 1, top: '38%', left: '26%' },
            { num: 2, top: '48%', left: '52%' },
            { num: 3, top: '56%', left: '68%' },
            { num: 4, top: '70%', left: '38%' },
          ].map((p) => {
            const isSel = selectedPin === p.num;
            return (
              <Pressable
                key={p.num}
                style={[
                  styles.pin,
                  { top: p.top as `${number}%`, left: p.left as `${number}%` },
                  isSel ? styles.pinSelected : styles.pinRegular,
                ]}
                onPress={() => setSelectedPin(p.num)}
              >
                <Text style={styles.pinText}>{p.num}</Text>
              </Pressable>
            );
          })}

          <View style={styles.routeTrace} />
        </View>

        {/* Floating POI Detail Card matching Screen 10 */}
        <View style={[styles.cardWrap, { bottom: insets.bottom + spacing.md }]}>
          <View style={styles.poiCard}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=400&q=80',
              }}
              style={styles.poiThumb}
              contentFit="cover"
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.poiName}>Meiji Shrine</Text>
              <Text style={styles.poiTime}>8:30 AM – 10:00 AM</Text>
              <Text style={styles.poiMeta}>$0 · 30 min from hotel</Text>
            </View>
            <Pressable style={styles.directBtn}>
              <Text style={styles.directBtnText}>Directions</Text>
            </Pressable>
          </View>
        </View>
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
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBar: {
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
  mapArea: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#E2EAF4',
  },
  mapBg: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#E1E9F4',
    overflow: 'hidden',
  },
  waterway: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: '12%',
    width: 60,
    backgroundColor: '#C5DCF4',
    transform: [{ rotate: '15deg' }],
  },
  roadMain: {
    position: 'absolute',
    top: '46%',
    left: 0,
    right: 0,
    height: 12,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '-6deg' }],
  },
  roadCross: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '42%',
    width: 10,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '12deg' }],
  },
  pin: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  pinRegular: {
    backgroundColor: '#0284C7',
  },
  pinSelected: {
    backgroundColor: '#0F1E36',
    transform: [{ scale: 1.2 }],
  },
  hotelPin: {
    backgroundColor: '#EF4444',
  },
  pinText: {
    color: colors.textInverse,
    fontWeight: '700',
    fontSize: 13,
  },
  routeTrace: {
    position: 'absolute',
    top: '38%',
    left: '26%',
    width: 170,
    height: 120,
    borderWidth: 2.5,
    borderColor: 'rgba(2, 132, 199, 0.45)',
    borderStyle: 'dashed',
    borderRadius: 60,
  },
  cardWrap: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
  },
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
  poiThumb: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
  },
  poiName: {
    ...typography.body,
    fontWeight: '700',
    color: colors.navy,
    fontSize: 14,
  },
  poiTime: {
    ...typography.caption,
    color: '#0284C7',
    fontWeight: '600',
    fontSize: 11,
    marginTop: 2,
  },
  poiMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 1,
  },
  directBtn: {
    backgroundColor: colors.navy,
    paddingVertical: 9,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  directBtnText: {
    ...typography.caption,
    color: colors.textInverse,
    fontWeight: '600',
    fontSize: 12,
  },
});
