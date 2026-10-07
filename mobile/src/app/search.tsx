import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { useLocationSearch } from '../features/search/useLocationSearch';
import { LocationResults } from '../features/search/LocationResults';
import { resolveCity, type CitySuggestion } from '../services/locationService';
import { useTripDraft } from '../store/tripDraft';

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [selectError, setSelectError] = useState<string | null>(null);
  const search = useLocationSearch(query);

  const choose = async (city: CitySuggestion) => {
    setSelectingId(city.placeId);
    setSelectError(null);
    try {
      const destination = await resolveCity(city);
      const draft = useTripDraft.getState();
      draft.reset();
      draft.update({ destination });
      router.replace('/create-trip');
    } catch (err) {
      setSelectError(err instanceof Error ? err.message : `Couldn't open ${city.name}. Please try again.`);
      setSelectingId(null);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back} accessibilityLabel="Back">
          <Ionicons name="arrow-back" size={24} color={colors.navy} />
        </Pressable>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={colors.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="Where do you want to go?"
            placeholderTextColor="#94A3B8"
            value={query}
            onChangeText={setQuery}
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel="Search locations"
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.results, { paddingBottom: insets.bottom + spacing.lg }]}
        keyboardShouldPersistTaps="handled"
      >
        {selectError ? <Text style={styles.selectError}>{selectError}</Text> : null}
        <LocationResults
          {...search}
          selectingId={selectingId}
          onSelect={choose}
          idleHint="Search for a city or country to start planning."
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    height: 50,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadows.card,
  },
  input: { flex: 1, ...typography.body, fontSize: 15, color: colors.navy, height: '100%', padding: 0 },
  results: { paddingHorizontal: spacing.lg },
  selectError: { ...typography.body, fontSize: 13, color: colors.danger, marginBottom: spacing.sm },
});
