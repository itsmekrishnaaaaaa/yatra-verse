import { places } from '../mock/places';
import { Place } from '../types';

export async function searchPlaces(query: string): Promise<Place[]> {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return places
    .filter((p) => p.name.toLowerCase().includes(q) || p.country.toLowerCase().includes(q))
    .slice(0, 8);
}
