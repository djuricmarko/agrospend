import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { sessions, users } from '../src/db/schema.ts';
import { createUser, removeUser } from './user.ts';

const names = ['auth-test', 'auth-test-new', 'auth-test-other'];
const credentials = { username: 'auth-test', password: 'password' };

describe('authentication', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  let user: Awaited<ReturnType<typeof createUser>>;

  beforeAll(async () => {
    app = await buildApp({ databaseUrl: inject('databaseUrl') });
    for (const name of names) {
      await removeUser(app, name);
    }
    user = await createUser(app, 'auth-test');
  });

  afterAll(async () => {
    for (const name of names) {
      await removeUser(app, name);
    }
    await app.close();
  });

  const post = (path: string, payload: Record<string, unknown>) =>
    app.inject({ method: 'POST', url: `/api/auth/${path}`, payload });

  const me = async (cookies: Record<string, string> = {}) =>
    (await app.inject({ method: 'GET', url: '/api/auth/me', cookies })).json<unknown>();

  it('registers a user, starts a session and stores no plain secrets', async () => {
    const response = await post('register', { username: 'Auth-Test-New', password: 'lozinka čšž' });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({ username: 'auth-test-new', language: 'en' });

    const [cookie] = response.cookies;
    expect(cookie).toMatchObject({ name: 'session', httpOnly: true, sameSite: 'Lax' });
    const session = cookie?.value ?? '';
    expect(await me({ session })).toEqual({ user: { username: 'auth-test-new', language: 'en' } });

    const [stored] = await app.db.select().from(users).where(eq(users.username, 'auth-test-new'));
    expect(stored?.passwordHash).not.toContain('lozinka');
    const tokens = await app.db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, stored?.id ?? 0));
    expect(tokens).toHaveLength(1);
    expect(tokens[0]?.tokenHash).not.toBe(session);
  });

  it('rejects a taken username, also in another letter case', async () => {
    const response = await post('register', { username: 'AUTH-test', password: 'password' });

    expect(response.statusCode).toBe(409);
    expect(response.cookies).toEqual([]);
  });

  it.each([
    ['a short username', { username: 'ab' }],
    ['a username with a space', { username: 'auth test' }],
    ['a short password', { password: '1234567' }],
    ['a missing password', { password: undefined }],
    ['an unknown language', { language: 'de' }],
  ])('does not register %s', async (_name, change) => {
    const response = await post('register', {
      username: 'auth-test-other',
      password: 'password',
      ...change,
    });

    expect(response.statusCode).toBe(400);
  });

  it('logs in without regard to the letter case of the username', async () => {
    const response = await post('login', { ...credentials, username: 'Auth-Test' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ username: 'auth-test', language: 'en' });
    expect(await me({ session: response.cookies[0]?.value ?? '' })).toEqual({
      user: { username: 'auth-test', language: 'en' },
    });
  });

  it('answers a wrong password and an unknown user the same way', async () => {
    const wrong = await post('login', { ...credentials, password: 'Password' });
    const unknown = await post('login', { ...credentials, username: 'auth-test-nobody' });

    expect(wrong.statusCode).toBe(401);
    expect(wrong.cookies).toEqual([]);
    expect(unknown.statusCode).toBe(401);
    expect(unknown.json()).toEqual(wrong.json());
  });

  it('remembers the language of each user', async () => {
    const other = await post('register', {
      username: 'auth-test-other',
      password: 'password',
      language: 'sr',
    });
    expect(other.json()).toEqual({ username: 'auth-test-other', language: 'sr' });

    const choose = (language: string) =>
      app.inject({
        method: 'PATCH',
        url: '/api/auth/me',
        cookies: { session: other.cookies[0]?.value ?? '' },
        payload: { language },
      });
    expect((await choose('en')).json()).toEqual({ username: 'auth-test-other', language: 'en' });
    expect((await choose('sr')).statusCode).toBe(200);
    expect((await choose('de')).statusCode).toBe(400);

    // Also in a new session, and only for this user.
    const again = await post('login', { username: 'auth-test-other', password: 'password' });
    expect(again.json()).toEqual({ username: 'auth-test-other', language: 'sr' });
    expect(await me(user.cookies)).toEqual({ user: { username: 'auth-test', language: 'en' } });
  });

  it('ends the session on logout', async () => {
    const { cookies } = await login();
    const response = await app.inject({ method: 'POST', url: '/api/auth/logout', cookies });

    expect(response.statusCode).toBe(204);
    expect(response.cookies[0]).toMatchObject({ name: 'session', value: '' });
    expect(await me(cookies)).toEqual({ user: null });
    // Other sessions of the user go on.
    expect(await me(user.cookies)).toEqual({ user: { username: 'auth-test', language: 'en' } });
  });

  it('does not accept an expired session', async () => {
    const { id, cookies } = await createUser(app, 'auth-test-other');
    await app.db
      .update(sessions)
      .set({ expiresAt: new Date(Date.now() - 1000) })
      .where(eq(sessions.userId, id));

    expect(await me(cookies)).toEqual({ user: null });
    expect((await app.inject({ url: '/api/expenses', cookies })).statusCode).toBe(401);
  });

  it('marks the cookie as secure when asked to', async () => {
    const secure = await buildApp({ databaseUrl: inject('databaseUrl'), secureCookies: true });
    const response = await secure.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: credentials,
    });
    await secure.close();

    expect(response.cookies[0]).toMatchObject({ name: 'session', secure: true });
  });

  it.each([
    ['PATCH', '/auth/me'],
    ['GET', '/expenses'],
    ['POST', '/expenses'],
    ['GET', '/stats/years'],
    ['GET', '/stats'],
    ['GET', '/contracts'],
    ['POST', '/contracts'],
    ['PUT', '/contracts/1993'],
    ['POST', '/contracts/1993/deliveries'],
    ['PUT', '/contracts/1993/deliveries/1'],
    ['DELETE', '/contracts/1993/deliveries/1'],
  ] as const)('requires a user for %s %s', async (method, path) => {
    const url = `/api${path}`;

    expect((await app.inject({ method, url })).statusCode).toBe(401);
    const forged = await app.inject({ method, url, cookies: { session: 'forged' } });
    expect(forged.statusCode).toBe(401);
  });

  async function login() {
    const response = await post('login', credentials);

    return { cookies: { session: response.cookies[0]?.value ?? '' } };
  }
});
