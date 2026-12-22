import { Card, CardContent } from '../../components/ui/card.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import { Page } from '../../layout/Page.tsx';
import { ExpenseForm } from './ExpenseForm.tsx';
import styles from './ExpenseForm.module.css';

export function NewExpensePage() {
  const { t } = useI18n();

  return (
    <Page title={t.pages.newExpense}>
      <Card className={styles.card}>
        <CardContent>
          <ExpenseForm />
        </CardContent>
      </Card>
    </Page>
  );
}
