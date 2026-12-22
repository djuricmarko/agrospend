import { useSearchParams } from 'react-router';
import { Card, CardContent } from '../../components/ui/card.tsx';
import { Page } from '../../layout/Page.tsx';
import { today } from '../expenses/expenseForm.ts';
import { ContractForm } from './ContractForm.tsx';
import { contractValues, newContractValues } from './contractForms.ts';
import { ContractLoader } from './ContractLoader.tsx';
import { DeliveryForm } from './DeliveryForm.tsx';
import styles from './forms.module.css';
import { useSelectedContract } from './useSelectedContract.ts';

const notFound = <p>There is no contract for this year.</p>;

export function NewContractPage() {
  return (
    <Page title="New contract">
      <ContractLoader>
        {(contracts) => (
          <Card className={styles.card}>
            <CardContent>
              <ContractForm
                initialValues={newContractValues(contracts[0], Number(today().slice(0, 4)))}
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
  const selectContract = useSelectedContract();

  return (
    <Page title="Edit contract">
      <ContractLoader>
        {(contracts) => {
          const contract = selectContract(contracts);

          return contract ? (
            <Card className={styles.card}>
              <CardContent>
                <ContractForm key={contract.year} initialValues={contractValues(contract)} />
              </CardContent>
            </Card>
          ) : (
            notFound
          );
        }}
      </ContractLoader>
    </Page>
  );
}

export function NewDeliveryPage() {
  const selectContract = useSelectedContract();

  return (
    <Page title="Add delivery">
      <ContractLoader>
        {(contracts) => {
          const contract = selectContract(contracts);

          return contract ? <DeliveryForm key={contract.year} contract={contract} /> : notFound;
        }}
      </ContractLoader>
    </Page>
  );
}

export function EditDeliveryPage() {
  const selectContract = useSelectedContract();
  const [searchParams] = useSearchParams();

  return (
    <Page title="Edit delivery">
      <ContractLoader>
        {(contracts) => {
          const contract = selectContract(contracts);
          const delivery = contract?.deliveries.find(
            ({ id }) => String(id) === searchParams.get('id'),
          );

          return contract && delivery ? (
            <DeliveryForm key={delivery.id} contract={contract} delivery={delivery} />
          ) : (
            <p>This delivery does not exist.</p>
          );
        }}
      </ContractLoader>
    </Page>
  );
}
