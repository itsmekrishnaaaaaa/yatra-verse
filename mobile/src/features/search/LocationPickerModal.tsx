import { useEffect, useState, type ComponentProps } from 'react';
import { Modal, View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import { resolveCity, type CitySuggestion } from '../../services/locationService';
import type { Place } from '../../types';
import { useLocationSearch } from './useLocationSearch';
import { LocationResults } from './LocationResults';

type Props = {
  visible: boolean;
  title: string;
  placeholder: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  /** Shown before the user types. */
  quickPicks: Place[];
  onClose: () => void;
  onPick: (place: Place) => void;
};

export function LocationPickerModal({ visible, title, placeholder, icon, quickPicks, onClose, onPick }: Props) {
  const [query, setQuery] = useState('');
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [selectError, setSelectError] = useState<string | null>(null);
  const search = useLocationSearch(query);

  useEffect(() => {
    if (!visible) {
      setQuery('');
      setSelectingId(null);
      setSelectError(null);
    }
  }, [visible]);

  const pick = (place: Place) => {
    onPick(place);
    onClose();
  };

  const choose = async (city: CitySuggestion) => {
    setSelectingId(city.placeId);
    setSelectError(null);
    try {
      pick(await resolveCity(city));
    } catch (err) {
      setSelectError(err instanceof Error ? err.message : `Couldn't select ${city.name}.`);
      setSelectingId(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close">
              <Ionicons name="close" size={24} color={colors.navy} />
            </Pressable>
          </View>

          <View style={styles.searchBox}>
            <Ionicons name={icon} size={18} color={colors.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder={placeholder}
              placeholderTextColor="#94A3B8"
              value={query}
              onChangeText={setQuery}
              autoFocus
              autoCorrect={false}
            />
          </View>

          <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
            {selectError ? <Text style={styles.selectError}>{selectError}</Text> : null}
            {search.active ? (
              <LocationResults {...search} selectingId={selectingId} onSelect={choose} />
            ) : (
              <>
                <Text style={styles.sectionLabel}>Popular</Text>
                {quickPicks.map((place) => (
                  <Pressable key={place.id} style={styles.option} onPress={() => pick(place)}>
                    <Ionicons name={icon} size={18} color={colors.teal} />
                    <Text style={styles.optionText}>
                      {place.name}, {place.country}
                    </Text>
                  </Pressable>
                ))}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 30, 54, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  sheet: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: { ...typography.heading, fontSize: 18, color: colors.navy, flex: 1 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    marginBottom: spacing.md,
  },
  input: { flex: 1, ...typography.body, fontSize: 14, color: colors.navy, padding: 0 },
  list: { maxHeight: 320 },
  sectionLabel: { ...typography.caption, fontSize: 12, fontWeight: '600', marginBottom: 4 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionText: { ...typography.body, fontSize: 15, fontWeight: '500', color: colors.navy },
  selectError: { ...typography.body, fontSize: 13, color: colors.danger, marginBottom: spacing.sm },
});
