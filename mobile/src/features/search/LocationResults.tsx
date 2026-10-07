import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme';
import type { CitySuggestion } from '../../services/locationService';

type Props = {
  results: CitySuggestion[];
  loading: boolean;
  error: string | null;
  /** True once the query is long enough to search. */
  active: boolean;
  /** placeId currently being resolved, shows a spinner on that row. */
  selectingId?: string | null;
  onSelect: (city: CitySuggestion) => void;
  idleHint?: string;
};

export function LocationResults({
  results,
  loading,
  error,
  active,
  selectingId,
  onSelect,
  idleHint = 'Type a city or country to search.',
}: Props) {
  if (!active) return <Text style={styles.message}>{idleHint}</Text>;

  if (error) {
    return (
      <View style={styles.errorRow}>
        <Ionicons name="cloud-offline-outline" size={18} color={colors.danger} />
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (loading && results.length === 0) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.navy} />
      </View>
    );
  }

  if (results.length === 0) return <Text style={styles.message}>No locations found. Try another spelling.</Text>;

  return (
    <View>
      {results.map((city) => {
        const selecting = selectingId === city.placeId;
        return (
          <Pressable
            key={city.placeId}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => onSelect(city)}
            disabled={Boolean(selectingId)}
            accessibilityRole="button"
            accessibilityLabel={`${city.name}, ${city.region}`}
          >
            <View style={styles.iconWrap}>
              <Ionicons name="location-outline" size={18} color={colors.teal} />
            </View>
            <View style={styles.texts}>
              <Text style={styles.name} numberOfLines={1}>
                {city.name}
              </Text>
              {city.region ? (
                <Text style={styles.region} numberOfLines={1}>
                  {city.region}
                </Text>
              ) : null}
            </View>
            {selecting ? (
              <ActivityIndicator size="small" color={colors.navy} />
            ) : (
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  message: { ...typography.caption, fontSize: 14, textAlign: 'center', paddingVertical: spacing.lg },
  loading: { paddingVertical: spacing.lg, alignItems: 'center' },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#FEF2F2',
    borderRadius: radius.md,
    padding: spacing.md,
  },
  errorText: { ...typography.body, fontSize: 13, color: '#B91C1C', flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  rowPressed: { opacity: 0.7 },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E6F6F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1 },
  name: { ...typography.body, fontWeight: '600', color: colors.navy },
  region: { ...typography.caption, fontSize: 12, marginTop: 1 },
});
