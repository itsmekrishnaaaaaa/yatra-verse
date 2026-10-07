// Minutes-since-midnight helpers. The scheduler works in minutes because
// adding and comparing integers avoids all day-boundary bugs.

/** 570 -> "09:30" */
export function minutesToClock(minutes: number): string {
  const total = Math.round(minutes);
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** "09:30" -> 570 */
export function clockToMinutes(clock: string): number {
  const [h, m] = clock.split(':').map(Number);
  return h * 60 + m;
}

/** "09:30" -> "9:30 AM" */
export function toTwelveHour(clock: string): string {
  const minutes = clockToMinutes(clock);
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const suffix = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}
