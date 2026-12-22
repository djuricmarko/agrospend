import { useSearchParams } from 'react-router';
import type { Contract } from './useContracts.ts';

/** Picks the contract of the `year` in the URL, or the newest one when there is no year. */
export function useSelectedContract() {
  const [searchParams] = useSearchParams();
  const year = searchParams.get('year');

  return (contracts: Contract[]) =>
    year === null ? contracts[0] : contracts.find((contract) => String(contract.year) === year);
}
