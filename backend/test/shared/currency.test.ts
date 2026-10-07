import { describe, expect, it } from 'vitest';
import { currencySymbol, formatMoney, formatMoneyCompact, shareOf } from '../../../shared/utils/currency';

describe('currency utils', () => {
  it('formats known and unknown currencies', () => {
    expect(formatMoney(3284.4, 'AUD')).toBe('A$3,284');
    expect(currencySymbol('XYZ')).toBe('XYZ ');
  });

  it('compacts large amounts only', () => {
    expect(formatMoneyCompact(9999, 'USD')).toBe('US$9,999');
    expect(formatMoneyCompact(12500, 'USD')).toBe('US$12.5k');
  });

  it('clamps shares and guards divide-by-zero', () => {
    expect(shareOf(50, 200)).toBe(0.25);
    expect(shareOf(300, 200)).toBe(1);
    expect(shareOf(-5, 200)).toBe(0);
    expect(shareOf(10, 0)).toBe(0);
  });
});
