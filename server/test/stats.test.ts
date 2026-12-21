import { inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { expenses } from '../src/db/schema.ts';

// Other test files use the same table, so these rows have years that nothing else uses.
const fixtures = [
  { date: '1991-02-10', description: 'Zob', amount: '100.00', currency: 'RSD' },
  { date: '1991-07-01', description: 'Alat', amount: '50.00', currency: 'RSD' },
  { date: '1992-01-15', description: 'Dizel', amount: '0.10', currency: 'RSD' },
  { date: '1992-01-20', description: 'dizel', amount: '0.20', currency: 'RSD' },
  { date: '1992-03-05', description: 'Zob', amount: '300.00', currency: 'RSD' },
  { date: '1992-11-30', description: 'Alat', amount: '40.00', currency: 'RSD' },
  { date: '1992-03-05', description: 'Zob', amount: '999.00', currency: 'EUR' },
];

interface Body {
  total: string;
  count: number;
  comparison: { current: string; previous: string };
  months: { total: string; previousTotal: string; count: number }[];
  topDescriptions: { description: string; total: string; count: number }[];
  largest: { description: string; amount: string }[];
}

describe('statistics', () => {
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
    app.inject({ method: 'GET', url: '/api/stats', query });

  async function load(query: Record<string, string> = {}) {
    const response = await get({ year: '1992', currency: 'RSD', today: '2000-06-15', ...query });
    expect(response.statusCode).toBe(200);

    return response.json<Body>();
  }

  it('lists the years that have expenses, newest first', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/stats/years' });
    const { years } = response.json<{ years: number[] }>();

    expect(years).toEqual([...years].sort((a, b) => b - a));
    expect(years).toEqual(expect.arrayContaining([1992, 1991]));
    expect(new Set(years).size).toBe(years.length);
  });

  it('sums one year in one currency exactly', async () => {
    const { total, count } = await load();

    expect({ total, count }).toEqual({ total: '340.30', count: 4 });
  });

  it('returns all twelve months next to the previous year', async () => {
    const { months } = await load();

    expect(months).toHaveLength(12);
    expect(months[0]).toEqual({ total: '0.30', previousTotal: '0', count: 2 });
    expect(months[1]).toEqual({ total: '0', previousTotal: '100.00', count: 0 });
    expect(months[2]).toEqual({ total: '300.00', previousTotal: '0', count: 1 });
  });

  it('compares whole years once the year is over', async () => {
    const { comparison } = await load();

    expect(comparison).toEqual({ current: '340.30', previous: '150.00' });
  });

  it('compares the current year and the previous one up to the same day', async () => {
    const { comparison, total } = await load({ today: '1992-03-05' });

    expect(comparison).toEqual({ current: '300.30', previous: '100.00' });
    expect(total).toBe('340.30');
  });

  it('ranks descriptions without regard to case, and single expenses by amount', async () => {
    const { topDescriptions, largest } = await load();

    expect(topDescriptions.map((row) => [row.total, row.count])).toEqual([
      ['300.00', 1],
      ['40.00', 1],
      ['0.30', 2],
    ]);
    expect(topDescriptions[2]?.description.toLowerCase()).toBe('dizel');
    expect(largest.map((row) => row.amount)).toEqual(['300.00', '40.00', '0.20', '0.10']);
  });

  it('returns zeros for a year without expenses', async () => {
    const body = await load({ year: '1980' });

    expect(body).toMatchObject({ total: '0', count: 0, topDescriptions: [], largest: [] });
    expect(body.months).toHaveLength(12);
  });

  it.each<[string, Record<string, string>]>([
    ['a missing currency', { year: '1992', today: '2000-01-01' }],
    ['a missing date', { year: '1992', currency: 'RSD' }],
    ['a year that is not a number', { year: 'now', currency: 'RSD', today: '2000-01-01' }],
  ])('rejects %s', async (_name, query) => {
    const response = await get(query);

    expect(response.statusCode).toBe(400);
  });
});
