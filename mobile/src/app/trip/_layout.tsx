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
  wrap: { flex: 1 },
});
