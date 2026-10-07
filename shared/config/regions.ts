import { type Region } from '../types/region';

// A rough country -> region map. Once the Places API is wired up we will get
// a country component and a real location from the API instead of guessing
// from a string, but the mapping shape stays the same.
const COUNTRY_REGION: Record<string, Region> = {
  australia: 'oceania',
  'new zealand': 'oceania',
  fiji: 'oceania',
  japan: 'east-asia',
  china: 'east-asia',
  'south korea': 'east-asia',
  taiwan: 'east-asia',
  singapore: 'southeast-asia',
  thailand: 'southeast-asia',
  indonesia: 'southeast-asia',
  vietnam: 'southeast-asia',
  malaysia: 'southeast-asia',
  philippines: 'southeast-asia',
  cambodia: 'southeast-asia',
  india: 'south-asia',
  nepal: 'south-asia',
  'sri lanka': 'south-asia',
  pakistan: 'south-asia',
  bangladesh: 'south-asia',
  'united arab emirates': 'middle-east',
  qatar: 'middle-east',
  turkey: 'middle-east',
  'saudi arabia': 'middle-east',
  'united kingdom': 'europe',
  france: 'europe',
  italy: 'europe',
  spain: 'europe',
  portugal: 'europe',
  germany: 'europe',
  netherlands: 'europe',
  greece: 'europe',
  switzerland: 'europe',
  austria: 'europe',
  ireland: 'europe',
  sweden: 'europe',
  norway: 'europe',
  denmark: 'europe',
  czechia: 'europe',
  hungary: 'europe',
  croatia: 'europe',
  'united states': 'north-america',
  usa: 'north-america',
  canada: 'north-america',
  mexico: 'north-america',
  brazil: 'south-america',
  argentina: 'south-america',
  chile: 'south-america',
  peru: 'south-america',
  colombia: 'south-america',
  kenya: 'africa',
  'south africa': 'africa',
  morocco: 'africa',
  egypt: 'africa',
  tanzania: 'africa',
};

export function regionForCountry(country: string): Region {
  return COUNTRY_REGION[country.trim().toLowerCase()] ?? 'unknown';
}

// Approximate air-travel hubs per region. Used only to estimate distance for
// a first-pass travel cost, which a flight API replaces later.
export const REGION_HUB: Record<Region, { lat: number; lng: number }> = {
  oceania: { lat: -33.87, lng: 151.21 },
  'southeast-asia': { lat: 1.35, lng: 103.82 },
  'east-asia': { lat: 35.68, lng: 139.69 },
  'south-asia': { lat: 28.61, lng: 77.21 },
  'middle-east': { lat: 25.2, lng: 55.27 },
  europe: { lat: 50.11, lng: 8.68 },
  'north-america': { lat: 34.05, lng: -118.24 },
  'south-america': { lat: -23.55, lng: -46.63 },
  africa: { lat: -1.29, lng: 36.82 },
  unknown: { lat: 20, lng: 30 },
};

const EARTH_RADIUS_KM = 6371;

/** Great-circle distance in km between two coordinates. */
export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}
