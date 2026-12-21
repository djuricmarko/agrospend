import { shortMonths } from './format.ts';
import type { Stats } from './useStats.ts';

export interface MonthRow {
  month: string;
  current: number;
  previous: number;
  count: number;
  /** Null for the months of the current year that have not started. */
  cumulative: number | null;
  previousCumulative: number;
}

/** Chart rows for the twelve months. `today` is a `YYYY-MM-DD` date. */
export function monthRows(stats: Stats, year: number, today: string): MonthRow[] {
  // The running total ends with the current month, or later if later expenses are entered.
  const lastEntered = stats.months.findLastIndex((month) => month.count > 0);
  const currentMonth = Number(today.slice(5, 7)) - 1;
  const last = year === Number(today.slice(0, 4)) ? Math.max(currentMonth, lastEntered) : 11;

  // Added up in cents, so that rounding errors do not accumulate.
  let cents = 0;
  let previousCents = 0;

  return stats.months.map((month, index) => {
    cents += Math.round(Number(month.total) * 100);
    previousCents += Math.round(Number(month.previousTotal) * 100);

    return {
      month: shortMonths[index] ?? '',
      current: Number(month.total),
      previous: Number(month.previousTotal),
      count: month.count,
      cumulative: index <= last ? cents / 100 : null,
      previousCumulative: previousCents / 100,
    };
  });
}
