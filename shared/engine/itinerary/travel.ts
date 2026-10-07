// Travel time between two stops. In production this comes from a routing API
// (Google Directions); here it is a distance-over-speed estimate so the
// schedule stays realistic without a network call.

// Effective door-to-door speeds in km/h, including waiting and parking.
const SPEED_KMH: Record<string, number> = {
  walking: 4.5,
  public: 18,
  taxi: 22,
  car: 25,
  mixed: 16,
};

export function travelMinutes(mode: string, km: number): number {
  const speed = SPEED_KMH[mode] ?? SPEED_KMH.mixed;
  const raw = (km / speed) * 60;
  // Round to 5 minutes and never go below a 5 minute hop.
  return Math.max(5, Math.round(raw / 5) * 5);
}
