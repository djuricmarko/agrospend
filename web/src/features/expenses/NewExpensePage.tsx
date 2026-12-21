import { Card, CardContent } from '../../components/ui/card.tsx';
import { Page } from '../../layout/Page.tsx';
import { ExpenseForm } from './ExpenseForm.tsx';
import styles from './ExpenseForm.module.css';

export function NewExpensePage() {
  return (
    <Page title="Add expense">
      <Card className={styles.card}>
        <CardContent>
          <ExpenseForm />
        </CardContent>
      </Card>
    </Page>
  );
}
