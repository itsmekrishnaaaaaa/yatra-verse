import { type ItineraryDay, type Poi, type PreferenceSnapshot } from '../../types/trip';
import { addDays } from '../../utils/dates';
import { type AreaGroup, type Coordinates, groupByArea, orderGroupsFrom, orderPoisWithinArea } from './grouping';
import { rankPois, stopsPerDay } from './scoring';
import { type DayPlanInput, type MealSlot, scheduleDay } from './scheduler';

export type ItineraryInput = {
  cityName: string;
  startDate: Date;
  dayCount: number;
  pois: Poi[];
  restaurants: Poi[];
  preferences: PreferenceSnapshot;
  transportMode: string;
  hotel: Coordinates & { name: string; area: string };
  airportName?: string;
  /** How much one meal is expected to cost, already formatted for display. */
  mealNote: string;
  activityCostFor: (poi: Poi) => number;
  /** 0-based index of the day the traveller lands. */
  arrivalDayIndex: number;
};

export type ItineraryResult = {
  days: ItineraryDay[];
  /** Every place the itinerary actually visits, for the budget's activity line. */
  selectedPois: Poi[];
};

const DAY_START_MINUTES: Record<string, number> = {
  relaxed: 10 * 60,
  balanced: 9 * 60,
  packed: 8 * 60 + 30,
};

const DEFAULT_DAY_START = 9 * 60;

export function buildItinerary(input: ItineraryInput): ItineraryResult {
  const activities = rankPois(
    input.pois.filter((poi) => poi.category !== 'restaurant'),
    input.preferences,
  );

  const perDay = stopsPerDay(input.preferences);
  const groups = orderGroupsFrom(groupByArea(activities), input.hotel);
  const allocation = allocateDays(groups, input.dayCount, perDay, input.arrivalDayIndex);

  const usedRestaurants = new Set<string>();
  const startMinutes = input.preferences.travelStyles.reduce((earliest, style) => {
    const value = DAY_START_MINUTES[style];
    return value !== undefined ? Math.min(earliest, value) : earliest;
  }, DEFAULT_DAY_START);

  let cursorPoint: Coordinates = input.hotel;
  const days: ItineraryDay[] = [];
  const selectedPois: Poi[] = [];

  for (let index = 0; index < input.dayCount; index += 1) {
    const dayPois = allocation[index];
    const date = addDays(input.startDate, index);
    const isArrival = index === input.arrivalDayIndex;

    const ordered = orderPoisWithinArea(dayPois, cursorPoint);
    selectedPois.push(...ordered);

    const centre = centreOf(ordered, input.hotel);
    const lunch = pickRestaurant(centre, input.restaurants, usedRestaurants, input.mealNote);
    const dinner = pickRestaurant(centre, input.restaurants, usedRestaurants, input.mealNote);

    const plan: DayPlanInput = {
      dayIndex: index + 1,
      date,
      area: ordered[0]?.area ?? 'Free day',
      activities: ordered,
      lunch,
      dinner,
      startPoint: isArrival ? input.hotel : cursorPoint,
      transportMode: input.transportMode,
      startMinutes,
      arrival: isArrival
        ? {
            airportName: input.airportName,
            hotelName: input.hotel.name,
            hotel: input.hotel,
            hotelArea: input.hotel.area,
          }
        : null,
      activityCostFor: input.activityCostFor,
    };

    days.push(scheduleDay(plan));

    const last = ordered[ordered.length - 1];
    if (last) cursorPoint = last;
  }

  return { days, selectedPois };
}

/**
 * Walks the neighbourhoods in their optimised order and fills each day up to
 * its capacity. Because the source list is already grouped by area, a day
 * ends up containing places that sit near each other.
 */
function allocateDays(
  groups: AreaGroup[],
  dayCount: number,
  perDay: number,
  arrivalDayIndex: number,
): Poi[][] {
  const allocation: Poi[][] = Array.from({ length: dayCount }, () => []);
  const capacities = allocation.map((_, index) =>
    index === arrivalDayIndex ? Math.max(1, Math.ceil(perDay / 2)) : perDay,
  );

  const queue = groups.flatMap((group) => group.pois);
  let day = 0;

  for (const poi of queue) {
    while (day < dayCount && allocation[day].length >= capacities[day]) day += 1;
    if (day >= dayCount) break;
    allocation[day].push(poi);
  }

  return allocation;
}

function centreOf(pois: Poi[], fallback: Coordinates): Coordinates {
  if (pois.length === 0) return fallback;
  return {
    lat: pois.reduce((s, p) => s + p.lat, 0) / pois.length,
    lng: pois.reduce((s, p) => s + p.lng, 0) / pois.length,
  };
}

/** Nearest restaurant to the day's centre, avoiding repeats where possible. */
function pickRestaurant(
  centre: Coordinates,
  restaurants: Poi[],
  used: Set<string>,
  note: string,
): MealSlot | null {
  if (restaurants.length === 0) return null;

  const distance = (poi: Poi) =>
    Math.hypot(poi.lat - centre.lat, poi.lng - centre.lng);

  const fresh = restaurants.filter((r) => !used.has(r.id));
  const pool = fresh.length > 0 ? fresh : restaurants;
  const best = pool.reduce((closest, candidate) =>
    distance(candidate) < distance(closest) ? candidate : closest,
  );

  used.add(best.id);
  return { poi: best, note };
}
