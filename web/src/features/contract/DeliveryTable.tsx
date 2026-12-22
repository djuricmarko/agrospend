import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table.tsx';
import { cn } from '../../lib/utils.ts';
import { formatDate, formatRounded } from '../dashboard/format.ts';
import styles from './ContractPage.module.css';
import { DeliveryActions } from './DeliveryActions.tsx';
import type { ContractTotals } from './contractTotals.ts';
import { formatCents, formatPercentage } from './format.ts';
import type { Contract } from './useContracts.ts';

/** The columns after the date, the same for the deliveries and for the totals. */
function NumberCells({
  row,
  fulfilled,
}: {
  row: Omit<ContractTotals['rows'][number], 'id' | 'date' | 'basePrice'> | ContractTotals;
  fulfilled: boolean;
}) {
  return (
    <>
      <TableCell className={styles.number}>{formatRounded(row.pelts)}</TableCell>
      <TableCell className={styles.number}>{formatRounded(row.outOfClass)}</TableCell>
      <TableCell className={styles.number}>{formatCents(row.base)}</TableCell>
      <TableCell className={cn(styles.number, !fulfilled && styles.expected)}>
        {formatCents(row.contractBonus)}
      </TableCell>
      <TableCell className={styles.number}>{formatCents(row.quantityBonus)}</TableCell>
      <TableCell className={styles.number}>{formatCents(row.skinning)}</TableCell>
      <TableCell className={styles.number}>{formatCents(row.total)}</TableCell>
      <TableCell className={styles.number}>{formatCents(row.average ?? 0)}</TableCell>
    </>
  );
}

export function DeliveryTable({
  contract,
  totals,
}: {
  contract: Contract;
  totals: ContractTotals;
}) {
  const { fulfilled, rows } = totals;
  const contractBonus = `${formatPercentage(contract.contractBonus)} contract`;

  return (
    <div className={styles.frame}>
      <Table aria-label={`Deliveries in ${String(contract.year)}, prices in ${contract.currency}`}>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead className={styles.number}>Pelts</TableHead>
            <TableHead className={styles.number}>Out of class</TableHead>
            <TableHead className={styles.number}>Base price</TableHead>
            <TableHead className={cn(styles.number, !fulfilled && styles.expected)}>
              {fulfilled ? contractBonus : `${contractBonus} (expected)`}
            </TableHead>
            <TableHead className={styles.number}>
              {formatPercentage(contract.quantityBonus)} quantity
            </TableHead>
            <TableHead className={styles.number}>Skinning</TableHead>
            <TableHead className={styles.number}>Total</TableHead>
            <TableHead className={styles.number}>Average</TableHead>
            <TableHead aria-label="Actions" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length ? (
            rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{formatDate(row.date)}</TableCell>
                <NumberCells row={row} fulfilled={fulfilled} />
                <TableCell>
                  <DeliveryActions year={contract.year} delivery={row} />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={10} className={styles.message}>
                No deliveries yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
        {rows.length > 0 && (
          <TableFooter>
            <TableRow>
              <TableHead scope="row">Total</TableHead>
              <NumberCells row={totals} fulfilled={fulfilled} />
              <TableCell />
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  );
}
