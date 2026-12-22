import { useSearchParams } from 'react-router';
import type { Contract } from './useContracts.ts';

export function useSelectedContract() {
  const [searchParams] = useSearchParams();
  const year = searchParams.get('year');

  return (contracts: Contract[]) =>
    year === null ? contracts[0] : contracts.find((contract) => String(contract.year) === year);
}
