/**
 * Reports which Google Maps Platform APIs the configured key can call.
 *   npx tsx scripts/mapsProbe.ts
 */
import 'dotenv/config';

const key = process.env.GOOGLE_MAPS_API_KEY;
if (!key) {
  console.error('GOOGLE_MAPS_API_KEY is not set');
  process.exit(1);
}

type Probe = { name: string; run: () => Promise<Response> };

const json = (fieldMask: string) => ({
  'Content-Type': 'application/json',
  'X-Goog-Api-Key': key,
  'X-Goog-FieldMask': fieldMask,
});

const probes: Probe[] = [
  {
    name: 'Places API (New) - Text Search',
    run: () =>
      fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: json('places.id,places.displayName,places.formattedAddress'),
        body: JSON.stringify({ textQuery: 'Senso-ji Temple Tokyo', maxResultCount: 1 }),
      }),
  },
  {
    name: 'Places API (New) - Autocomplete',
    run: () =>
      fetch('https://places.googleapis.com/v1/places:autocomplete', {
        method: 'POST',
        headers: json('suggestions.placePrediction.text'),
        body: JSON.stringify({ input: 'Kyot', includedPrimaryTypes: ['(cities)'] }),
      }),
  },
  {
    name: 'Geocoding API',
    run: () =>
      fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent('Shibuya, Tokyo')}&key=${key}`,
      ),
  },
  {
    name: 'Routes API - computeRoutes',
    run: () =>
      fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
        method: 'POST',
        headers: json('routes.duration,routes.distanceMeters'),
        body: JSON.stringify({
          origin: { location: { latLng: { latitude: 35.7148, longitude: 139.7967 } } },
          destination: { location: { latLng: { latitude: 35.6595, longitude: 139.7005 } } },
          travelMode: 'DRIVE',
        }),
      }),
  },
  {
    name: 'Directions API (legacy)',
    run: () =>
      fetch(
        `https://maps.googleapis.com/maps/api/directions/json?origin=Asakusa,Tokyo&destination=Shibuya,Tokyo&mode=transit&key=${key}`,
      ),
  },
  {
    name: 'Static Maps API',
    run: () => fetch(`https://maps.googleapis.com/maps/api/staticmap?center=Tokyo&zoom=11&size=200x200&key=${key}`),
  },
];

async function main() {
  for (const probe of probes) {
    try {
      const res = await probe.run();
      const type = res.headers.get('content-type') ?? '';
      let detail = '';
      if (type.includes('json')) {
        const body = (await res.json()) as {
          status?: string;
          error_message?: string;
          error?: { message?: string };
        };
        const legacyStatus = body.status;
        const ok = res.ok && (!legacyStatus || legacyStatus === 'OK');
        detail = ok
          ? JSON.stringify(body).slice(0, 160)
          : `${legacyStatus ?? ''} ${body.error_message ?? body.error?.message ?? ''}`.trim();
        console.log(`${ok ? 'OK  ' : 'FAIL'}  ${probe.name} [${res.status}] ${detail}`);
      } else {
        const ok = res.ok && type.startsWith('image/');
        if (!ok) detail = (await res.text()).slice(0, 200);
        console.log(`${ok ? 'OK  ' : 'FAIL'}  ${probe.name} [${res.status}] ${type} ${detail}`);
      }
    } catch (err) {
      console.log(`FAIL  ${probe.name} ${(err as Error).message}`);
    }
  }
}

main();
