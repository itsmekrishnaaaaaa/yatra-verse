import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  Text,
  Modal,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { Button } from '../components/ui/Button';
import { useTripDraft } from '../store/tripDraft';
import { CalendarPickerModal } from '../components/CalendarPickerModal';
import { places } from '../mock/places';
import { Place } from '../types';

const POPULAR_DESTINATIONS: Place[] = [
  { id: 'tokyo', name: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503 },
  { id: 'bali', name: 'Bali', country: 'Indonesia', lat: -8.4095, lng: 115.1889 },
  { id: 'santorini', name: 'Santorini', country: 'Greece', lat: 36.3932, lng: 25.4615 },
  { id: 'paris', name: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522 },
  { id: 'rome', name: 'Rome', country: 'Italy', lat: 41.9028, lng: 12.4964 },
  { id: 'kyoto', name: 'Kyoto', country: 'Japan', lat: 35.0116, lng: 135.7681 },
  { id: 'new-york', name: 'New York', country: 'United States', lat: 40.7128, lng: -74.006 },
];

const POPULAR_ORIGINS: Place[] = [
  { id: 'sydney', name: 'Sydney', country: 'Australia', lat: -33.8688, lng: 151.2093 },
  { id: 'melbourne', name: 'Melbourne', country: 'Australia', lat: -37.8136, lng: 144.9631 },
  { id: 'singapore', name: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { id: 'london', name: 'London', country: 'United Kingdom', lat: 51.5074, lng: -0.1278 },
  { id: 'new-york', name: 'New York', country: 'United States', lat: 40.7128, lng: -74.006 },
  { id: 'mumbai', name: 'Mumbai', country: 'India', lat: 19.076, lng: 72.8777 },
];

const CURRENCIES = ['AUD', 'USD', 'EUR', 'GBP', 'INR', 'JPY'];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDates(start: Date | null, end: Date | null): string {
  if (!start) return '12 Oct 2025 - 19 Oct 2025';
  const sStr = `${start.getDate()} ${MONTHS[start.getMonth()]} ${start.getFullYear()}`;
  if (!end) return sStr;
  const eStr = `${end.getDate()} ${MONTHS[end.getMonth()]} ${end.getFullYear()}`;
  return `${sStr} - ${eStr}`;
}

export default function CreateTripScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const draft = useTripDraft();

  // Modals state
  const [showCalendar, setShowCalendar] = useState(false);
  const [showDestModal, setShowDestModal] = useState(false);
  const [showOriginModal, setShowOriginModal] = useState(false);
  const [showTravellersModal, setShowTravellersModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);

  // Search states for modals
  const [destSearch, setDestSearch] = useState('');
  const [originSearch, setOriginSearch] = useState('');
  const [budgetVal, setBudgetVal] = useState(draft.budget || '3500');

  const filteredDestinations = POPULAR_DESTINATIONS.filter((p) =>
    `${p.name} ${p.country}`.toLowerCase().includes(destSearch.toLowerCase())
  );

  const filteredOrigins = POPULAR_ORIGINS.filter((p) =>
    `${p.name} ${p.country}`.toLowerCase().includes(originSearch.toLowerCase())
  );

  const handleNext = () => {
    router.push('/preferences');
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Create Your Trip</Text>
        <Text style={styles.subtitle}>
          Tell us where you want to go and we'll handle the rest.
        </Text>

        {/* 5 Form Cards matching Screen 4 in the showcase */}
        <View style={styles.cardsList}>
          {/* 1. Destination */}
          <Pressable
            style={styles.fieldCard}
            onPress={() => setShowDestModal(true)}
          >
            <View style={[styles.iconWrap, { backgroundColor: '#F1F5F9' }]}>
              <Ionicons name="location-outline" size={22} color={colors.navy} />
            </View>
            <View style={styles.fieldTexts}>
              <Text style={styles.fieldLabel}>Where are you going?</Text>
              <Text style={styles.fieldValue}>
                {draft.destination
                  ? `${draft.destination.name}, ${draft.destination.country}`
                  : 'Tokyo, Japan'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </Pressable>

          {/* 2. Origin */}
          <Pressable
            style={styles.fieldCard}
            onPress={() => setShowOriginModal(true)}
          >
            <View style={[styles.iconWrap, { backgroundColor: '#F1F5F9' }]}>
              <Ionicons name="airplane-outline" size={22} color={colors.navy} />
            </View>
            <View style={styles.fieldTexts}>
              <Text style={styles.fieldLabel}>Where are you travelling from?</Text>
              <Text style={styles.fieldValue}>
                {draft.origin
                  ? `${draft.origin.name}, ${draft.origin.country}`
                  : 'Sydney, Australia'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </Pressable>

          {/* 3. Dates (Visible DatePicker triggers CalendarPickerModal) */}
          <Pressable
            style={styles.fieldCard}
            onPress={() => setShowCalendar(true)}
          >
            <View style={[styles.iconWrap, { backgroundColor: '#F1F5F9' }]}>
              <Ionicons name="calendar-outline" size={22} color={colors.navy} />
            </View>
            <View style={styles.fieldTexts}>
              <Text style={styles.fieldLabel}>When?</Text>
              <Text style={styles.fieldValue}>
                {formatDates(draft.startDate, draft.endDate)}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </Pressable>

          {/* 4. Travellers */}
          <Pressable
            style={styles.fieldCard}
            onPress={() => setShowTravellersModal(true)}
          >
            <View style={[styles.iconWrap, { backgroundColor: '#F1F5F9' }]}>
              <Ionicons name="people-outline" size={22} color={colors.navy} />
            </View>
            <View style={styles.fieldTexts}>
              <Text style={styles.fieldLabel}>Travellers</Text>
              <Text style={styles.fieldValue}>
                {draft.adults} {draft.adults === 1 ? 'Adult' : 'Adults'}
                {draft.children > 0 ? `, ${draft.children} Children` : ''}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </Pressable>

          {/* 5. Total Budget */}
          <Pressable
            style={styles.fieldCard}
            onPress={() => {
              setBudgetVal(draft.budget || '3500');
              setShowBudgetModal(true);
            }}
          >
            <View style={[styles.iconWrap, { backgroundColor: '#F1F5F9' }]}>
              <Ionicons name="wallet-outline" size={22} color={colors.navy} />
            </View>
            <View style={styles.fieldTexts}>
              <Text style={styles.fieldLabel}>Total Budget</Text>
              <Text style={styles.fieldValue}>
                ${Number(draft.budget || '3500').toLocaleString()} {draft.currency || 'AUD'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </Pressable>
        </View>
      </ScrollView>

      {/* Bottom Button matching Screen 4 Next button */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button title="Next" onPress={handleNext} />
      </View>

      {/* DatePicker Calendar Modal */}
      <CalendarPickerModal
        visible={showCalendar}
        startDate={draft.startDate}
        endDate={draft.endDate}
        onClose={() => setShowCalendar(false)}
        onApply={(start, end) => {
          draft.update({ startDate: start, endDate: end });
        }}
      />

      {/* Destination Modal */}
      <Modal visible={showDestModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowDestModal(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Where are you going?</Text>
              <Pressable onPress={() => setShowDestModal(false)}>
                <Ionicons name="close" size={24} color={colors.navy} />
              </Pressable>
            </View>
            <View style={styles.modalSearchBox}>
              <Ionicons name="search" size={18} color={colors.textSecondary} />
              <TextInput
                style={styles.modalSearchInput}
                placeholder="Search city or country..."
                value={destSearch}
                onChangeText={setDestSearch}
                autoFocus
              />
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {filteredDestinations.map((p) => (
                <Pressable
                  key={p.id}
                  style={styles.cityOption}
                  onPress={() => {
                    draft.update({ destination: p });
                    setShowDestModal(false);
                  }}
                >
                  <Ionicons name="location-outline" size={18} color={colors.teal} />
                  <Text style={styles.cityOptionText}>{p.name}, {p.country}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Origin Modal */}
      <Modal visible={showOriginModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowOriginModal(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Where are you travelling from?</Text>
              <Pressable onPress={() => setShowOriginModal(false)}>
                <Ionicons name="close" size={24} color={colors.navy} />
              </Pressable>
            </View>
            <View style={styles.modalSearchBox}>
              <Ionicons name="airplane-outline" size={18} color={colors.textSecondary} />
              <TextInput
                style={styles.modalSearchInput}
                placeholder="Search departure city..."
                value={originSearch}
                onChangeText={setOriginSearch}
                autoFocus
              />
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {filteredOrigins.map((p) => (
                <Pressable
                  key={p.id}
                  style={styles.cityOption}
                  onPress={() => {
                    draft.update({ origin: p });
                    setShowOriginModal(false);
                  }}
                >
                  <Ionicons name="airplane-outline" size={18} color={colors.navy} />
                  <Text style={styles.cityOptionText}>{p.name}, {p.country}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Travellers Modal */}
      <Modal visible={showTravellersModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowTravellersModal(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Travellers</Text>
              <Pressable onPress={() => setShowTravellersModal(false)}>
                <Ionicons name="close" size={24} color={colors.navy} />
              </Pressable>
            </View>
            <View style={styles.stepperRow}>
              <View>
                <Text style={styles.stepperLabel}>Adults</Text>
                <Text style={styles.stepperSub}>Age 13 and above</Text>
              </View>
              <View style={styles.stepperControls}>
                <Pressable
                  style={styles.stepperBtn}
                  onPress={() => draft.update({ adults: Math.max(1, draft.adults - 1) })}
                >
                  <Ionicons name="remove" size={18} color={colors.navy} />
                </Pressable>
                <Text style={styles.stepperValue}>{draft.adults}</Text>
                <Pressable
                  style={styles.stepperBtn}
                  onPress={() => draft.update({ adults: draft.adults + 1 })}
                >
                  <Ionicons name="add" size={18} color={colors.navy} />
                </Pressable>
              </View>
            </View>

            <View style={styles.stepperRow}>
              <View>
                <Text style={styles.stepperLabel}>Children</Text>
                <Text style={styles.stepperSub}>Ages 0 to 12</Text>
              </View>
              <View style={styles.stepperControls}>
                <Pressable
                  style={styles.stepperBtn}
                  onPress={() => draft.update({ children: Math.max(0, draft.children - 1) })}
                >
                  <Ionicons name="remove" size={18} color={colors.navy} />
                </Pressable>
                <Text style={styles.stepperValue}>{draft.children}</Text>
                <Pressable
                  style={styles.stepperBtn}
                  onPress={() => draft.update({ children: draft.children + 1 })}
                >
                  <Ionicons name="add" size={18} color={colors.navy} />
                </Pressable>
              </View>
            </View>

            <Button
              title="Done"
              onPress={() => setShowTravellersModal(false)}
              style={{ marginTop: spacing.lg }}
            />
          </View>
        </View>
      </Modal>

      {/* Budget Modal */}
      <Modal visible={showBudgetModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowBudgetModal(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Total Budget</Text>
              <Pressable onPress={() => setShowBudgetModal(false)}>
                <Ionicons name="close" size={24} color={colors.navy} />
              </Pressable>
            </View>

            <Text style={styles.fieldLabel}>Amount</Text>
            <TextInput
              style={styles.budgetInput}
              keyboardType="numeric"
              value={budgetVal}
              onChangeText={setBudgetVal}
              placeholder="e.g. 3500"
            />

            <Text style={[styles.fieldLabel, { marginTop: spacing.md }]}>Currency</Text>
            <View style={styles.currencyRow}>
              {CURRENCIES.map((c) => {
                const isSelected = draft.currency === c;
                return (
                  <Pressable
                    key={c}
                    style={[styles.currencyPill, isSelected && styles.currencyPillActive]}
                    onPress={() => draft.update({ currency: c })}
                  >
                    <Text style={[styles.currencyText, isSelected && styles.currencyTextActive]}>
                      {c}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Button
              title="Apply Budget"
              onPress={() => {
                if (Number(budgetVal) > 0) {
                  draft.update({ budget: budgetVal });
                }
                setShowBudgetModal(false);
              }}
              style={{ marginTop: spacing.lg }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 100,
  },
  title: {
    ...typography.title,
    fontSize: 26,
    color: colors.navy,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  cardsList: {
    gap: spacing.md,
  },
  fieldCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#E8EDF3',
    ...shadows.card,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  fieldTexts: {
    flex: 1,
  },
  fieldLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  fieldValue: {
    ...typography.body,
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
    marginTop: 2,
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 30, 54, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalTitle: {
    ...typography.heading,
    fontSize: 18,
    color: colors.navy,
  },
  modalSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    marginBottom: spacing.md,
  },
  modalSearchInput: {
    flex: 1,
    ...typography.body,
    fontSize: 14,
    color: colors.navy,
    padding: 0,
  },
  cityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cityOptionText: {
    ...typography.body,
    fontSize: 15,
    fontWeight: '500',
    color: colors.navy,
  },
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stepperLabel: {
    ...typography.body,
    fontWeight: '600',
    color: colors.navy,
  },
  stepperSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepperBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    ...typography.heading,
    fontSize: 16,
    color: colors.navy,
    minWidth: 20,
    textAlign: 'center',
  },
  budgetInput: {
    backgroundColor: '#F1F5F9',
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 18,
    fontWeight: '600',
    color: colors.navy,
    marginTop: spacing.xs,
  },
  currencyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  currencyPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: '#F1F5F9',
  },
  currencyPillActive: {
    backgroundColor: colors.navy,
  },
  currencyText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.navy,
  },
  currencyTextActive: {
    color: colors.textInverse,
  },
});
