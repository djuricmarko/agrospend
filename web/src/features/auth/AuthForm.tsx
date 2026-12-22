import { CircleAlertIcon } from 'lucide-react';
import { useState, type SubmitEvent } from 'react';
import { ApiError } from '../../api/client.ts';
import { Alert, AlertDescription } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Field } from '../../components/ui/field.tsx';
import { Input } from '../../components/ui/input.tsx';
import type { Messages } from '../../i18n/en.ts';
import { useI18n } from '../../i18n/i18n.ts';
import styles from './auth.module.css';
import { maxPasswordLength, validateAuth, type AuthValues } from './authForm.ts';
import { useSignIn } from './useAuth.ts';

function failureMessage(error: Error, t: Messages) {
  if (!(error instanceof ApiError) || error.status >= 500) {
    return t.errors.unavailable;
  }

  return error.status === 401 ? t.auth.wrongCredentials : t.errors.rejected;
}

/** Logs in, or creates a new user. The page redirects once there is a user. */
export function AuthForm({ isNew = false }: { isNew?: boolean }) {
  const { t } = useI18n();
  const [values, setValues] = useState<AuthValues>({ username: '', password: '', repeated: '' });
  const [submitted, setSubmitted] = useState(false);
  const { mutate, reset, error, isPending } = useSignIn({ isNew });

  // Errors appear on the first submit and then follow the input.
  const errors = submitted ? validateAuth(values, { isNew }, t) : {};
  const isTaken = error instanceof ApiError && error.status === 409;

  const bind = (name: keyof AuthValues) => ({
    name,
    value: values[name],
    onChange: (event: { currentTarget: { value: string } }) => {
      const { value } = event.currentTarget;
      setValues((current) => ({ ...current, [name]: value }));
      // The server's answer was about the previous input.
      reset();
    },
  });

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);

    const [invalid] = Object.keys(validateAuth(values, { isNew }, t));

    if (invalid) {
      const control = event.currentTarget.elements.namedItem(invalid);
      (control as HTMLElement).focus();
      return;
    }

    mutate({ username: values.username.trim(), password: values.password });
  };

  return (
    <form
      aria-label={isNew ? t.auth.createAccountTitle : t.auth.logIn}
      noValidate
      onSubmit={handleSubmit}
    >
      <fieldset className={styles.fields} disabled={isPending}>
        {error && !isTaken && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{failureMessage(error, t)}</AlertDescription>
          </Alert>
        )}
        <Field
          label={t.auth.username}
          error={errors.username ?? (isTaken ? t.auth.usernameTaken : undefined)}
        >
          <Input
            type="text"
            required
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            {...bind('username')}
          />
        </Field>
        <Field label={t.auth.password} error={errors.password}>
          <Input
            type="password"
            required
            maxLength={maxPasswordLength}
            autoComplete={isNew ? 'new-password' : 'current-password'}
            {...bind('password')}
          />
        </Field>
        {isNew && (
          <Field label={t.auth.repeatPassword} error={errors.repeated}>
            <Input
              type="password"
              required
              maxLength={maxPasswordLength}
              autoComplete="new-password"
              {...bind('repeated')}
            />
          </Field>
        )}
        <Button type="submit">
          {isNew
            ? isPending
              ? t.auth.creatingAccount
              : t.auth.createAccount
            : isPending
              ? t.auth.loggingIn
              : t.auth.logIn}
        </Button>
      </fieldset>
    </form>
  );
}
