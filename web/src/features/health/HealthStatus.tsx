import { CircleAlertIcon } from 'lucide-react';
import { Alert, AlertDescription } from '../../components/ui/alert.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import styles from './HealthStatus.module.css';
import { useHealth } from './useHealth.ts';

export function HealthStatus() {
  const { t } = useI18n();
  const { data, isPending, isError } = useHealth();

  if (isPending) {
    return (
      <p role="status" className={styles.muted}>
        {t.health.checking}
      </p>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertDescription>{t.health.unreachable}</AlertDescription>
      </Alert>
    );
  }

  return <p role="status">{t.health.status(data.status)}</p>;
}
