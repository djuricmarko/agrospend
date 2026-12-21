const amountFormat = new Intl.NumberFormat('en-GB', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const roundedFormat = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
const compactFormat = new Intl.NumberFormat('en-GB', {
  notation: 'compact',
  maximumFractionDigits: 1,
});
const changeFormat = new Intl.NumberFormat('en-GB', {
  style: 'percent',
  maximumFractionDigits: 0,
  signDisplay: 'exceptZero',
});
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

export const formatAmount = (value: number) => amountFormat.format(value);
/** For headline numbers, where the decimals are noise. */
export const formatRounded = (value: number) => roundedFormat.format(value);
/** For axis ticks. */
export const formatCompact = (value: number) => compactFormat.format(value);
/** A change as a ratio: 0.12 is "+12%". */
export const formatChange = (ratio: number) => changeFormat.format(ratio);
export const formatDate = (date: string) => dateFormat.format(new Date(date));

const monthNames = (month: 'short' | 'long') => {
  const format = new Intl.DateTimeFormat('en-GB', { month, timeZone: 'UTC' });

  return Array.from({ length: 12 }, (_, index) => format.format(Date.UTC(2000, index)));
};

export const shortMonths = monthNames('short');
export const longMonths = monthNames('long');
