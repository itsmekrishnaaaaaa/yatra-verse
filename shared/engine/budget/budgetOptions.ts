import { type BudgetOption, type BudgetOptionId } from '../../types/trip';
import { accommodationLabel, foodLabel } from '../../config/preferenceOptions';
import { formatMoney } from '../../utils/currency';
import { type EffectivePreferences, ACTIVITY_REDUCTION_SHARE } from './effectivePreferences';
import {
  ACCOMMODATION_DOWNGRADE,
  type CostContext,
  FOOD_DOWNGRADE,
  accommodationCost,
  accommodationCostFromNightly,
  foodCost,
  personalCost,
  transportCost,
} from './costs';

export type CurrentCosts = {
  accommodation: number;
  food: number;
  transport: number;
  personal: number;
  activities: number;
};

export type BudgetOptionParams = {
  ctx: CostContext;
  effective: EffectivePreferences;
  current: CurrentCosts;
  currency: string;
  overBy: number;
  // Nightly rate of the next-cheapest hotel we actually have, when the
  // traveller has picked a specific one. Falls back to a tier downgrade.
  cheaperAccommodationNightlyAud?: number;
};

// Savings below this are noise and not worth offering.
const MIN_SAVING = 1;

type Candidate = {
  id: BudgetOptionId;
  label: string;
  detail: string;
  savings: number;
};

/** Only offers reductions that genuinely save money from the current plan. */
export function buildBudgetOptions(params: BudgetOptionParams): BudgetOption[] {
  const { ctx, effective, current, currency, overBy } = params;
  const candidates: Candidate[] = [];

  const cheaperHotelNightly = params.cheaperAccommodationNightlyAud;
  const cheaperAccommodationTier = ACCOMMODATION_DOWNGRADE[effective.accommodationTier];
  if (cheaperHotelNightly || cheaperAccommodationTier) {
    const cheaper = cheaperHotelNightly
      ? accommodationCostFromNightly(ctx, cheaperHotelNightly)
      : accommodationCost(ctx, cheaperAccommodationTier ?? effective.accommodationTier);
    const detail = cheaperHotelNightly
      ? `Move to another option in ${formatMoney(cheaper, currency)} territory`
      : `Move from ${accommodationLabel(effective.accommodationTier)} to ${accommodationLabel(cheaperAccommodationTier!)}`;
    candidates.push({
      id: 'cheaper-accommodation',
      label: 'Find cheaper accommodation',
      detail,
      savings: current.accommodation - cheaper,
    });
  }

  if (effective.activityShare === 1) {
    candidates.push({
      id: 'reduce-activities',
      label: 'Reduce optional activities',
      detail: 'Drop about a third of paid activities and keep your must-haves',
      savings: current.activities * ACTIVITY_REDUCTION_SHARE,
    });
  }

  const cheaperFoodTier = FOOD_DOWNGRADE[effective.foodTier];
  if (cheaperFoodTier) {
    candidates.push({
      id: 'reduce-dining',
      label: 'Reduce dining costs',
      detail: `Move from ${foodLabel(effective.foodTier)} to ${foodLabel(cheaperFoodTier)}`,
      savings: current.food - foodCost(ctx, cheaperFoodTier),
    });
  }

  if (effective.transportMode !== 'public') {
    candidates.push({
      id: 'more-public-transport',
      label: 'Use more public transport',
      detail: 'Swap taxis and rideshares for metro, trains and buses',
      savings: current.transport - transportCost(ctx, 'public'),
    });
  }

  if (effective.spendingLevel !== 'low') {
    candidates.push({
      id: 'trim-personal',
      label: 'Trim personal spending',
      detail: 'Lower the shopping and souvenir buffer',
      savings: current.personal - personalCost(ctx, 'low'),
    });
  }

  const options: BudgetOption[] = candidates
    .filter((c) => Math.round(c.savings) >= MIN_SAVING)
    .map((c) => ({ id: c.id, label: c.label, detail: c.detail, savings: Math.round(c.savings) }));

  // Always close with the honest "spend more" path.
  options.push({
    id: 'increase-budget',
    label: 'Increase your budget',
    detail: `Your plan runs ${formatMoney(overBy, currency)} over - add that or take a reduction`,
    savings: Math.round(overBy),
  });

  return options;
}
