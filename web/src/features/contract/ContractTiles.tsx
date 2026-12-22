import { useI18n } from '../../i18n/i18n.ts';
import { Tile } from '../dashboard/StatTiles.tsx';
import styles from './ContractPage.module.css';
import type { ContractTotals } from './contractTotals.ts';
import type { Contract } from './useContracts.ts';

export function ContractTiles({
  contract,
  totals,
}: {
  contract: Contract;
  totals: ContractTotals;
}) {
  const { t, format } = useI18n();
  const { currency } = contract;
  const { fulfilled, pelts, rows } = totals;
  const contractBonus = `${format.percentage(contract.contractBonus)}: ${format.cents(totals.contractBonus)}`;
  const quantityBonus = `${format.percentage(contract.quantityBonus)}: ${format.cents(totals.quantityBonus)}`;

  return (
    <dl className={styles.tiles}>
      <Tile
        label={t.contracts.delivered}
        value={`${format.rounded(pelts)} / ${format.rounded(contract.quota)}`}
        note={
          <>
            <progress
              className={styles.progress}
              aria-label={t.contracts.progress}
              value={Math.min(pelts, contract.quota)}
              max={contract.quota}
            />
            {fulfilled
              ? t.contracts.fulfilled
              : t.contracts.remaining(format.rounded(totals.remaining))}
          </>
        }
      />
      <Tile
        label={t.common.total}
        value={`${format.cents(totals.total)} ${currency}`}
        note={t.deliveries.count(rows.length)}
      />
      <Tile
        label={t.contracts.bonuses}
        value={`${format.cents(totals.quantityBonus + (fulfilled ? totals.contractBonus : 0))} ${currency}`}
        note={
          fulfilled
            ? `${contractBonus} + ${quantityBonus}`
            : t.contracts.bonusesWhenFulfilled(quantityBonus, contractBonus)
        }
      />
      <Tile
        label={t.contracts.averagePerPelt}
        value={totals.average === null ? '—' : `${format.cents(totals.average)} ${currency}`}
        note={t.contracts.outOfClassCount(format.rounded(totals.outOfClass))}
      />
    </dl>
  );
}
