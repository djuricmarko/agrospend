import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { createUser, removeUser } from './user.ts';

const expense = { date: '1990-03-14', description: 'Seeds', amount: '10.00', currency: 'RSD' };
const terms = {
  quota: 150,
  contractBonus: '8.00',
  quantityBonus: '4.00',
  skinningPrice: '4.50',
  currency: 'USD',
};
const delivery = {
  date: '1990-02-02',
  pelts: 10,
  outOfClass: 0,
  basePrice: '100.00',
  skinning: '45.00',
};

describe('data of different users', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  let owner: Awaited<ReturnType<typeof createUser>>;
  let other: Awaited<ReturnType<typeof createUser>>;

  beforeAll(async () => {
    app = await buildApp({ databaseUrl: inject('databaseUrl') });
    owner = await createUser(app, 'ownership-owner');
    other = await createUser(app, 'ownership-other');
  });

  afterAll(async () => {
    await removeUser(app, 'ownership-owner');
    await removeUser(app, 'ownership-other');
    await app.close();
  });

  const send = (
    user: typeof owner,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    payload?: Record<string, unknown>,
  ) =>
    app.inject({
      method,
      url: `/api${path}`,
      cookies: user.cookies,
      ...(payload && { payload }),
    });

  it('keeps expenses and statistics apart', async () => {
    expect((await send(owner, 'POST', '/expenses', expense)).statusCode).toBe(201);
    const stats = '/stats?year=1990&currency=RSD&today=2000-01-01';

    expect((await send(owner, 'GET', '/expenses')).json()).toMatchObject({ total: 1 });
    expect((await send(owner, 'GET', '/stats/years')).json()).toEqual({ years: [1990] });
    expect((await send(owner, 'GET', stats)).json()).toMatchObject({ total: '10.00', count: 1 });

    expect((await send(other, 'GET', '/expenses')).json()).toEqual({ rows: [], total: 0 });
    expect((await send(other, 'GET', '/stats/years')).json()).toEqual({ years: [] });
    expect((await send(other, 'GET', stats)).json()).toMatchObject({
      total: '0',
      count: 0,
      comparison: { current: '0', previous: '0' },
      topDescriptions: [],
      largest: [],
    });
  });

  it('does not let a request choose the owner', async () => {
    const response = await send(other, 'POST', '/expenses', { ...expense, userId: owner.id });

    // Fastify removes properties that the schema does not know.
    expect(response.statusCode).toBe(201);
    expect((await send(owner, 'GET', '/expenses')).json()).toMatchObject({ total: 1 });
    expect((await send(other, 'GET', '/expenses')).json()).toMatchObject({ total: 1 });
  });

  it('keeps contracts and deliveries apart, also in the same year', async () => {
    await send(owner, 'POST', '/contracts', { year: 1990, ...terms });
    const created = await send(owner, 'POST', '/contracts/1990/deliveries', delivery);
    const { id } = created.json<{ id: number }>();
    const url = `/contracts/1990/deliveries/${String(id)}`;

    // Without a contract of their own.
    expect((await send(other, 'GET', '/contracts')).json()).toEqual({ contracts: [] });
    expect((await send(other, 'PUT', '/contracts/1990', terms)).statusCode).toBe(404);
    const added = await send(other, 'POST', '/contracts/1990/deliveries', delivery);
    expect(added.statusCode).toBe(404);

    // With one for the same year.
    const own = await send(other, 'POST', '/contracts', { year: 1990, ...terms, quota: 20 });
    expect(own.statusCode).toBe(201);
    expect((await send(other, 'PUT', '/contracts/1990', { ...terms, quota: 30 })).statusCode).toBe(
      200,
    );
    expect((await send(other, 'PUT', url, { ...delivery, pelts: 5 })).statusCode).toBe(404);
    expect((await send(other, 'DELETE', url)).statusCode).toBe(404);

    expect((await send(other, 'GET', '/contracts')).json()).toEqual({
      contracts: [{ year: 1990, ...terms, quota: 30, deliveries: [] }],
    });
    expect((await send(owner, 'GET', '/contracts')).json()).toEqual({
      contracts: [{ year: 1990, ...terms, deliveries: [{ id, ...delivery }] }],
    });
  });
});
