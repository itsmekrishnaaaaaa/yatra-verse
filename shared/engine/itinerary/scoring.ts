import { type Poi, type PreferenceSnapshot } from '../../types/trip';

// How much each stated interest level is worth when ranking a place.
const INTEREST_WEIGHT: Record<string, number> = {
  must: 3,
  should: 2,
  nice: 1,
  avoid: -100, // effectively removes the place from consideration
};

// How the traveller's pace changes how many stops we can fit in an outing.
export const PACE_STOPS_PER_DAY: Record<string, number> = {
  relaxed: 2,
  balanced: 3,
  packed: 4,
};

const PACE_MULTIPLIER: Record<string, number> = {
  low: 0.75,
  moderate: 1,
  high: 1.3,
};

export function stopsPerDay(preferences: PreferenceSnapshot): number {
  // The fastest pace among the chosen styles wins, so "relaxed + packed"
  // still gives the traveller the busier day they asked for.
  const pace = preferences.travelStyles
    .map((s) => PACE_STOPS_PER_DAY[s])
    .filter((v): v is number => typeof v === 'number');
  const base = pace.length > 0 ? Math.max(...pace) : PACE_STOPS_PER_DAY.balanced;
  const scaled = base * (PACE_MULTIPLIER[preferences.activityLevel] ?? 1);
  return Math.max(2, Math.min(5, Math.round(scaled)));
}

/**
 * A place is worth including when the interests it satisfies outweigh any it
 * offends. Rating breaks ties so two equally-relevant places are ordered
 * sensibly.
 */
export function scorePoi(poi: Poi, preferences: PreferenceSnapshot): number {
  const interestScore = poi.interests.reduce((sum, interest) => {
    const level = preferences.interests[interest];
    return sum + (level ? (INTEREST_WEIGHT[level] ?? 0) : 0);
  }, 0);

  // A place matching nothing the traveller asked for is filler.
  if (interestScore <= 0) return 0;

  return interestScore * 10 + poi.rating;
}

/** Drops places the traveller asked to avoid, and places that match nothing. */
export function rankPois(pois: Poi[], preferences: PreferenceSnapshot): Poi[] {
  return pois
    .map((poi) => ({ poi, score: scorePoi(poi, preferences) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.poi);
}
