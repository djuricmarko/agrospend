import { CircleAlertIcon } from 'lucide-react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { Alert, AlertDescription } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import styles from './auth.module.css';
import { useUser } from './useAuth.ts';

/** Shows the nested routes to a signed-in user and the login page to everyone else. */
export function RequireUser() {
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
            <AlertDescription>The server is not available.</AlertDescription>
          </Alert>
          <Button variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
        </>
      ) : (
        <p role="status" className={styles.muted}>
          Loading…
        </p>
      )}
    </main>
  );
}
