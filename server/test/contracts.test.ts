import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { contracts, deliveries } from '../src/db/schema.ts';

const terms = {
  quota: 150,
  contractBonus: '8.00',
  quantityBonus: '4.00',
  skinningPrice: '4.50',
  currency: 'USD',
};
const delivery = {
  date: '1993-02-02',
  pelts: 67,
  outOfClass: 1,
  basePrice: '2144.00',
  skinning: '297.00',
};
// Years that no real contract uses.
const years = [1993, 1994];

describe('contracts', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  const clear = async () => {
    await app.db.delete(deliveries).where(inArray(deliveries.contractYear, years));
    await app.db.delete(contracts).where(inArray(contracts.year, years));
  };

  beforeAll(async () => {
    app = await buildApp({ databaseUrl: inject('databaseUrl') });
    await clear();
    await app.db.insert(contracts).values({ year: 1993, ...terms });
  });

  afterAll(async () => {
    await clear();
    await app.close();
  });

  const send = (method: 'POST' | 'PUT', url: string, payload: Record<string, unknown>) =>
    app.inject({ method, url: `/api/contracts${url}`, payload });

  const remove = (url: string) => app.inject({ method: 'DELETE', url: `/api/contracts${url}` });

  async function load() {
    const response = await app.inject({ method: 'GET', url: '/api/contracts' });
    expect(response.statusCode).toBe(200);

    return response
      .json<{ contracts: { year: number; deliveries: { date: string }[] }[] }>()
      .contracts.filter(({ year }) => years.includes(year));
  }

  it('creates one contract per year, updates it and lists the newest first', async () => {
    const created = await send('POST', '', { year: 1994, ...terms });
    expect(created.statusCode).toBe(201);
    expect(created.json()).toEqual({ year: 1994, ...terms });

    expect((await send('POST', '', { year: 1994, ...terms })).statusCode).toBe(409);

    const updated = await send('PUT', '/1994', { ...terms, quota: 200 });
    expect(updated.statusCode).toBe(200);
    expect(await load()).toMatchObject([
      { year: 1994, quota: 200 },
      { year: 1993, quota: 150 },
    ]);
  });

  it('stores deliveries and lists them by date with their contract', async () => {
    const later = await send('POST', '/1993/deliveries', { ...delivery, date: '1993-10-10' });
    const earlier = await send('POST', '/1993/deliveries', delivery);
    expect([later.statusCode, earlier.statusCode]).toEqual([201, 201]);
    expect(earlier.json()).toEqual({ id: expect.any(Number) as number, ...delivery });

    const contract = (await load()).find(({ year }) => year === 1993);
    expect(contract?.deliveries).toEqual([earlier.json(), later.json()]);
  });

  it('updates and deletes a delivery', async () => {
    const created = await send('POST', '/1993/deliveries', { ...delivery, date: '1993-05-15' });
    const { id } = created.json<{ id: number }>();
    const url = `/1993/deliveries/${String(id)}`;
    const change = { ...delivery, date: '1993-05-16', pelts: 23, outOfClass: 0 };

    const updated = await send('PUT', url, change);
    expect(updated.statusCode).toBe(200);
    expect(updated.json()).toEqual({ id, ...change });

    // The same rules as for a new delivery.
    expect((await send('PUT', url, { ...change, date: '1994-05-16' })).statusCode).toBe(400);
    expect((await send('PUT', url, { ...change, outOfClass: 24 })).statusCode).toBe(400);
    // Another contract cannot reach it.
    const otherUrl = `/1994/deliveries/${String(id)}`;
    const moved = await send('PUT', otherUrl, { ...change, date: '1994-05-16' });
    expect(moved.statusCode).toBe(404);
    expect((await remove(otherUrl)).statusCode).toBe(404);

    const stored = () => app.db.select().from(deliveries).where(eq(deliveries.id, id));
    expect(await stored()).toEqual([{ id, contractYear: 1993, ...change }]);
    expect((await remove(url)).statusCode).toBe(204);
    expect(await stored()).toEqual([]);
    expect((await remove(url)).statusCode).toBe(404);
    expect((await send('PUT', url, change)).statusCode).toBe(404);
  });

  it('returns 404 for a year without a contract', async () => {
    expect((await send('PUT', '/1995', terms)).statusCode).toBe(404);
    const response = await send('POST', '/1995/deliveries', { ...delivery, date: '1995-02-02' });
    expect(response.statusCode).toBe(404);
  });

  it.each([
    ['a zero quota', { quota: 0 }],
    ['a bonus over 100%', { contractBonus: '100.01' }],
    ['a negative bonus', { quantityBonus: '-1' }],
    ['a skinning price with three decimals', { skinningPrice: '4.505' }],
    ['a lowercase currency', { currency: 'usd' }],
  ])('rejects a contract with %s', async (_name, change) => {
    expect((await send('PUT', '/1993', { ...terms, ...change })).statusCode).toBe(400);
  });

  it.each([
    ['a date in another year', { date: '1994-02-02' }],
    ['no pelts', { pelts: 0, outOfClass: 0 }],
    ['more pelts out of class than delivered', { outOfClass: 68 }],
    ['a negative price', { basePrice: '-1' }],
    ['a price that does not fit the column', { basePrice: '100000000' }],
    ['no skinning amount', { skinning: undefined }],
  ])('rejects a delivery with %s', async (_name, change) => {
    expect((await send('POST', '/1993/deliveries', { ...delivery, ...change })).statusCode).toBe(
      400,
    );
  });
});
