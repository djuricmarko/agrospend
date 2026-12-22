import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import type { MonthRow } from './months.ts';
import type { Stats } from './useStats.ts';
import styles from './StatsTables.module.css';

export function LargestExpenses({ rows }: { rows: Stats['largest'] }) {
  const { t, format } = useI18n();

  return (
    <Table aria-label={t.dashboard.largest}>
      <TableHeader>
        <TableRow>
          <TableHead>{t.common.date}</TableHead>
          <TableHead>{t.common.description}</TableHead>
          <TableHead className={styles.number}>{t.common.amount}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((expense) => (
          <TableRow key={expense.id}>
            <TableCell>{format.date(expense.date)}</TableCell>
            <TableCell className={styles.description}>{expense.description}</TableCell>
            <TableCell className={styles.number}>{format.amount(Number(expense.amount))}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** The numbers behind the monthly charts. */
export function MonthlyTable({ rows, year }: { rows: MonthRow[]; year: number }) {
  const { t, format } = useI18n();

  return (
    <details>
      <summary className={styles.summary}>{t.dashboard.showMonthlyFigures}</summary>
      <Table aria-label={t.dashboard.monthlyFigures}>
        <TableHeader>
          <TableRow>
            <TableHead>{t.dashboard.month}</TableHead>
            <TableHead className={styles.number}>{year}</TableHead>
            <TableHead className={styles.number}>{year - 1}</TableHead>
            <TableHead className={styles.number}>{t.dashboard.totalOf(year)}</TableHead>
            <TableHead className={styles.number}>{t.dashboard.totalOf(year - 1)}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.month}>
              <TableCell>{row.month}</TableCell>
              <TableCell className={styles.number}>{format.amount(row.current)}</TableCell>
              <TableCell className={styles.number}>{format.amount(row.previous)}</TableCell>
              <TableCell className={styles.number}>
                {row.cumulative === null ? '—' : format.amount(row.cumulative)}
              </TableCell>
              <TableCell className={styles.number}>
                {format.amount(row.previousCumulative)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </details>
  );
}
