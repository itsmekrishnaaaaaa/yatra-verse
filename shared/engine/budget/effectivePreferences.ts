import { type BudgetOptionId, type PreferenceSnapshot } from '../../types/trip';
import { ACCOMMODATION_DOWNGRADE, FOOD_DOWNGRADE } from './costs';

// When a traveller accepts a budget reduction we do NOT rewrite their stated
// preferences. We record the option and derive the effective numbers here, so
// the original intent is always recoverable ("Reset to my preferences").

export type EffectivePreferences = {
  accommodationTier: string;
  foodTier: string;
  transportMode: string;
  spendingLevel: string;
  // 1 keeps every chosen activity; lower values drop optional ones.
  activityShare: number;
  // Which categories differ from what the traveller asked for.
  reduced: {
    accommodation: boolean;
    food: boolean;
    transport: boolean;
    personal: boolean;
    activities: boolean;
  };
};

const ACTIVITY_REDUCTION_SHARE = 0.35; // how much of the activity spend we drop

export function resolveEffective(
  prefs: PreferenceSnapshot,
  applied: BudgetOptionId[],
): EffectivePreferences {
  const has = (id: BudgetOptionId) => applied.includes(id);

  const accommodationTier = has('cheaper-accommodation')
    ? ACCOMMODATION_DOWNGRADE[prefs.accommodation] ?? prefs.accommodation
    : prefs.accommodation;

  const foodTier = has('reduce-dining')
    ? FOOD_DOWNGRADE[prefs.food] ?? prefs.food
    : prefs.food;

  const transportMode = has('more-public-transport') ? 'public' : prefs.transport;
  const spendingLevel = has('trim-personal') ? 'low' : prefs.spending;

  return {
    accommodationTier,
    foodTier,
    transportMode,
    spendingLevel,
    activityShare: has('reduce-activities') ? 1 - ACTIVITY_REDUCTION_SHARE : 1,
    reduced: {
      accommodation: accommodationTier !== prefs.accommodation,
      food: foodTier !== prefs.food,
      transport: transportMode !== prefs.transport,
      personal: spendingLevel !== prefs.spending,
      activities: has('reduce-activities'),
    },
  };
}

export { ACTIVITY_REDUCTION_SHARE };
