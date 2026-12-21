import { Card, CardContent } from '../../components/ui/card.tsx';
import { Page } from '../../layout/Page.tsx';
import { HealthStatus } from '../health/HealthStatus.tsx';

export function DashboardPage() {
  return (
    <Page title="Dashboard">
      <Card>
        <CardContent>
          <HealthStatus />
        </CardContent>
      </Card>
    </Page>
  );
}
