import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useAuth } from '../store/auth';

export default function RootLayout() {
  const hydrate = useAuth((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return <Stack screenOptions={{ headerShown: false }} />;
}
