import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { expenses } from '../src/db/schema.ts';

const valid = { date: '2026-03-14', description: 'Seeds', amount: '1250.50', currency: 'RSD' };

describe('POST /api/expenses', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  const createdIds: number[] = [];

  beforeAll(async () => {
    app = await buildApp({ databaseUrl: inject('databaseUrl') });
  });

  afterAll(async () => {
    for (const id of createdIds) {
      await app.db.delete(expenses).where(eq(expenses.id, id));
    }
    await app.close();
  });

  const post = (payload: Record<string, unknown>) =>
    app.inject({ method: 'POST', url: '/api/expenses', payload });

  it('stores the expense and returns it', async () => {
    const response = await post({ ...valid, description: '  Seeds  ' });
    const body = response.json<{ id: number }>();
    createdIds.push(body.id);

    expect(response.statusCode).toBe(201);
    expect(body).toEqual({ id: body.id, ...valid });
    expect(await app.db.select().from(expenses).where(eq(expenses.id, body.id))).toEqual([body]);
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
