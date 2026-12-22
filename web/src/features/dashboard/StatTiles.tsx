import type { ReactNode } from 'react';
import { Card, CardContent } from '../../components/ui/card.tsx';
import { useI18n } from '../../i18n/i18n.ts';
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
  const { t, format } = useI18n();
  const isCurrentYear = year === Number(today.slice(0, 4));
  const current = Number(stats.comparison.current);
  const previous = Number(stats.comparison.previous);
  const compare = isCurrentYear ? t.dashboard.changeFromSamePeriod : t.dashboard.changeFromYear;
  // An unfinished year is averaged over the months that have started.
  const months = isCurrentYear ? Number(today.slice(5, 7)) : 12;
  const totals = stats.months.map((month) => Number(month.total));
  const highest = Math.max(...totals);

  return (
    <dl className={styles.tiles}>
      <Tile
        label={t.dashboard.totalSpent}
        value={`${format.rounded(Number(stats.total))} ${currency}`}
        note={
          previous
            ? compare(format.change(current / previous - 1), year - 1)
            : t.dashboard.nothingToCompare(year - 1)
        }
      />
      <Tile
        label={t.pages.expenses}
        value={format.rounded(stats.count)}
        note={t.dashboard.enteredFor(year)}
      />
      <Tile
        label={t.dashboard.monthlyAverage}
        value={`${format.rounded(Number(stats.total) / months)} ${currency}`}
        note={t.dashboard.overMonths(months)}
      />
      <Tile
        label={t.dashboard.highestMonth}
        value={highest ? (format.longMonths[totals.indexOf(highest)] ?? '') : '—'}
        note={highest ? `${format.rounded(highest)} ${currency}` : t.dashboard.noExpenses}
      />
    </dl>
  );
}
