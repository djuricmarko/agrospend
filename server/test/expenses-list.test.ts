import { inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { expenses } from '../src/db/schema.ts';

// Other test files use the same table, so every request here is narrowed to these rows.
const marker = 'list-test';
const fixtures = [
  { date: '2001-01-01', description: `${marker} Zob`, amount: '30.00', currency: 'RSD' },
  { date: '2001-01-02', description: `${marker} čaj`, amount: '10.00', currency: 'EUR' },
  { date: '2001-01-03', description: `${marker} Alat 100%`, amount: '200.00', currency: 'RSD' },
  { date: '2001-01-03', description: `${marker} Dizel`, amount: '9.50', currency: 'USD' },
];

interface Body {
  rows: { id: number; description: string }[];
  total: number;
}

describe('GET /api/expenses', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  let ids: number[] = [];

  beforeAll(async () => {
    app = await buildApp({ databaseUrl: inject('databaseUrl') });
    const created = await app.db.insert(expenses).values(fixtures).returning({ id: expenses.id });
    ids = created.map(({ id }) => id);
  });

  afterAll(async () => {
    await app.db.delete(expenses).where(inArray(expenses.id, ids));
    await app.close();
  });

  const get = (query: Record<string, string>) =>
    app.inject({ method: 'GET', url: '/api/expenses', query: { search: marker, ...query } });

  /** The descriptions without the marker, and the total. */
  async function list(query: Record<string, string> = {}) {
    const response = await get(query);
    expect(response.statusCode).toBe(200);
    const { rows, total } = response.json<Body>();

    return { names: rows.map((row) => row.description.replace(`${marker} `, '')), total };
  }

  it('returns the newest first, with the last inserted first within a day', async () => {
    expect(await list()).toEqual({ names: ['Dizel', 'Alat 100%', 'čaj', 'Zob'], total: 4 });
  });

  it('returns one page and the total of all pages', async () => {
    expect(await list({ page: '2', pageSize: '3' })).toEqual({ names: ['Zob'], total: 4 });
    expect(await list({ page: '3', pageSize: '3' })).toEqual({ names: [], total: 4 });
  });

  it('sorts amounts as numbers', async () => {
    const { names } = await list({ sortBy: 'amount', sortOrder: 'asc' });

    expect(names).toEqual(['Dizel', 'čaj', 'Zob', 'Alat 100%']);
  });

  it('sorts descriptions alphabetically, including non-English letters', async () => {
    const { names } = await list({ sortBy: 'description', sortOrder: 'asc' });

    expect(names).toEqual(['Alat 100%', 'čaj', 'Dizel', 'Zob']);
  });

  it('lists equal values newest first', async () => {
    const { names } = await list({ sortBy: 'currency', sortOrder: 'asc' });

    expect(names).toEqual(['čaj', 'Alat 100%', 'Zob', 'Dizel']);
  });

  it('searches without regard to case', async () => {
    expect(await list({ search: `${marker.toUpperCase()} ČAJ` })).toEqual({
      names: ['čaj'],
      total: 1,
    });
  });

  it('does not treat % and _ in the search as wildcards', async () => {
    expect((await list({ search: '100%' })).names).toEqual(['Alat 100%']);
    expect((await list({ search: `${marker}_` })).total).toBe(0);
  });

  it('combines the filters and includes their bounds', async () => {
    expect(await list({ currency: 'RSD', dateFrom: '2001-01-02' })).toEqual({
      names: ['Alat 100%'],
      total: 1,
    });
    expect((await list({ dateTo: '2001-01-02' })).names).toEqual(['čaj', 'Zob']);
    expect((await list({ amountMin: '10', amountMax: '30' })).names).toEqual(['čaj', 'Zob']);
  });

  it.each<[string, Record<string, string>]>([
    ['page zero', { page: '0' }],
    ['a page size over the limit', { pageSize: '101' }],
    ['an unknown sort column', { sortBy: 'id' }],
    ['an unknown sort order', { sortOrder: 'up' }],
    ['a lowercase currency', { currency: 'rsd' }],
    ['a date that does not exist', { dateFrom: '2026-02-30' }],
    ['an amount that is not a number', { amountMin: 'ten' }],
    ['a NUL character', { search: 'a\u0000b' }],
  ])('rejects %s', async (_name, query) => {
    const response = await get(query);

    expect(response.statusCode).toBe(400);
  });
});
