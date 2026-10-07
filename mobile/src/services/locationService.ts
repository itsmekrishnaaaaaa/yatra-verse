import { apiGet } from './api';
import type { Place } from '../types';

/** A city suggestion from Google Places autocomplete (no coordinates yet). */
export type CitySuggestion = {
  placeId: string;
  name: string;
  /** e.g. "Japan" or "NSW, Australia". */
  region: string;
};

type MapPlace = {
  placeId: string;
  name: string;
  address: string;
  location: { lat: number; lng: number };
};

export const MIN_QUERY_LENGTH = 2;

export function searchCities(query: string): Promise<CitySuggestion[]> {
  return apiGet<CitySuggestion[]>(`/api/maps/autocomplete?q=${encodeURIComponent(query.trim())}`);
}

/** Looks up coordinates for a suggestion and returns it as a trip `Place`. */
export async function resolveCity(city: CitySuggestion): Promise<Place> {
  const label = city.region ? `${city.name}, ${city.region}` : city.name;
  const match = await apiGet<MapPlace>(`/api/maps/geocode?q=${encodeURIComponent(label)}`);
  const country = city.region.split(',').pop()?.trim() || city.name;
  return {
    id: city.placeId,
    name: city.name,
    country,
    lat: match.location.lat,
    lng: match.location.lng,
  };
}
