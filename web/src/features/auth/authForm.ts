import type { Credentials } from './useAuth.ts';

export interface AuthValues extends Credentials {
  /** The password again. Only a new user enters it. */
  repeated: string;
}

export type AuthErrors = Partial<Record<keyof AuthValues, string>>;

const usernameHint = '3 to 32 letters (a-z), digits, dots, dashes or underscores.';
const minPasswordLength = 8;
export const maxPasswordLength = 200;

/** The rules for a new user match the server's, which validates the request again. */
export function validateAuth(values: AuthValues, { isNew }: { isNew: boolean }): AuthErrors {
  const errors: AuthErrors = {};
  const username = values.username.trim();

  if (!username) {
    errors.username = 'Enter a username.';
  } else if (isNew && !/^[A-Za-z0-9._-]{3,32}$/.test(username)) {
    errors.username = `Use ${usernameHint}`;
  }

  if (!values.password) {
    errors.password = 'Enter a password.';
  } else if (isNew && values.password.length < minPasswordLength) {
    errors.password = `Use at least ${String(minPasswordLength)} characters.`;
  }

  if (isNew && values.repeated !== values.password) {
    errors.repeated = 'The passwords do not match.';
  }

  return errors;
}
