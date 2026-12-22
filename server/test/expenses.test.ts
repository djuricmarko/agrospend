import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { expenses } from '../src/db/schema.ts';
import { createUser, removeUser } from './user.ts';

const valid = { date: '2026-03-14', description: 'Seeds', amount: '1250.50', currency: 'RSD' };

describe('POST /api/expenses', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  let user: Awaited<ReturnType<typeof createUser>>;

  beforeAll(async () => {
    app = await buildApp({ databaseUrl: inject('databaseUrl') });
    user = await createUser(app, 'expenses-test');
  });

  afterAll(async () => {
    await removeUser(app, 'expenses-test');
    await app.close();
  });

  const post = (payload: Record<string, unknown>) =>
    app.inject({ method: 'POST', url: '/api/expenses', payload, cookies: user.cookies });

  it('stores the expense and returns it', async () => {
    const response = await post({ ...valid, description: '  Seeds  ' });
    const body = response.json<{ id: number }>();

    expect(response.statusCode).toBe(201);
    expect(body).toEqual({ id: body.id, ...valid });
    expect(await app.db.select().from(expenses).where(eq(expenses.id, body.id))).toEqual([
      { ...body, userId: user.id },
    ]);
  });

  it.each([
    ['a missing date', { date: undefined }],
    ['a date that does not exist', { date: '2026-02-30' }],
    ['year zero', { date: '0000-01-01' }],
    ['a blank description', { description: '   ' }],
    ['a NUL character', { description: 'a\u0000b' }],
    ['a description that is too long', { description: 'a'.repeat(201) }],
    ['a zero amount', { amount: '0.00' }],
    ['a negative amount', { amount: '-5' }],
    ['more than two decimals', { amount: '1.005' }],
    ['an amount that does not fit the column', { amount: '10000000000' }],
    ['a lowercase currency', { currency: 'rsd' }],
  ])('rejects %s', async (_name, change) => {
    const response = await post({ ...valid, ...change });

    expect(response.statusCode).toBe(400);
  });
});
