import type { ReactNode } from 'react';
import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { useContracts, type Contract } from './useContracts.ts';

/** Renders its children with the contracts once they are loaded. */
export function ContractLoader({ children }: { children: (contracts: Contract[]) => ReactNode }) {
  const { data, isError, refetch } = useContracts();

  return (
    <>
      {isError && (
        <Alert variant="destructive">
          <AlertTitle>Could not load the contracts</AlertTitle>
          <AlertDescription>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {!data && !isError && <p role="status">Loading…</p>}
      {data && children(data)}
    </>
  );
}
