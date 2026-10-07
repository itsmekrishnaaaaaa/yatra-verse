import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme';
import { Place } from '../../types';
import { searchPlaces } from '../../services/placesService';
import { StepHeading } from './StepHeading';

type Props = {
  title: string;
  subtitle: string;
  placeholder: string;
  value: Place | null;
  onSelect: (place: Place) => void;
  error?: string;
};

export function PlaceStep({ title, subtitle, placeholder, value, onSelect, error }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let cancelled = false; // ignore results from outdated searches
    setSearching(true);
    searchPlaces(query)
      .then((r) => !cancelled && setResults(r))
      .finally(() => !cancelled && setSearching(false));
    return () => {
      cancelled = true;
    };
  }, [query]);

  const hasQuery = query.trim().length >= 2;

  return (
    <View>
      <StepHeading title={title} subtitle={subtitle} />

      <View style={styles.inputWrap}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          autoCorrect={false}
        />
        {searching && <ActivityIndicator size="small" color={colors.blue} />}
      </View>

      {value && !hasQuery && (
        <View style={styles.selected}>
          <Ionicons name="checkmark-circle" size={22} color={colors.teal} />
          <Text style={styles.selectedText}>
            {value.name}, {value.country}
          </Text>
        </View>
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      {hasQuery && !searching && results.length === 0 && (
        <Text style={styles.empty}>No places found. Try another spelling.</Text>
      )}

      {hasQuery &&
        results.map((place) => (
          <Pressable
            key={place.id}
            style={styles.result}
            onPress={() => {
              onSelect(place);
              setQuery('');
            }}
          >
            <Ionicons name="location-outline" size={20} color={colors.blue} />
            <View>
              <Text style={styles.resultName}>{place.name}</Text>
              <Text style={styles.resultCountry}>{place.country}</Text>
            </View>
          </Pressable>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
  },
  input: { flex: 1, ...typography.body, color: colors.navy, paddingVertical: spacing.md },
  selected: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.teal,
  },
  selectedText: { ...typography.body, color: colors.navy, fontWeight: '600' },
  error: { ...typography.caption, color: colors.danger, marginTop: spacing.sm },
  empty: { ...typography.body, color: colors.textSecondary, marginTop: spacing.md },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resultName: { ...typography.body, color: colors.navy, fontWeight: '600' },
  resultCountry: { ...typography.caption, color: colors.textSecondary },
});