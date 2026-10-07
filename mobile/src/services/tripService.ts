import type { Trip, UpcomingTrip } from '../types';
import { useTripDraft } from '../store/tripDraft';
import { apiDelete, apiGet, apiPost } from './api';

// Gemini plus place lookups usually takes 20-40 seconds.
const PLAN_TIMEOUT_MS = 120_000;

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Asks the backend's AI planner for a plan built from the create-trip draft. */
export async function planTrip(): Promise<Trip> {
  const d = useTripDraft.getState();
  if (!d.destination || !d.origin) throw new Error('Choose where you are going and travelling from.');
  if (!d.startDate || !d.endDate) throw new Error('Choose your travel dates.');

  const place = (p: NonNullable<typeof d.destination>) => ({
    // Quick-pick cities use short local slugs; Google place ids are long.
    ...(p.id.length > 20 ? { placeId: p.id } : {}),
    name: p.name,
    country: p.country,
    lat: p.lat,
    lng: p.lng,
  });

  return apiPost<Trip>(
    '/api/trips/plan',
    {
      destination: place(d.destination),
      origin: place(d.origin),
      startDate: toIsoDate(d.startDate),
      endDate: toIsoDate(d.endDate),
      adults: d.adults,
      children: d.children,
      budget: Number(d.budget) || 0,
      currency: d.currency,
      preferences: {
        interests: d.interests,
        accommodation: d.accommodation,
        food: d.food,
        activityLevel: d.activityLevel,
        travelStyles: d.travelStyles,
        transport: d.transport,
        spending: d.spending,
        notes: d.notes,
      },
    },
    PLAN_TIMEOUT_MS,
  );
}

/** Saves a freshly planned trip (by its draft id) to the signed-in account. */
export function saveTripToAccount(tripId: string): Promise<Trip> {
  return apiPost<Trip>('/api/trips', { draftId: tripId });
}

export function listMyTrips(): Promise<UpcomingTrip[]> {
  return apiGet<UpcomingTrip[]>('/api/trips');
}

export function fetchTrip(id: string): Promise<Trip> {
  return apiGet<Trip>(`/api/trips/${encodeURIComponent(id)}`);
}

export function deleteTripFromAccount(id: string): Promise<void> {
  return apiDelete(`/api/trips/${encodeURIComponent(id)}`);
}
