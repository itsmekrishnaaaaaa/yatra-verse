import { type Accommodation, type Poi } from './trip';
import { type Region } from './region';

/**
 * Everything the planner needs to know about a destination. In the mock phase
 * this is authored by hand; once the Places and accommodation APIs are wired
 * up, the same shape is filled from live responses and nothing downstream
 * changes.
 */
export type CityContent = {
  id: string;
  name: string;
  country: string;
  region: Region;
  airportName?: string;
  centre: { lat: number; lng: number };
  /** Attractions and restaurants. Restaurants use category 'restaurant'. */
  pois: Poi[];
  hotels: Accommodation[];
  /** Fallback tint used when no photo is available for this destination. */
  coverColor: string;
  /** Key into the local imagery catalogue. */
  imageKey?: string;
  /**
   * True when the places are generated placeholders rather than real API data.
   * The UI must label these clearly instead of presenting them as facts.
   */
  placeholder?: boolean;
};

export function activitiesOf(city: CityContent): Poi[] {
  return city.pois.filter((poi) => poi.category !== 'restaurant');
}

export function restaurantsOf(city: CityContent): Poi[] {
  return city.pois.filter((poi) => poi.category === 'restaurant');
}
