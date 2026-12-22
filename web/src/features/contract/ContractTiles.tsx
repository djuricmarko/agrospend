import { formatRounded } from '../dashboard/format.ts';
import { Tile } from '../dashboard/StatTiles.tsx';
import styles from './ContractPage.module.css';
import type { ContractTotals } from './contractTotals.ts';
import { formatCents, formatPercentage } from './format.ts';
import type { Contract } from './useContracts.ts';

export function ContractTiles({
  contract,
  totals,
}: {
  contract: Contract;
  totals: ContractTotals;
}) {
  const { currency } = contract;
  const { fulfilled, pelts, rows } = totals;
  const contractBonus = `${formatPercentage(contract.contractBonus)}: ${formatCents(totals.contractBonus)}`;
  const quantityBonus = `${formatPercentage(contract.quantityBonus)}: ${formatCents(totals.quantityBonus)}`;

  return (
    <dl className={styles.tiles}>
      <Tile
        label="Pelts delivered"
        value={`${formatRounded(pelts)} / ${formatRounded(contract.quota)}`}
        note={
          <>
            <progress
              className={styles.progress}
              aria-label="Contract progress"
              value={Math.min(pelts, contract.quota)}
              max={contract.quota}
            />
            {fulfilled ? 'Contract fulfilled' : `${formatRounded(totals.remaining)} to go`}
          </>
        }
      />
      <Tile
        label="Total"
        value={`${formatCents(totals.total)} ${currency}`}
        note={`${String(rows.length)} ${rows.length === 1 ? 'delivery' : 'deliveries'}`}
      />
      <Tile
        label="Bonuses"
        value={`${formatCents(totals.quantityBonus + (fulfilled ? totals.contractBonus : 0))} ${currency}`}
        note={
          fulfilled
            ? `${contractBonus} + ${quantityBonus}`
            : `${quantityBonus}. When fulfilled, also ${contractBonus}`
        }
      />
      <Tile
        label="Average per pelt"
        value={totals.average === null ? '—' : `${formatCents(totals.average)} ${currency}`}
        note={`${formatRounded(totals.outOfClass)} out of class`}
      />
    </dl>
  );
}
