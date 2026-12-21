import { Page } from '../../layout/Page.tsx';
import { ExpenseTable } from './ExpenseTable.tsx';

export function ExpensesPage() {
  return (
    <Page title="Expenses">
      <ExpenseTable />
    </Page>
  );
}
