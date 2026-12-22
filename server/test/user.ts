import { eq } from 'drizzle-orm';
import type { buildApp } from '../src/app.ts';
import { contracts, deliveries, expenses, users } from '../src/db/schema.ts';

type App = Awaited<ReturnType<typeof buildApp>>;

/** Deletes the user, if there is one, with all their data. */
export async function removeUser(app: App, username: string) {
  const [user] = await app.db.select().from(users).where(eq(users.username, username));

  if (user) {
    await app.db.delete(deliveries).where(eq(deliveries.userId, user.id));
    await app.db.delete(contracts).where(eq(contracts.userId, user.id));
    await app.db.delete(expenses).where(eq(expenses.userId, user.id));
    await app.db.delete(users).where(eq(users.id, user.id));
  }
}

/**
 * Registers a user and returns the id and the cookies of the session. Test files run in parallel on
 * one database, so each one needs its own usernames.
 */
export async function createUser(app: App, username: string) {
  await removeUser(app, username);

  const response = await app.inject({
    method: 'POST',
    url: '/api/auth/register',
    payload: { username, password: 'password' },
  });
  const [user] = await app.db.select().from(users).where(eq(users.username, username));
  const session = response.cookies.find(({ name }) => name === 'session');

  if (!user || !session) {
    throw new Error(`could not register ${username}: ${response.body}`);
  }

  return { id: user.id, cookies: { session: session.value } };
}
