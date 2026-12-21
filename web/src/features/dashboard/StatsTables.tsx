import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table.tsx';
import { formatAmount, formatDate } from './format.ts';
import type { MonthRow } from './months.ts';
import type { Stats } from './useStats.ts';
import styles from './StatsTables.module.css';

export function LargestExpenses({ rows }: { rows: Stats['largest'] }) {
  return (
    <Table aria-label="Largest expenses">
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Description</TableHead>
          <TableHead className={styles.number}>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((expense) => (
          <TableRow key={expense.id}>
            <TableCell>{formatDate(expense.date)}</TableCell>
            <TableCell className={styles.description}>{expense.description}</TableCell>
            <TableCell className={styles.number}>{formatAmount(Number(expense.amount))}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** The numbers behind the monthly charts. */
export function MonthlyTable({ rows, year }: { rows: MonthRow[]; year: number }) {
  return (
    <details>
      <summary className={styles.summary}>Show monthly figures as a table</summary>
      <Table aria-label="Monthly figures">
        <TableHeader>
          <TableRow>
            <TableHead>Month</TableHead>
            <TableHead className={styles.number}>{year}</TableHead>
            <TableHead className={styles.number}>{year - 1}</TableHead>
            <TableHead className={styles.number}>Total {year}</TableHead>
            <TableHead className={styles.number}>Total {year - 1}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.month}>
              <TableCell>{row.month}</TableCell>
              <TableCell className={styles.number}>{formatAmount(row.current)}</TableCell>
              <TableCell className={styles.number}>{formatAmount(row.previous)}</TableCell>
              <TableCell className={styles.number}>
                {row.cumulative === null ? '—' : formatAmount(row.cumulative)}
              </TableCell>
              <TableCell className={styles.number}>
                {formatAmount(row.previousCumulative)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </details>
  );
}
