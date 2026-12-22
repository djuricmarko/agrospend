import type { Stats } from './useStats.ts';

export interface MonthRow {
  month: string;
  current: number;
  previous: number;
  count: number;
  cumulative: number | null;
  previousCumulative: number;
}

export function monthRows(stats: Stats, year: number, today: string, names: string[]): MonthRow[] {
  const lastEntered = stats.months.findLastIndex((month) => month.count > 0);
  const currentMonth = Number(today.slice(5, 7)) - 1;
  const last = year === Number(today.slice(0, 4)) ? Math.max(currentMonth, lastEntered) : 11;

  let cents = 0;
  let previousCents = 0;

  return stats.months.map((month, index) => {
    cents += Math.round(Number(month.total) * 100);
    previousCents += Math.round(Number(month.previousTotal) * 100);

    return {
      month: names[index] ?? '',
      current: Number(month.total),
      previous: Number(month.previousTotal),
      count: month.count,
      cumulative: index <= last ? cents / 100 : null,
      previousCumulative: previousCents / 100,
    };
  });
}
