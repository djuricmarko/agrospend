import type { ReactNode } from 'react';
import { Card, CardContent } from '../../components/ui/card.tsx';
import { formatChange, formatRounded, longMonths } from './format.ts';
import type { Stats } from './useStats.ts';
import styles from './StatTiles.module.css';

export function Tile({ label, value, note }: { label: string; value: string; note: ReactNode }) {
  return (
    <Card size="sm">
      <CardContent>
        <dt className={styles.label}>{label}</dt>
        <dd className={styles.value}>{value}</dd>
        <dd className={styles.note}>{note}</dd>
      </CardContent>
    </Card>
  );
}

export function StatTiles({
  stats,
  year,
  currency,
  today,
}: {
  stats: Stats;
  year: number;
  currency: string;
  today: string;
}) {
  const isCurrentYear = year === Number(today.slice(0, 4));
  const current = Number(stats.comparison.current);
  const previous = Number(stats.comparison.previous);
  const previousPeriod = isCurrentYear ? `the same period of ${String(year - 1)}` : year - 1;
  // An unfinished year is averaged over the months that have started.
  const months = isCurrentYear ? Number(today.slice(5, 7)) : 12;
  const totals = stats.months.map((month) => Number(month.total));
  const highest = Math.max(...totals);

  return (
    <dl className={styles.tiles}>
      <Tile
        label="Total spent"
        value={`${formatRounded(Number(stats.total))} ${currency}`}
        note={
          previous
            ? `${formatChange(current / previous - 1)} vs ${String(previousPeriod)}`
            : `Nothing to compare with in ${String(year - 1)}`
        }
      />
      <Tile
        label="Expenses"
        value={formatRounded(stats.count)}
        note={`Entered for ${String(year)}`}
      />
      <Tile
        label="Monthly average"
        value={`${formatRounded(Number(stats.total) / months)} ${currency}`}
        note={`Over ${String(months)} ${months === 1 ? 'month' : 'months'}`}
      />
      <Tile
        label="Most expensive month"
        value={highest ? (longMonths[totals.indexOf(highest)] ?? '') : '—'}
        note={highest ? `${formatRounded(highest)} ${currency}` : 'No expenses'}
      />
    </dl>
  );
}
