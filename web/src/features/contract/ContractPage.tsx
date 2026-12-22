import { PlusIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { buttonVariants } from '../../components/ui/button.tsx';
import { Field, FieldControl } from '../../components/ui/field.tsx';
import { NativeSelect } from '../../components/ui/native-select.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import { Page } from '../../layout/Page.tsx';
import { ContractLoader } from './ContractLoader.tsx';
import styles from './ContractPage.module.css';
import { ContractTiles } from './ContractTiles.tsx';
import { contractTotals } from './contractTotals.ts';
import { DeliveryTable } from './DeliveryTable.tsx';
import type { Contract } from './useContracts.ts';
import { useSelectedContract } from './useSelectedContract.ts';

function ContractDetails({ contract }: { contract: Contract }) {
  const totals = contractTotals(contract);

  return (
    <>
      <ContractTiles contract={contract} totals={totals} />
      <DeliveryTable contract={contract} totals={totals} />
    </>
  );
}

export function ContractPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const selectContract = useSelectedContract();

  return (
    <Page title={t.pages.contract}>
      <ContractLoader>
        {(contracts) => {
          const contract = selectContract(contracts);

          return (
            <>
              <div className={styles.toolbar}>
                {contracts.length > 0 && (
                  <div className={styles.year}>
                    <Field label={t.common.year}>
                      <FieldControl
                        render={
                          <NativeSelect>
                            {!contract && <option value="">{t.contracts.select}</option>}
                            {contracts.map(({ year }) => (
                              <option key={year}>{year}</option>
                            ))}
                          </NativeSelect>
                        }
                        name="year"
                        value={contract ? String(contract.year) : ''}
                        onChange={(event: { currentTarget: { value: string } }) => {
                          void navigate(`/contract?year=${event.currentTarget.value}`, {
                            replace: true,
                          });
                        }}
                      />
                    </Field>
                  </div>
                )}
                <div className={styles.actions}>
                  <Link to="/contract/new" className={buttonVariants({ variant: 'outline' })}>
                    {t.pages.newContract}
                  </Link>
                  {contract && (
                    <>
                      <Link
                        to={`/contract/edit?year=${String(contract.year)}`}
                        className={buttonVariants({ variant: 'outline' })}
                      >
                        {t.pages.editContract}
                      </Link>
                      <Link
                        to={`/contract/deliveries/new?year=${String(contract.year)}`}
                        className={buttonVariants()}
                      >
                        <PlusIcon data-icon="inline-start" />
                        {t.pages.newDelivery}
                      </Link>
                    </>
                  )}
                </div>
              </div>
              {contract ? (
                <ContractDetails contract={contract} />
              ) : (
                <p className={styles.empty}>
                  {contracts.length ? t.contracts.noneForYear : t.contracts.empty}
                </p>
              )}
            </>
          );
        }}
      </ContractLoader>
    </Page>
  );
}
