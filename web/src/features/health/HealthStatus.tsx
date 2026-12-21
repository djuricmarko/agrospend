import { CircleAlertIcon } from 'lucide-react';
import { Alert, AlertDescription } from '../../components/ui/alert.tsx';
import styles from './HealthStatus.module.css';
import { useHealth } from './useHealth.ts';

export function HealthStatus() {
  const { data, isPending, isError } = useHealth();

  if (isPending) {
    return (
      <p role="status" className={styles.muted}>
        Checking server…
      </p>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertDescription>Server is unreachable.</AlertDescription>
      </Alert>
    );
  }

  return <p role="status">Server status: {data.status}</p>;
}
