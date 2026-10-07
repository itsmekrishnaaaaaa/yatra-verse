// All money in Yatra Verse is handled as a plain number plus a currency code.
// We keep formatting in one place so the UI never hand-rolls a symbol.

const SYMBOLS: Record<string, string> = {
  AUD: 'A$',
  USD: 'US$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  NPR: 'रू',
  JPY: '¥',
  SGD: 'S$',
};

export function currencySymbol(currency: string): string {
  return SYMBOLS[currency] ?? `${currency} `;
}

/** "A$3,284" */
export function formatMoney(amount: number, currency: string): string {
  const rounded = Math.round(amount);
  return `${currencySymbol(currency)}${rounded.toLocaleString('en-AU')}`;
}

/** "A$3,284" or, when compact, "A$3.3k". */
export function formatMoneyCompact(amount: number, currency: string): string {
  const abs = Math.abs(amount);
  if (abs >= 10000) {
    return `${currencySymbol(currency)}${(amount / 1000).toFixed(1)}k`;
  }
  return formatMoney(amount, currency);
}

/** Percentage of a whole, guarding against divide-by-zero. */
export function shareOf(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.max(0, Math.min(1, part / whole));
}
