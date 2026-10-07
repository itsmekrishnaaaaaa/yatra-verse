import { useRouter } from 'expo-router';
import { useTripPlan } from '../../store/tripPlan';
import { sampleTrip } from '../../mock/trip';

export function useCurrentTrip() {
  const router = useRouter();
  const current = useTripPlan((s) => s.current);
  const trip = current ?? sampleTrip;

  return {
    trip,
    goHome: () => router.replace('/home' as never),
  };
}
