import { CircleAlertIcon } from 'lucide-react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { Alert, AlertDescription } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import styles from './auth.module.css';
import { useUser } from './useAuth.ts';

/** Shows the nested routes to a signed-in user and the login page to everyone else. */
export function RequireUser() {
  const { t } = useI18n();
  const location = useLocation();
  const { data: user, isError, refetch } = useUser();

  if (user) {
    return <Outlet />;
  }

  if (user === null) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return (
    <main className={styles.page}>
      {isError ? (
        <>
          <Alert variant="destructive" className={styles.card}>
            <CircleAlertIcon />
            <AlertDescription>{t.errors.unreachable}</AlertDescription>
          </Alert>
          <Button variant="outline" onClick={() => void refetch()}>
            {t.common.tryAgain}
          </Button>
        </>
      ) : (
        <p role="status" className={styles.muted}>
          {t.common.loading}
        </p>
      )}
    </main>
  );
}
