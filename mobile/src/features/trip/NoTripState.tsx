import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';
import { Button } from '../../components/ui/Button';
import { useTripDraft } from '../../store/tripDraft';

/** Shown by trip screens when no trip is open. */
export function NoTripState() {
  const router = useRouter();

  return (
    <View style={styles.wrap}>
      <Ionicons name="map-outline" size={40} color={colors.textSecondary} />
      <Text style={styles.title}>No trip open</Text>
      <Text style={styles.body}>Search for a destination and Yatra Verse will plan it for you.</Text>
      <Button
        title="Plan a Trip"
        onPress={() => {
          useTripDraft.getState().reset();
          router.replace('/search');
        }}
        style={styles.button}
      />
      <Button title="Go Home" variant="ghost" onPress={() => router.replace('/home')} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  title: { ...typography.heading, fontSize: 18 },
  body: { ...typography.body, color: colors.textSecondary, textAlign: 'center', fontSize: 14 },
  button: { marginTop: spacing.md, alignSelf: 'stretch' },
});
