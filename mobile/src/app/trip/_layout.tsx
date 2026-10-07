import { View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { TripTabs } from '../../components/trip/TripTabs';

export default function TripLayout() {
  return (
    <View style={styles.wrap}>
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
      <TripTabs />
    </View>
  );
}

const styles = StyleSheet.create({
  // Capped width keeps the trip screens readable on desktop web and stops
  // rows from overflowing the window.
  wrap: { flex: 1, width: '100%', maxWidth: 760, alignSelf: 'center', overflow: 'hidden' },
});
