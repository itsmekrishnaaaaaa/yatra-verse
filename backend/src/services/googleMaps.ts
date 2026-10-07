import { createHash } from 'node:crypto';
import { type Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { HttpError } from '../middleware/errorHandler';

// Uses Places API (New) and Routes API only. The current key has no billing
// account, so Geocoding, legacy Directions, Static Maps and Place Photos are
// unavailable; geocoding is done with Places Text Search instead.

const PLACES_URL = 'https://places.googleapis.com/v1';
const ROUTES_URL = 'https://routes.googleapis.com/directions/v2:computeRoutes';
const TIMEOUT_MS = 8000;

export type LatLng = { lat: number; lng: number };

export type CitySuggestion = {
  placeId: string;
  name: string;
  /** e.g. "Japan" or "NSW, Australia". */
  region: string;
};

export type MapPlace = {
  placeId: string;
  name: string;
  address: string;
  location: LatLng;
  rating: number | null;
  ratingCount: number | null;
  type: string | null;
  mapsUrl: string | null;
};

export type TravelMode = 'drive' | 'walk' | 'transit' | 'bicycle';

export type RouteResult = {
  mode: TravelMode;
  distanceMeters: number;
  durationSeconds: number;
  /** Google encoded polyline, for drawing the route on a map. */
  polyline: string | null;
};

function apiKey(): string {
  const key = env.maps.apiKey;
  if (!key) throw new HttpError(503, 'Google Maps is not configured on the server', 'MAPS_NOT_CONFIGURED');
  return key;
}

async function google<T>(url: string, body: unknown, fieldMask: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey(),
        'X-Goog-FieldMask': fieldMask,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(504, 'Google Maps did not respond in time', 'MAPS_TIMEOUT');
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    console.error(`[maps] ${res.status} ${url}: ${detail.slice(0, 300)}`);
    throw new HttpError(502, 'Google Maps request failed', 'MAPS_UPSTREAM');
  }
  return (await res.json()) as T;
}

/** Serves from trip_api_cache when fresh; otherwise calls `load` and stores the result. */
async function cached<T>(parts: unknown[], load: () => Promise<T>): Promise<T> {
  const cacheKey = createHash('sha256').update(JSON.stringify(parts)).digest('hex');
  const where = { provider_cacheKey: { provider: 'google-maps', cacheKey } };

  const hit = await prisma.tripApiCache.findUnique({ where });
  if (hit && hit.expiresAt > new Date()) return (hit.payload as { value: T }).value;

  const value = await load();
  // Wrapped so a null result (e.g. no route) can be cached too.
  const payload = { value } as unknown as Prisma.InputJsonValue;
  const expiresAt = new Date(Date.now() + env.cacheTtlSeconds * 1000);
  await prisma.tripApiCache.upsert({
    where,
    create: { provider: 'google-maps', cacheKey, payload, expiresAt },
    update: { payload, expiresAt },
  });
  return value;
}

type GooglePlace = {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
  rating?: number;
  userRatingCount?: number;
  primaryTypeDisplayName?: { text: string };
  googleMapsUri?: string;
};

const PLACE_FIELDS = [
  'id',
  'displayName',
  'formattedAddress',
  'location',
  'rating',
  'userRatingCount',
  'primaryTypeDisplayName',
  'googleMapsUri',
];

function toMapPlace(place: GooglePlace): MapPlace | null {
  if (!place.location) return null;
  return {
    placeId: place.id,
    name: place.displayName?.text ?? place.formattedAddress ?? 'Unnamed place',
    address: place.formattedAddress ?? '',
    location: { lat: place.location.latitude, lng: place.location.longitude },
    rating: place.rating ?? null,
    ratingCount: place.userRatingCount ?? null,
    type: place.primaryTypeDisplayName?.text ?? null,
    mapsUrl: place.googleMapsUri ?? null,
  };
}

export async function autocompleteCities(query: string): Promise<CitySuggestion[]> {
  const input = query.trim();
  return cached(['autocomplete-cities', input.toLowerCase()], async () => {
    const body = await google<{
      suggestions?: {
        placePrediction?: {
          placeId: string;
          structuredFormat?: { mainText?: { text: string }; secondaryText?: { text: string } };
          text?: { text: string };
        };
      }[];
    }>(
      `${PLACES_URL}/places:autocomplete`,
      { input, includedPrimaryTypes: ['(cities)'] },
      'suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat,suggestions.placePrediction.text',
    );

    return (body.suggestions ?? []).flatMap(({ placePrediction: p }) =>
      p
        ? [
            {
              placeId: p.placeId,
              name: p.structuredFormat?.mainText?.text ?? p.text?.text ?? '',
              region: p.structuredFormat?.secondaryText?.text ?? '',
            },
          ]
        : [],
    );
  });
}

export async function searchPlaces(
  query: string,
  near?: LatLng & { radiusMeters?: number },
  limit = 10,
): Promise<MapPlace[]> {
  const textQuery = query.trim();
  return cached(['search-places', textQuery.toLowerCase(), near ?? null, limit], async () => {
    const body = await google<{ places?: GooglePlace[] }>(
      `${PLACES_URL}/places:searchText`,
      {
        textQuery,
        maxResultCount: limit,
        ...(near
          ? {
              locationBias: {
                circle: {
                  center: { latitude: near.lat, longitude: near.lng },
                  radius: near.radiusMeters ?? 20_000,
                },
              },
            }
          : {}),
      },
      PLACE_FIELDS.map((field) => `places.${field}`).join(','),
    );
    return (body.places ?? []).map(toMapPlace).filter((place): place is MapPlace => place !== null);
  });
}

/** Best match for a free-text address or place name, or null. */
export async function geocode(query: string): Promise<MapPlace | null> {
  const [first] = await searchPlaces(query, undefined, 1);
  return first ?? null;
}

const GOOGLE_MODE: Record<TravelMode, string> = {
  drive: 'DRIVE',
  walk: 'WALK',
  transit: 'TRANSIT',
  bicycle: 'BICYCLE',
};

function waypoint(point: LatLng) {
  return { location: { latLng: { latitude: point.lat, longitude: point.lng } } };
}

/** Returns null when Google has no route for the mode (common for transit in some regions). */
export async function computeRoute(origin: LatLng, destination: LatLng, mode: TravelMode): Promise<RouteResult | null> {
  return cached(['route', origin, destination, mode], async () => {
    const body = await google<{
      routes?: { distanceMeters?: number; duration?: string; polyline?: { encodedPolyline?: string } }[];
    }>(
      ROUTES_URL,
      {
        origin: waypoint(origin),
        destination: waypoint(destination),
        travelMode: GOOGLE_MODE[mode],
      },
      'routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline',
    );

    const route = body.routes?.[0];
    if (!route?.duration) return null;
    return {
      mode,
      distanceMeters: route.distanceMeters ?? 0,
      durationSeconds: Number.parseInt(route.duration, 10),
      polyline: route.polyline?.encodedPolyline ?? null,
    };
  });
}
