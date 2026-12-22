import { formatAmount } from '../dashboard/format.ts';

export const formatCents = (cents: number) => formatAmount(cents / 100);
/** "8.00" is "8%". */
export const formatPercentage = (percentage: string) => `${String(Number(percentage))}%`;
