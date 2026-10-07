import { useTripPlan } from '../../store/tripPlan';

/** The trip being viewed, or null when none is open (e.g. after a web refresh). */
export function useCurrentTrip() {
  const trip = useTripPlan((s) => s.current);
  return { trip };
}
