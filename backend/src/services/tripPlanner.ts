import { randomUUID } from 'node:crypto';
import {
  type Accommodation,
  type BudgetOptionId,
  type PreferenceSnapshot,
  type Trip,
} from '../../../shared/types';
import { activitiesOf, restaurantsOf } from '../../../shared/types/city';
import { ACCOMMODATION_NIGHTLY_AUD, FOOD_DAILY_AUD } from '../../../shared/config/pricing';
import { foodLabel } from '../../../shared/config/preferenceOptions';
import { daysBetween, fromIsoDate, nightsBetween, toIsoDate } from '../../../shared/utils/dates';
import { activityTierAud } from '../../../shared/engine/budget/costs';
import { buildBudget } from '../../../shared/engine/budget/budgetEngine';
import { buildItinerary } from '../../../shared/engine/itinerary/itineraryEngine';
import { getCityContent } from './destinationService';
import { HttpError } from '../middleware/errorHandler';

export type GenerateTripInput = {
  destinationId: string;
  originId: string;
  startDate: string;
  endDate: string;
  adults: number;
  children: number;
  budget: number;
  currency: string;
  preferences: PreferenceSnapshot;
  chosenHotelId?: string;
  appliedOptions?: BudgetOptionId[];
};

export async function generateTrip(input: GenerateTripInput): Promise<Trip> {
  if (input.originId === input.destinationId) {
    throw new HttpError(400, 'Origin and destination must be different cities', 'SAME_CITY');
  }

  const start = fromIsoDate(input.startDate);
  const end = fromIsoDate(input.endDate);
  const dayCount = daysBetween(start, end);
  const nights = nightsBetween(start, end);

  if (dayCount < 2 || nights < 1) {
    throw new HttpError(400, 'A trip needs at least one night', 'DATES_TOO_SHORT');
  }
  if (dayCount > 21) {
    throw new HttpError(400, 'This version plans trips of up to 21 days', 'DATES_TOO_LONG');
  }

  const [destination, origin] = await Promise.all([
    getCityContent(input.destinationId),
    getCityContent(input.originId),
  ]);

  const hotels = withBudgetFit(destination.hotels, input.preferences.accommodation);
  const chosen = pickHotel(hotels, input.chosenHotelId);
  const cheaper = cheaperThan(hotels, chosen);

  const hotelAnchor = chosen
    ? { lat: chosen.lat, lng: chosen.lng, name: chosen.name, area: chosen.area }
    : {
        lat: destination.centre.lat,
        lng: destination.centre.lng,
        name: 'City centre',
        area: 'Centre',
      };

  const mealNote = `${foodLabel(input.preferences.food)} meal (estimate)`;
  const dailyFood = FOOD_DAILY_AUD[input.preferences.food] ?? FOOD_DAILY_AUD.mixed;

  const itinerary = buildItinerary({
    cityName: destination.name,
    startDate: start,
    dayCount,
    pois: activitiesOf(destination),
    restaurants: restaurantsOf(destination),
    preferences: input.preferences,
    transportMode: input.preferences.transport,
    hotel: hotelAnchor,
    airportName: destination.airportName,
    mealNote: dailyFood ? mealNote : 'Meal (estimate)',
    activityCostFor: (poi) => activityTierAud(poi.priceTier),
    arrivalDayIndex: 0,
  });

  const activityPerPersonAud = itinerary.selectedPois.reduce(
    (sum, poi) => sum + activityTierAud(poi.priceTier),
    0,
  );

  const budget = buildBudget({
    currency: input.currency,
    total: input.budget,
    originRegion: origin.region,
    destinationRegion: destination.region,
    travellers: input.adults + input.children,
    days: dayCount,
    nights,
    preferences: input.preferences,
    appliedOptions: input.appliedOptions ?? [],
    activityPerPersonAud,
    chosenHotelNightlyAud: chosen?.nightlyRate,
    cheaperHotelNightlyAud: cheaper?.nightlyRate,
  });

  return {
    id: randomUUID(),
    destinationId: destination.id,
    destinationName: destination.name,
    destinationCountry: destination.country,
    originName: origin.name,
    startDate: toIsoDate(start),
    endDate: toIsoDate(end),
    travellers: { adults: input.adults, children: input.children },
    preferences: input.preferences,
    createdAt: new Date().toISOString(),
    status: 'planned',
    accommodation: chosen,
    accommodationOptions: hotels,
    days: itinerary.days,
    budget,
    coverColor: destination.coverColor,
  };
}

function withBudgetFit(hotels: Accommodation[], tier: string): Accommodation[] {
  if (hotels.length === 0) return hotels;
  const expected = ACCOMMODATION_NIGHTLY_AUD[tier] ?? ACCOMMODATION_NIGHTLY_AUD.comfort;
  let bestId = hotels[0].id;
  let bestDiff = Number.POSITIVE_INFINITY;
  for (const hotel of hotels) {
    const diff = Math.abs(hotel.nightlyRate - expected);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestId = hotel.id;
    }
  }
  return hotels.map((hotel) =>
    hotel.id === bestId && !hotel.labels.includes('Best budget fit')
      ? { ...hotel, labels: ['Best budget fit', ...hotel.labels] }
      : hotel,
  );
}

function pickHotel(hotels: Accommodation[], chosenId?: string): Accommodation | null {
  if (hotels.length === 0) return null;
  if (chosenId) {
    return hotels.find((h) => h.id === chosenId) ?? hotels[0];
  }
  return hotels.find((h) => h.labels.includes('Best budget fit')) ?? hotels[0];
}

function cheaperThan(hotels: Accommodation[], chosen: Accommodation | null): Accommodation | null {
  if (!chosen || hotels.length < 2) return null;
  const cheaper = hotels
    .filter((h) => h.id !== chosen.id && h.nightlyRate < chosen.nightlyRate)
    .sort((a, b) => a.nightlyRate - b.nightlyRate)[0];
  return cheaper ?? null;
}
