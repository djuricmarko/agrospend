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
    input: (value: string) => value.replace('.', decimalSeparator ?? '.'),
    rounded: (value: number) => rounded.format(value),
    compact: (value: number) => compact.format(value),
    change: (ratio: number) => change.format(ratio),
    percentage: (value: string) => `${percentage.format(Number(value))}%`,
    date: (value: string) => date.format(new Date(value)),
    shortMonths: monthNames('short'),
    longMonths: monthNames('long'),
  };
}

export type Format = ReturnType<typeof createFormat>;
