import { useI18n } from '../../i18n/i18n.ts';
import { Page } from '../../layout/Page.tsx';
import { ExpenseTable } from './ExpenseTable.tsx';

export function ExpensesPage() {
  const { t } = useI18n();

  return (
    <Page title={t.pages.expenses}>
      <ExpenseTable />
    </Page>
  );
}
