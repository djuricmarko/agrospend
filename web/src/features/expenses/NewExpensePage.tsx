import { useI18n } from '../../i18n/i18n.ts';
import { Page } from '../../layout/Page.tsx';
import { ExpenseForm } from './ExpenseForm.tsx';

export function NewExpensePage() {
  const { t } = useI18n();

  return (
    <Page title={t.pages.newExpense} centered>
      <ExpenseForm />
    </Page>
  );
}
