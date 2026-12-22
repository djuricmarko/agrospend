import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import { cn } from '../../lib/utils.ts';
import styles from './ContractPage.module.css';
import { DeliveryActions } from './DeliveryActions.tsx';
import type { ContractTotals } from './contractTotals.ts';
import type { Contract } from './useContracts.ts';

/** The columns after the date, the same for the deliveries and for the totals. */
function NumberCells({
  row,
  fulfilled,
}: {
  row: Omit<ContractTotals['rows'][number], 'id' | 'date' | 'basePrice'> | ContractTotals;
  fulfilled: boolean;
}) {
  const { format } = useI18n();

  return (
    <>
      <TableCell className={styles.number}>{format.rounded(row.pelts)}</TableCell>
      <TableCell className={styles.number}>{format.rounded(row.outOfClass)}</TableCell>
      <TableCell className={styles.number}>{format.cents(row.base)}</TableCell>
      <TableCell className={cn(styles.number, !fulfilled && styles.expected)}>
        {format.cents(row.contractBonus)}
      </TableCell>
      <TableCell className={styles.number}>{format.cents(row.quantityBonus)}</TableCell>
      <TableCell className={styles.number}>{format.cents(row.skinning)}</TableCell>
      <TableCell className={styles.number}>{format.cents(row.total)}</TableCell>
      <TableCell className={styles.number}>{format.cents(row.average ?? 0)}</TableCell>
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
  const { t, format } = useI18n();
  const { fulfilled, rows } = totals;
  const contractShare = fulfilled ? t.deliveries.contractShare : t.deliveries.contractShareExpected;

  return (
    <div className={styles.frame}>
      <Table aria-label={t.deliveries.table(contract.year, contract.currency)}>
        <TableHeader>
          <TableRow>
            <TableHead>{t.common.date}</TableHead>
            <TableHead className={styles.number}>{t.deliveries.peltsLabel}</TableHead>
            <TableHead className={styles.number}>{t.deliveries.outOfClass}</TableHead>
            <TableHead className={styles.number}>{t.deliveries.basePrice}</TableHead>
            <TableHead className={cn(styles.number, !fulfilled && styles.expected)}>
              {contractShare(format.percentage(contract.contractBonus))}
            </TableHead>
            <TableHead className={styles.number}>
              {t.deliveries.quantityShare(format.percentage(contract.quantityBonus))}
            </TableHead>
            <TableHead className={styles.number}>{t.deliveries.skinning}</TableHead>
            <TableHead className={styles.number}>{t.common.total}</TableHead>
            <TableHead className={styles.number}>{t.deliveries.average}</TableHead>
            <TableHead aria-label={t.deliveries.actions} />
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length ? (
            rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{format.date(row.date)}</TableCell>
                <NumberCells row={row} fulfilled={fulfilled} />
                <TableCell>
                  <DeliveryActions year={contract.year} delivery={row} />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={10} className={styles.message}>
                {t.deliveries.empty}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
        {rows.length > 0 && (
          <TableFooter>
            <TableRow>
              <TableHead scope="row">{t.common.total}</TableHead>
              <NumberCells row={totals} fulfilled={fulfilled} />
              <TableCell />
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  );
}
