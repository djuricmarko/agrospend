import { SproutIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, Navigate, useLocation, type Location } from 'react-router';
import { Card, CardContent } from '../../components/ui/card.tsx';
import styles from './auth.module.css';
import { AuthForm } from './AuthForm.tsx';
import { useUser } from './useAuth.ts';

function AuthPage({ title, children }: { title: string; children: ReactNode }) {
  const { data: user, isPending } = useUser();
  const state = useLocation().state as { from?: Location } | null;

  if (isPending) {
    return null;
  }

  if (user) {
    // Back to the page that required a user.
    return <Navigate to={state?.from ?? '/'} replace />;
  }

  return (
    <main className={styles.page}>
      <div className={styles.brand}>
        <span className={styles.logo}>
          <SproutIcon aria-hidden="true" />
        </span>
        AgroSpend
      </div>
      <Card className={styles.card}>
        <CardContent className={styles.content}>
          <h1 className={styles.title}>{title}</h1>
          {children}
        </CardContent>
      </Card>
    </main>
  );
}

/** A link between the two pages that keeps the page to return to. */
function SwitchLink({ to, children }: { to: string; children: ReactNode }) {
  const state = useLocation().state as unknown;

  return (
    <Link to={to} state={state} replace className={styles.link}>
      {children}
    </Link>
  );
}

export function LoginPage() {
  return (
    <AuthPage title="Log in">
      <AuthForm />
      <p className={styles.switch}>
        No account yet? <SwitchLink to="/register">Create one</SwitchLink>
      </p>
    </AuthPage>
  );
}

export function RegisterPage() {
  return (
    <AuthPage title="Create an account">
      <AuthForm isNew />
      <p className={styles.switch}>
        Already have an account? <SwitchLink to="/login">Log in</SwitchLink>
      </p>
    </AuthPage>
  );
}
