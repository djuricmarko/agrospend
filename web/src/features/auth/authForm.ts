import type { Messages } from '../../i18n/en.ts';
import type { Credentials } from './useAuth.ts';

export interface AuthValues extends Credentials {
  /** The password again. Only a new user enters it. */
  repeated: string;
}

export type AuthErrors = Partial<Record<keyof AuthValues, string>>;

const minPasswordLength = 8;
export const maxPasswordLength = 200;

/** The rules for a new user match the server's, which validates the request again. */
export function validateAuth(
  values: AuthValues,
  { isNew }: { isNew: boolean },
  t: Messages,
): AuthErrors {
  const errors: AuthErrors = {};
  const username = values.username.trim();

  if (!username) {
    errors.username = t.auth.enterUsername;
  } else if (isNew && !/^[A-Za-z0-9._-]{3,32}$/.test(username)) {
    errors.username = t.auth.usernameRules;
  }

  if (!values.password) {
    errors.password = t.auth.enterPassword;
  } else if (isNew && values.password.length < minPasswordLength) {
    errors.password = t.auth.passwordLength(minPasswordLength);
  }

  if (isNew && values.repeated !== values.password) {
    errors.repeated = t.auth.passwordsDiffer;
  }

  return errors;
}
