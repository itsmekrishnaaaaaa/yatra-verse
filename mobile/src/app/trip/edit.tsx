import React from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { Button } from '../../components/ui/Button';

export default function EditTrip() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleSave = () => {
    Alert.alert('Trip Updated', 'Your itinerary and budget have been recalculated.', [
      { text: 'OK', onPress: () => router.replace('/trip' as never) },
    ]);
  };

  const handleDelete = () => {
    Alert.alert('Delete Trip', 'Are you sure you want to delete this trip plan?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => router.replace('/home'),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header matching Screen 13 */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <Text style={styles.headerTitle}>Edit Trip</Text>
        <View style={styles.iconBtn} />
      </View>

      <View style={styles.content}>
        {/* Option 1: Destination */}
        <Pressable style={styles.rowCard} onPress={() => router.push('/create-trip')}>
          <View style={[styles.iconWrap, { backgroundColor: '#EFF6FF' }]}>
            <Ionicons name="location-outline" size={20} color="#0284C7" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>Change Destination</Text>
            <Text style={styles.rowValue}>Tokyo, Japan</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </Pressable>

        {/* Option 2: Dates */}
        <Pressable style={styles.rowCard} onPress={() => router.push('/create-trip')}>
          <View style={[styles.iconWrap, { backgroundColor: '#F0FDFA' }]}>
            <Ionicons name="calendar-outline" size={20} color="#0D9488" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>Adjust Dates</Text>
            <Text style={styles.rowValue}>12 Oct – 19 Oct</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </Pressable>

        {/* Option 3: Budget */}
        <Pressable style={styles.rowCard} onPress={() => router.push('/create-trip')}>
          <View style={[styles.iconWrap, { backgroundColor: '#FFF7ED' }]}>
            <Ionicons name="wallet-outline" size={20} color="#EA580C" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>Update Budget</Text>
            <Text style={styles.rowValue}>$3,500 AUD</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </Pressable>

        {/* Option 4: Preferences */}
        <Pressable style={styles.rowCard} onPress={() => router.push('/preferences')}>
          <View style={[styles.iconWrap, { backgroundColor: '#F5F3FF' }]}>
            <Ionicons name="sparkles-outline" size={20} color="#7C3AED" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>Modify Preferences</Text>
            <Text style={styles.rowValue}>Food, Nature, Culture</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </Pressable>
      </View>

      {/* Action Buttons matching Screen 13 */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button title="Save Changes" onPress={handleSave} />

        <Pressable style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteBtnText}>Delete Trip</Text>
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
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.xl,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...shadows.card,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  rowValue: {
    ...typography.body,
    fontWeight: '600',
    color: colors.navy,
    marginTop: 2,
    fontSize: 15,
  },
  footer: {
    marginTop: 'auto',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  deleteBtn: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  deleteBtnText: {
    ...typography.body,
    fontWeight: '600',
    color: '#EF4444',
    fontSize: 15,
  },
});
