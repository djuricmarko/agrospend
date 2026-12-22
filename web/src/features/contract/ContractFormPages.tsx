import { useSearchParams } from 'react-router';
import { Card, CardContent } from '../../components/ui/card.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import { Page } from '../../layout/Page.tsx';
import { today } from '../expenses/expenseForm.ts';
import { ContractForm } from './ContractForm.tsx';
import { contractValues, newContractValues } from './contractForms.ts';
import { ContractLoader } from './ContractLoader.tsx';
import { DeliveryForm } from './DeliveryForm.tsx';
import styles from './forms.module.css';
import { useSelectedContract } from './useSelectedContract.ts';

function NoContract() {
  const { t } = useI18n();

  return <p>{t.contracts.noneForYear}</p>;
}

export function NewContractPage() {
  const { t, format } = useI18n();

  return (
    <Page title={t.pages.newContract}>
      <ContractLoader>
        {(contracts) => (
          <Card className={styles.card}>
            <CardContent>
              <ContractForm
                initialValues={newContractValues(contracts[0], Number(today().slice(0, 4)), format)}
                otherYears={contracts.map(({ year }) => year)}
              />
            </CardContent>
          </Card>
        )}
      </ContractLoader>
    </Page>
  );
}

export function EditContractPage() {
  const { t, format } = useI18n();
  const selectContract = useSelectedContract();

  return (
    <Page title={t.pages.editContract}>
      <ContractLoader>
        {(contracts) => {
          const contract = selectContract(contracts);

          return contract ? (
            <Card className={styles.card}>
              <CardContent>
                <ContractForm
                  key={contract.year}
                  initialValues={contractValues(contract, format)}
                />
              </CardContent>
            </Card>
          ) : (
            <NoContract />
          );
        }}
      </ContractLoader>
    </Page>
  );
}

export function NewDeliveryPage() {
  const { t } = useI18n();
  const selectContract = useSelectedContract();

  return (
    <Page title={t.pages.newDelivery}>
      <ContractLoader>
        {(contracts) => {
          const contract = selectContract(contracts);

          return contract ? (
            <DeliveryForm key={contract.year} contract={contract} />
          ) : (
            <NoContract />
          );
        }}
      </ContractLoader>
    </Page>
  );
}

export function EditDeliveryPage() {
  const { t } = useI18n();
  const selectContract = useSelectedContract();
  const [searchParams] = useSearchParams();

  return (
    <Page title={t.pages.editDelivery}>
      <ContractLoader>
        {(contracts) => {
          const contract = selectContract(contracts);
          const delivery = contract?.deliveries.find(
            ({ id }) => String(id) === searchParams.get('id'),
          );

          return contract && delivery ? (
            <DeliveryForm key={delivery.id} contract={contract} delivery={delivery} />
          ) : (
            <p>{t.deliveries.notFound}</p>
          );
        }}
      </ContractLoader>
    </Page>
  );
}
