import type { Contract, ContractTerms, NewDelivery } from './useContracts.ts';

const toCents = (amount: string) => Math.round(Number(amount) * 100);

const percentOf = (cents: number, percentage: string) =>
  Math.round((cents * toCents(percentage)) / 10_000);

export function skinningCents(terms: ContractTerms, pelts: number, outOfClass: number) {
  return Math.max(pelts - outOfClass, 0) * toCents(terms.skinningPrice);
}

export function deliveryAmounts(
  terms: ContractTerms,
  delivery: Pick<NewDelivery, 'pelts' | 'basePrice' | 'skinning'>,
  fulfilled: boolean,
) {
  const base = toCents(delivery.basePrice);
  const skinning = toCents(delivery.skinning);
  const contractBonus = percentOf(base, terms.contractBonus);
  const quantityBonus = percentOf(base, terms.quantityBonus);
  const total = base + skinning + quantityBonus + (fulfilled ? contractBonus : 0);

  return { base, skinning, contractBonus, quantityBonus, total, average: total / delivery.pelts };
}

export function contractTotals(contract: Contract) {
  const pelts = contract.deliveries.reduce((sum, delivery) => sum + delivery.pelts, 0);
  const fulfilled = pelts >= contract.quota;
  const rows = contract.deliveries.map((delivery) => ({
    ...delivery,
    ...deliveryAmounts(contract, delivery, fulfilled),
  }));
  const sum = (
    key: 'outOfClass' | 'base' | 'skinning' | 'contractBonus' | 'quantityBonus' | 'total',
  ) => rows.reduce((result, row) => result + row[key], 0);
  const total = sum('total');

  return {
    rows,
    pelts,
    fulfilled,
    remaining: Math.max(contract.quota - pelts, 0),
    outOfClass: sum('outOfClass'),
    base: sum('base'),
    skinning: sum('skinning'),
    contractBonus: sum('contractBonus'),
    quantityBonus: sum('quantityBonus'),
    total,
    average: pelts ? total / pelts : null,
  };
}

export type ContractTotals = ReturnType<typeof contractTotals>;
