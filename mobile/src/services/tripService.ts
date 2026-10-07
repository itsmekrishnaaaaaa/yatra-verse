import { Trip } from '../types';
import { sampleTrip } from '../mock/trip';
import { useTripDraft } from '../store/tripDraft';

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getSampleTrip(): Trip {
  const d = useTripDraft.getState();
  return {
    ...sampleTrip,
    id: `trip-${Date.now()}`,
    destinationName: d.destination?.name ?? sampleTrip.destinationName,
    destinationCountry: d.destination?.country ?? sampleTrip.destinationCountry,
    originName: d.origin?.name ?? sampleTrip.originName,
    travellers: { adults: d.adults || 2, children: d.children },
  };
}

/** UI-phase generator: returns the sample Tokyo trip, renamed from the draft. */
export async function generateTrip(): Promise<Trip> {
  await wait(2400);
  return getSampleTrip();
}
