import { Card, CardContent } from '../../components/ui/card.tsx';
import { Page } from '../../layout/Page.tsx';

export function ExpensesPage() {
  return (
    <Page title="Expenses">
      <Card>
        <CardContent>The expense list is not available yet.</CardContent>
      </Card>
    </Page>
  );
}
