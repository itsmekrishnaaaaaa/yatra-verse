import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { Button } from '../components/ui/Button';
import { useTripDraft } from '../store/tripDraft';
import type { InterestLevel } from '../types';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface EnjoyCategory {
  id: string;
  label: string;
  icon: IconName;
  iconColor: string;
  bgColor: string;
}

const CATEGORIES: EnjoyCategory[] = [
  { id: 'accommodation', label: 'Accommodation', icon: 'bed-outline', iconColor: '#2563EB', bgColor: '#EFF6FF' },
  { id: 'food', label: 'Food', icon: 'restaurant-outline', iconColor: '#EA580C', bgColor: '#FFF7ED' },
  { id: 'culture', label: 'Culture', icon: 'business-outline', iconColor: '#7C3AED', bgColor: '#F5F3FF' },
  { id: 'nature', label: 'Nature', icon: 'leaf-outline', iconColor: '#16A34A', bgColor: '#F0FDF4' },
  { id: 'activities', label: 'Activities', icon: 'bicycle-outline', iconColor: '#0284C7', bgColor: '#F0F9FF' },
  { id: 'shopping', label: 'Shopping', icon: 'bag-handle-outline', iconColor: '#DB2777', bgColor: '#FDF2F8' },
  { id: 'nightlife', label: 'Nightlife', icon: 'wine-outline', iconColor: '#9333EA', bgColor: '#FAF5FF' },
  { id: 'walking', label: 'Walking', icon: 'footsteps-outline', iconColor: '#0D9488', bgColor: '#F0FDFA' },
  { id: 'transport', label: 'Public Transport', icon: 'train-outline', iconColor: '#E11D48', bgColor: '#FFF1F2' },
];

const TRAVEL_STYLES = ['Relaxed', 'Balanced', 'Packed'];

export default function PreferencesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const draft = useTripDraft();

  const [selectedCats, setSelectedCats] = useState<string[]>([
    'food',
    'culture',
    'nature',
    'activities',
    'walking',
  ]);

  const [travelStyle, setTravelStyle] = useState<string>('Balanced');

  const toggleCategory = (id: string) => {
    if (selectedCats.includes(id)) {
      setSelectedCats(selectedCats.filter((c) => c !== id));
    } else {
      setSelectedCats([...selectedCats, id]);
    }
  };

  const handleNext = () => {
    const interests: Record<string, InterestLevel> = {};
    for (const id of selectedCats) interests[id] = 'must';
    draft.update({
      interests,
      travelStyles: [travelStyle.toLowerCase()],
      ...(selectedCats.includes('transport') ? { transport: 'public' } : {}),
      ...(selectedCats.includes('walking') ? { activityLevel: 'active' } : {}),
    });
    router.push('/planning');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <Text style={styles.headerTitle}>Travel Preferences</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Section 1: What do you enjoy most? */}
        <Text style={styles.sectionTitle}>What do you enjoy most?</Text>
        <Text style={styles.sectionSubtitle}>Select all that apply</Text>

        {/* 3x3 Grid of Categories */}
        <View style={styles.grid}>
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCats.includes(cat.id);
            return (
              <Pressable
                key={cat.id}
                style={[
                  styles.catCard,
                  isSelected && styles.catCardSelected,
                ]}
                onPress={() => toggleCategory(cat.id)}
              >
                <View style={[styles.iconCircle, { backgroundColor: cat.bgColor }]}>
                  <Ionicons name={cat.icon} size={24} color={cat.iconColor} />
                </View>
                <Text
                  style={[
                    styles.catLabel,
                    isSelected && styles.catLabelSelected,
                  ]}
                  numberOfLines={2}
                >
                  {cat.label}
                </Text>
                {isSelected && (
                  <View style={styles.selectedBadge}>
                    <Ionicons name="checkmark-circle" size={16} color={colors.navy} />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>

        {/* Section 2: How do you like to travel? */}
        <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>
          How do you like to travel?
        </Text>

        <View style={styles.stylePillRow}>
          {TRAVEL_STYLES.map((style) => {
            const isSelected = travelStyle === style;
            return (
              <Pressable
                key={style}
                style={[
                  styles.stylePill,
                  isSelected && styles.stylePillSelected,
                ]}
                onPress={() => setTravelStyle(style)}
              >
                <Text
                  style={[
                    styles.stylePillText,
                    isSelected && styles.stylePillTextSelected,
                  ]}
                >
                  {style}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Bottom Button matching Screen 6 */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button title="Next" onPress={handleNext} />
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
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...typography.heading,
    fontSize: 17,
    color: colors.navy,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 110,
    paddingTop: spacing.xs,
  },
  sectionTitle: {
    ...typography.heading,
    fontSize: 18,
    color: colors.navy,
    fontWeight: '700',
  },
  sectionSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  catCard: {
    width: '31%',
    aspectRatio: 0.95,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#EEF2F6',
    position: 'relative',
    ...shadows.card,
  },
  catCardSelected: {
    borderColor: colors.navy,
    backgroundColor: '#FAFBFD',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  catLabel: {
    ...typography.caption,
    color: colors.navy,
    fontWeight: '500',
    fontSize: 12,
    textAlign: 'center',
  },
  catLabelSelected: {
    fontWeight: '700',
    color: colors.navy,
  },
  selectedBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
  },
  stylePillRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  stylePill: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stylePillSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  stylePillText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
    fontSize: 14,
  },
  stylePillTextSelected: {
    color: colors.textInverse,
    fontWeight: '700',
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
