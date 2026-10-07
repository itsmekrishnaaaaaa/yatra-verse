import { type Region } from '../types/region';
import { REGION_HUB, haversineKm } from './regions';

// ---------------------------------------------------------------------------
// ESTIMATES ONLY.
// Everything in this file is a modelling assumption used to build a first-pass
// plan before any live pricing API is wired up. The UI must always label the
// resulting numbers as estimates. When the flight / accommodation partners are
// connected, these functions are replaced one at a time and the engines above
// them do not change.
// ---------------------------------------------------------------------------

// Indicative exchange rates, AUD as the base unit. Production uses an FX API.
const FX_PER_AUD: Record<string, number> = {
  AUD: 1,
  USD: 0.66,
  EUR: 0.61,
  GBP: 0.52,
  INR: 55,
  NPR: 88,
  JPY: 100,
  SGD: 0.88,
};

export function convertFromAud(amountAud: number, currency: string): number {
  return amountAud * (FX_PER_AUD[currency] ?? 1);
}

// How much more expensive everyday costs are, relative to a mid-cost country.
export const DESTINATION_COST_INDEX: Record<Region, number> = {
  oceania: 1.25,
  'southeast-asia': 0.55,
  'east-asia': 1.05,
  'south-asia': 0.45,
  'middle-east': 0.95,
  europe: 1.15,
  'north-america': 1.2,
  'south-america': 0.65,
  africa: 0.6,
  unknown: 0.9,
};

// Return airfare in AUD for one traveller, modelled as a base fee plus a
// per-kilometre rate. Cheap short hops and long-haul routes both come out sane.
const FLIGHT_BASE_AUD = 120;
const FLIGHT_PER_KM_AUD = 0.09;
const MIN_FLIGHT_AUD = 90;
const MAX_FLIGHT_AUD = 4200;

export function estimateReturnFlightAud(
  originRegion: Region,
  destinationRegion: Region,
): number {
  if (originRegion === destinationRegion && originRegion !== 'unknown') {
    return 160;
  }
  const km = haversineKm(REGION_HUB[originRegion], REGION_HUB[destinationRegion]);
  // Long-haul trips are not perfectly linear, so soften the distance curve.
  const shaped = Math.pow(km, 0.92);
  const raw = FLIGHT_BASE_AUD + shaped * FLIGHT_PER_KM_AUD;
  return Math.max(MIN_FLIGHT_AUD, Math.min(MAX_FLIGHT_AUD, raw));
}

// Nightly room rate in AUD, before the destination index is applied.
export const ACCOMMODATION_NIGHTLY_AUD: Record<string, number> = {
  budget: 55,
  economy: 85,
  comfort: 130,
  midrange: 195,
  luxury: 360,
};

// Food spend per traveller per day in AUD, before the destination index.
export const FOOD_DAILY_AUD: Record<string, number> = {
  budget: 25,
  local: 32,
  restaurants: 58,
  fine: 120,
  mixed: 46,
};

// Local transport per traveller per day in AUD, before the destination index.
export const TRANSPORT_DAILY_AUD: Record<string, number> = {
  walking: 4,
  public: 9,
  taxi: 34,
  car: 58,
  mixed: 18,
};

// Personal spending per traveller per day in AUD, before the destination index.
export const PERSONAL_DAILY_AUD: Record<string, number> = {
  low: 15,
  medium: 38,
  high: 82,
};

// Entry / ticket cost in AUD by price tier, before the destination index.
export const ACTIVITY_COST_AUD: Record<number, number> = {
  0: 0,
  1: 14,
  2: 32,
  3: 65,
};

// Two travellers share a room by default.
export const TRAVELLERS_PER_ROOM = 2;
