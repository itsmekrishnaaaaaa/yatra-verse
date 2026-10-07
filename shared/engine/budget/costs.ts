import { type Region } from '../../types/region';
import {
  ACCOMMODATION_NIGHTLY_AUD,
  ACTIVITY_COST_AUD,
  DESTINATION_COST_INDEX,
  FOOD_DAILY_AUD,
  PERSONAL_DAILY_AUD,
  TRANSPORT_DAILY_AUD,
  TRAVELLERS_PER_ROOM,
  convertFromAud,
  estimateReturnFlightAud,
} from '../../config/pricing';

// The shared context every cost line needs. Building it once means each
// calculator stays a one-liner and there are no repeated conversions.
export type CostContext = {
  currency: string;
  region: Region;
  costIndex: number;
  travellers: number;
  days: number;
  nights: number;
  rooms: number;
};

export const ACCOMMODATION_DOWNGRADE: Record<string, string | null> = {
  luxury: 'midrange',
  midrange: 'comfort',
  comfort: 'economy',
  economy: 'budget',
  budget: null,
};

export const FOOD_DOWNGRADE: Record<string, string | null> = {
  fine: 'restaurants',
  restaurants: 'mixed',
  mixed: 'local',
  local: 'budget',
  budget: null,
};

export function roomsFor(travellers: number): number {
  return Math.max(1, Math.ceil(travellers / TRAVELLERS_PER_ROOM));
}

export function costIndexFor(region: Region): number {
  return DESTINATION_COST_INDEX[region] ?? DESTINATION_COST_INDEX.unknown;
}

/** Inside a region, use a nominal figure rather than a hub-to-hub distance. */
export function travelCost(ctx: CostContext, originRegion: Region): number {
  const perTravellerAud = estimateReturnFlightAud(originRegion, ctx.region);
  return convertFromAud(perTravellerAud * ctx.travellers, ctx.currency);
}

/**
 * Accommodation estimate for a preference tier. The tier rates are
 * Sydney-equivalent, so the destination index is applied here.
 */
export function accommodationCost(ctx: CostContext, tier: string): number {
  const nightlyAud = ACCOMMODATION_NIGHTLY_AUD[tier] ?? ACCOMMODATION_NIGHTLY_AUD.comfort;
  const totalAud = nightlyAud * ctx.costIndex * ctx.nights * ctx.rooms;
  return convertFromAud(totalAud, ctx.currency);
}

/**
 * Accommodation cost for a specific property, using the rate the property is
 * actually listed at. No destination index is applied — the rate is the rate.
 */
export function accommodationCostFromNightly(ctx: CostContext, nightlyAud: number): number {
  return convertFromAud(nightlyAud * ctx.nights * ctx.rooms, ctx.currency);
}

export function foodCost(ctx: CostContext, tier: string): number {
  const dailyAud = FOOD_DAILY_AUD[tier] ?? FOOD_DAILY_AUD.mixed;
  const totalAud = dailyAud * ctx.costIndex * ctx.travellers * ctx.days;
  return convertFromAud(totalAud, ctx.currency);
}

export function transportCost(ctx: CostContext, mode: string): number {
  const dailyAud = TRANSPORT_DAILY_AUD[mode] ?? TRANSPORT_DAILY_AUD.mixed;
  const totalAud = dailyAud * ctx.costIndex * ctx.travellers * ctx.days;
  return convertFromAud(totalAud, ctx.currency);
}

export function personalCost(ctx: CostContext, level: string): number {
  const dailyAud = PERSONAL_DAILY_AUD[level] ?? PERSONAL_DAILY_AUD.medium;
  const totalAud = dailyAud * ctx.costIndex * ctx.travellers * ctx.days;
  return convertFromAud(totalAud, ctx.currency);
}

export function activitiesCost(ctx: CostContext, perPersonAud: number): number {
  const totalAud = perPersonAud * ctx.costIndex * ctx.travellers;
  return convertFromAud(totalAud, ctx.currency);
}

export function activityTierAud(priceTier: number): number {
  return ACTIVITY_COST_AUD[priceTier] ?? 0;
}
