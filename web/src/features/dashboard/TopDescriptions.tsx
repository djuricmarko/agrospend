import { formatAmount } from './format.ts';
import type { Stats } from './useStats.ts';
import styles from './TopDescriptions.module.css';

/** Horizontal bars in plain HTML, so long descriptions can wrap and every value is readable. */
export function TopDescriptions({ rows }: { rows: Stats['topDescriptions'] }) {
  const highest = Number(rows[0]?.total ?? 0);

  return (
    <ol aria-label="Top descriptions" className={styles.list}>
      {rows.map((row) => (
        <li key={row.description}>
          <div className={styles.line}>
            <span className={styles.name}>
              {row.description} <span className={styles.count}>× {row.count}</span>
            </span>
            <span className={styles.amount}>{formatAmount(Number(row.total))}</span>
          </div>
          <div
            className={styles.bar}
            style={{ width: `${String((Number(row.total) / highest) * 100)}%` }}
            aria-hidden="true"
          />
        </li>
      ))}
    </ol>
  );
}
