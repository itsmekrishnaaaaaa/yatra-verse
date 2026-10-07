import type { Trip } from '../../types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parts(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return { y, m: m - 1, d };
}

/** "12 – 19 Oct 2025", or "28 Sep – 3 Oct 2025" across months. */
export function tripDateRange(trip: Pick<Trip, 'startDate' | 'endDate'>): string {
  const s = parts(trip.startDate);
  const e = parts(trip.endDate);
  if (s.y === e.y && s.m === e.m) return `${s.d} – ${e.d} ${MONTHS[e.m]} ${e.y}`;
  if (s.y === e.y) return `${s.d} ${MONTHS[s.m]} – ${e.d} ${MONTHS[e.m]} ${e.y}`;
  return `${s.d} ${MONTHS[s.m]} ${s.y} – ${e.d} ${MONTHS[e.m]} ${e.y}`;
}

export function travellersLabel(trip: Pick<Trip, 'travellers'>): string {
  const count = trip.travellers.adults + trip.travellers.children;
  return `${count} ${count === 1 ? 'traveller' : 'travellers'}`;
}

/** "A$3,500" style, falling back to "3,500 AUD" if the currency is unknown. */
export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-AU', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${Math.round(amount).toLocaleString('en-AU')} ${currency}`;
  }
}

/** "Thu 12 Nov" */
export function shortDate(iso: string): string {
  const { y, m, d } = parts(iso);
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(Date.UTC(y, m, d)).getUTCDay()];
  return `${weekday} ${d} ${MONTHS[m]}`;
}

/** "09:30" -> "9:30 AM" */
export function displayTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, '0')} ${suffix}`;
}

export function isPastTrip(trip: { endDate?: string }): boolean {
  if (!trip.endDate) return false;
  return trip.endDate.slice(0, 10) < new Date().toISOString().slice(0, 10);
}
