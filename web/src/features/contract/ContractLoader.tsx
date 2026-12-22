import type { ReactNode } from 'react';
import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import { useContracts, type Contract } from './useContracts.ts';

/** Renders its children with the contracts once they are loaded. */
export function ContractLoader({ children }: { children: (contracts: Contract[]) => ReactNode }) {
  const { t } = useI18n();
  const { data, isError, refetch } = useContracts();

  return (
    <>
      {isError && (
        <Alert variant="destructive">
          <AlertTitle>{t.contracts.loadFailed}</AlertTitle>
          <AlertDescription>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              {t.common.tryAgain}
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {!data && !isError && <p role="status">{t.common.loading}</p>}
      {data && children(data)}
    </>
  );
}
