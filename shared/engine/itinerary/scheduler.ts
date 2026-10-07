import { type ItineraryDay, type ItineraryItem, type Poi } from '../../types/trip';
import { haversineKm } from '../../config/regions';
import { minutesToClock } from '../../utils/time';
import { toIsoDate } from '../../utils/dates';
import { type Coordinates } from './grouping';
import { travelMinutes } from './travel';

export type MealSlot = { poi: Poi; note: string };

export type ArrivalPlan = {
  airportName?: string;
  hotelName: string;
  hotel: Coordinates;
  hotelArea: string;
};

export type DayPlanInput = {
  dayIndex: number;
  date: Date;
  area: string;
  activities: Poi[];
  lunch: MealSlot | null;
  dinner: MealSlot | null;
  startPoint: Coordinates;
  transportMode: string;
  startMinutes: number;
  arrival: ArrivalPlan | null;
  activityCostFor: (poi: Poi) => number;
};

const LUNCH_WINDOW_START = 11 * 60 + 30; // 11:30
const DINNER_EARLIEST = 18 * 60 + 30; // 18:30
const LUNCH_MINUTES = 60;
const DINNER_MINUTES = 75;
const AIRPORT_TRANSFER_MINUTES = 50; // replaced by a real transfer time later
const ARRIVAL_MINUTES = 45;
const CHECK_IN_MINUTES = 45;

/**
 * Turns one day's chosen places into a timeline. Travel time is inserted
 * between stops, opening hours are respected, and meals land in sensible
 * windows rather than being sprinkled at random.
 */
export function scheduleDay(input: DayPlanInput): ItineraryDay {
  const items: ItineraryItem[] = [];
  let cursor = input.startMinutes;
  let point = input.startPoint;
  let sequence = 0;

  const push = (item: Omit<ItineraryItem, 'id'>) => {
    sequence += 1;
    items.push({ id: `${toIsoDate(input.date)}-${sequence}`, ...item });
  };

  const moveTo = (target: Coordinates) => {
    cursor += travelMinutes(input.transportMode, haversineKm(point, target));
    point = target;
  };

  const placeMeal = (slot: MealSlot, title: string, minutes: number, earliest: number) => {
    moveTo(slot.poi);
    cursor = Math.max(cursor, earliest);
    push({
      kind: 'meal',
      title,
      subtitle: slot.note,
      startTime: minutesToClock(cursor),
      endTime: minutesToClock(cursor + minutes),
      area: slot.poi.area,
      place: { name: slot.poi.name, lat: slot.poi.lat, lng: slot.poi.lng },
      // Meals are covered by the food line of the budget, not the activities line.
      estimatedCost: 0,
    });
    cursor += minutes;
  };

  if (input.arrival) {
    const { airportName, hotelName, hotel, hotelArea } = input.arrival;
    push({
      kind: 'transport',
      title: airportName ? `Arrive at ${airportName}` : 'Arrive in the city',
      subtitle: 'Clear immigration and meet your transfer',
      startTime: minutesToClock(cursor),
      endTime: minutesToClock(cursor + ARRIVAL_MINUTES),
      area: 'Arrival',
      estimatedCost: 0,
    });
    cursor += ARRIVAL_MINUTES;
    moveTo(hotel);
    cursor += AIRPORT_TRANSFER_MINUTES;
    push({
      kind: 'transport',
      title: `Check in at ${hotelName}`,
      subtitle: 'Drop your bags and freshen up',
      startTime: minutesToClock(cursor),
      endTime: minutesToClock(cursor + CHECK_IN_MINUTES),
      area: hotelArea,
      place: { name: hotelName, lat: hotel.lat, lng: hotel.lng },
      estimatedCost: 0,
    });
    cursor += CHECK_IN_MINUTES;
  }

  let lunchPlaced = false;

  for (const poi of input.activities) {
    if (!lunchPlaced && input.lunch && cursor >= LUNCH_WINDOW_START) {
      placeMeal(input.lunch, 'Lunch', LUNCH_MINUTES, LUNCH_WINDOW_START);
      lunchPlaced = true;
    }

    moveTo(poi);
    // Wait for the place to open rather than turning up to a closed door.
    cursor = Math.max(cursor, poi.openHour * 60);

    const closingTime = poi.closeHour * 60;
    const duration = Math.min(poi.visitMinutes, Math.max(30, closingTime - cursor));

    push({
      kind: 'activity',
      title: poi.name,
      subtitle: `${poi.area} · ${duration} min`,
      startTime: minutesToClock(cursor),
      endTime: minutesToClock(cursor + duration),
      area: poi.area,
      place: { name: poi.name, lat: poi.lat, lng: poi.lng },
      estimatedCost: input.activityCostFor(poi),
    });
    cursor += duration;

    if (!lunchPlaced && input.lunch && cursor >= LUNCH_WINDOW_START) {
      placeMeal(input.lunch, 'Lunch', LUNCH_MINUTES, LUNCH_WINDOW_START);
      lunchPlaced = true;
    }
  }

  if (!lunchPlaced && input.lunch) {
    placeMeal(input.lunch, 'Lunch', LUNCH_MINUTES, LUNCH_WINDOW_START);
  }

  if (input.dinner) {
    placeMeal(input.dinner, 'Dinner', DINNER_MINUTES, DINNER_EARLIEST);
  }

  return {
    id: `day-${input.dayIndex}-${toIsoDate(input.date)}`,
    index: input.dayIndex,
    date: toIsoDate(input.date),
    area: input.area,
    summary: input.arrival ? `Arrival & ${input.area}` : `${input.area}`,
    items,
  };
}
