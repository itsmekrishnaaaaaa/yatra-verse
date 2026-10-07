import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, fromIsoDate, nightsBetween, toIsoDate } from '../../../shared/utils/dates';

describe('date utils', () => {
  it('round-trips ISO dates in local time', () => {
    expect(toIsoDate(fromIsoDate('2026-11-12'))).toBe('2026-11-12');
  });

  it('counts nights and inclusive itinerary days', () => {
    const start = fromIsoDate('2026-11-12');
    const end = fromIsoDate('2026-11-19');
    expect(nightsBetween(start, end)).toBe(7);
    expect(daysBetween(start, end)).toBe(8);
  });

  it('is not thrown off by a daylight-saving change', () => {
    // Sydney moves clocks forward on 4 Oct 2026 (tests run with TZ=Australia/Sydney).
    const start = fromIsoDate('2026-10-02');
    const end = fromIsoDate('2026-10-06');
    expect(nightsBetween(start, end)).toBe(4);
    expect(toIsoDate(addDays(start, 3))).toBe('2026-10-05');
  });
});
