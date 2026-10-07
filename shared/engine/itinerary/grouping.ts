import { type Poi } from '../../types/trip';
import { haversineKm } from '../../config/regions';

export type Coordinates = { lat: number; lng: number };

export type AreaGroup = {
  area: string;
  pois: Poi[];
  centre: Coordinates;
};

/** Groups places by the neighbourhood they sit in, with an average centre. */
export function groupByArea(pois: Poi[]): AreaGroup[] {
  const buckets = new Map<string, Poi[]>();
  for (const poi of pois) {
    const list = buckets.get(poi.area);
    if (list) list.push(poi);
    else buckets.set(poi.area, [poi]);
  }

  return Array.from(buckets.entries()).map(([area, grouped]) => ({
    area,
    pois: grouped,
    centre: averagePoint(grouped),
  }));
}

function averagePoint(pois: Poi[]): Coordinates {
  const lat = pois.reduce((s, p) => s + p.lat, 0) / pois.length;
  const lng = pois.reduce((s, p) => s + p.lng, 0) / pois.length;
  return { lat, lng };
}

/**
 * Greedy nearest-neighbour ordering starting from the hotel. This is the step
 * that stops the itinerary bouncing across the city and back every day.
 */
export function orderGroupsFrom(groups: AreaGroup[], start: Coordinates): AreaGroup[] {
  const remaining = [...groups];
  const ordered: AreaGroup[] = [];
  let cursor = start;

  while (remaining.length > 0) {
    let bestIndex = 0;
    let bestDistance = Infinity;

    remaining.forEach((group, index) => {
      const distance = haversineKm(cursor, group.centre);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    });

    const [next] = remaining.splice(bestIndex, 1);
    ordered.push(next);
    cursor = next.centre;
  }

  return ordered;
}

/** Orders the stops inside one area so the walk is a simple path, not a zig-zag. */
export function orderPoisWithinArea(pois: Poi[], start: Coordinates): Poi[] {
  const remaining = [...pois];
  const ordered: Poi[] = [];
  let cursor = start;

  while (remaining.length > 0) {
    let bestIndex = 0;
    let bestDistance = Infinity;
    remaining.forEach((poi, index) => {
      const distance = haversineKm(cursor, poi);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    });
    const [next] = remaining.splice(bestIndex, 1);
    ordered.push(next);
    cursor = next;
  }

  return ordered;
}
