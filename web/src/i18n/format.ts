/** Formats numbers and dates the way they are written in the given locale. */
export function createFormat(locale: string) {
  const amount = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const rounded = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const compact = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 });
  const change = new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 0,
    signDisplay: 'exceptZero',
  });
  const percentage = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });

  const decimalSeparator = amount.formatToParts(0).find(({ type }) => type === 'decimal')?.value;

  const monthNames = (month: 'short' | 'long') => {
    const format = new Intl.DateTimeFormat(locale, { month, timeZone: 'UTC' });

    return Array.from({ length: 12 }, (_, index) => format.format(Date.UTC(2000, index)));
  };

  return {
    amount: (value: number) => amount.format(value),
    cents: (cents: number) => amount.format(cents / 100),
    /** Writes a decimal such as "1250.50" the way it is typed into a field. */
    input: (value: string) => value.replace('.', decimalSeparator ?? '.'),
    /** For headline numbers, where the decimals are noise. */
    rounded: (value: number) => rounded.format(value),
    /** For axis ticks. */
    compact: (value: number) => compact.format(value),
    /** A change as a ratio: 0.12 is "+12%". */
    change: (ratio: number) => change.format(ratio),
    /** "8.00" is "8%". */
    percentage: (value: string) => `${percentage.format(Number(value))}%`,
    /** Takes a `YYYY-MM-DD` date. */
    date: (value: string) => date.format(new Date(value)),
    shortMonths: monthNames('short'),
    longMonths: monthNames('long'),
  };
}

export type Format = ReturnType<typeof createFormat>;
