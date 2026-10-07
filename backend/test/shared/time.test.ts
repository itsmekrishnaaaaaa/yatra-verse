import { describe, expect, it } from 'vitest';
import { clockToMinutes, minutesToClock, toTwelveHour } from '../../../shared/utils/time';

describe('time utils', () => {
  it('converts between minutes and clock strings', () => {
    expect(minutesToClock(570)).toBe('09:30');
    expect(minutesToClock(0)).toBe('00:00');
    expect(clockToMinutes('09:30')).toBe(570);
    expect(clockToMinutes(minutesToClock(1439))).toBe(1439);
  });

  it('wraps past midnight', () => {
    expect(minutesToClock(24 * 60 + 15)).toBe('00:15');
  });

  it('formats a 12-hour clock', () => {
    expect(toTwelveHour('00:05')).toBe('12:05 AM');
    expect(toTwelveHour('12:00')).toBe('12:00 PM');
    expect(toTwelveHour('18:45')).toBe('6:45 PM');
  });
});
