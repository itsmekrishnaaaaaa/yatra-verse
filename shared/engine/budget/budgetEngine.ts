import {
  type BudgetLine,
  type BudgetLineCategory,
  type BudgetOptionId,
  type BudgetPlan,
  type PreferenceSnapshot,
} from '../../types/trip';
import { type Region } from '../../types/region';
import { shareOf } from '../../utils/currency';
import { type EffectivePreferences, resolveEffective } from './effectivePreferences';
import { type CurrentCosts, buildBudgetOptions } from './budgetOptions';
import {
  type CostContext,
  accommodationCost,
  accommodationCostFromNightly,
  activitiesCost,
  costIndexFor,
  foodCost,
  personalCost,
  roomsFor,
  travelCost,
  transportCost,
} from './costs';

export type BudgetInput = {
  currency: string;
  total: number;
  originRegion: Region;
  destinationRegion: Region;
  travellers: number;
  days: number;
  nights: number;
  preferences: PreferenceSnapshot;
  appliedOptions: BudgetOptionId[];
  // Total entry/ticket cost per person in AUD for the chosen activities.
  activityPerPersonAud: number;
  // Set when the traveller has locked in a specific hotel.
  chosenHotelNightlyAud?: number;
  cheaperHotelNightlyAud?: number;
};

const LABELS: Record<BudgetLineCategory, string> = {
  travel: 'Flights & getting there',
  accommodation: 'Accommodation',
  food: 'Food & drink',
  activities: 'Activities & entry fees',
  transport: 'Local transport',
  personal: 'Personal spending',
};

// Fixed order, matching the priority the product uses when budget is tight.
const ORDER: BudgetLineCategory[] = [
  'travel',
  'accommodation',
  'food',
  'activities',
  'transport',
  'personal',
];

function makeContext(input: BudgetInput): CostContext {
  return {
    currency: input.currency,
    region: input.destinationRegion,
    costIndex: costIndexFor(input.destinationRegion),
    travellers: input.travellers,
    days: input.days,
    nights: input.nights,
    rooms: roomsFor(input.travellers),
  };
}

/**
 * Builds the whole budget from the bottom up: each line is a real cost
 * estimate driven by the destination, the duration, the party size and the
 * traveller's preferences. Nothing here is a fixed percentage of the total.
 */
export function buildBudget(input: BudgetInput): BudgetPlan {
  const ctx = makeContext(input);
  const effective = resolveEffective(input.preferences, input.appliedOptions);

  const amounts: Record<BudgetLineCategory, number> = {
    travel: travelCost(ctx, input.originRegion),
    accommodation: input.chosenHotelNightlyAud
      ? accommodationCostFromNightly(ctx, input.chosenHotelNightlyAud)
      : accommodationCost(ctx, effective.accommodationTier),
    food: foodCost(ctx, effective.foodTier),
    activities: activitiesCost(ctx, input.activityPerPersonAud * effective.activityShare),
    transport: transportCost(ctx, effective.transportMode),
    personal: personalCost(ctx, effective.spendingLevel),
  };

  const estimated = ORDER.reduce((sum, c) => sum + amounts[c], 0);
  const remaining = input.total - estimated;
  const overBy = Math.max(0, -remaining);

  const lines: BudgetLine[] = ORDER.map((category) => ({
    category,
    label: LABELS[category],
    amount: Math.round(amounts[category]),
    share: shareOf(amounts[category], input.total),
    trimmed: isTrimmed(category, effective),
  }));

  const options =
    overBy > 0
      ? buildBudgetOptions({
          ctx,
          effective,
          current: toCurrentCosts(amounts),
          currency: input.currency,
          overBy,
          cheaperAccommodationNightlyAud: input.chosenHotelNightlyAud
            ? input.cheaperHotelNightlyAud
            : undefined,
        })
      : [];

  return {
    currency: input.currency,
    total: input.total,
    estimated: Math.round(estimated),
    remaining: Math.round(remaining),
    overBy: Math.round(overBy),
    lines,
    options,
    appliedOptions: input.appliedOptions,
  };
}

function toCurrentCosts(amounts: Record<BudgetLineCategory, number>): CurrentCosts {
  return {
    accommodation: amounts.accommodation,
    food: amounts.food,
    transport: amounts.transport,
    personal: amounts.personal,
    activities: amounts.activities,
  };
}

function isTrimmed(category: BudgetLineCategory, effective: EffectivePreferences): boolean {
  switch (category) {
    case 'accommodation':
      return effective.reduced.accommodation;
    case 'food':
      return effective.reduced.food;
    case 'transport':
      return effective.reduced.transport;
    case 'personal':
      return effective.reduced.personal;
    case 'activities':
      return effective.reduced.activities;
    default:
      return false;
  }
}
