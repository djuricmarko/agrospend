import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { and, asc, desc, eq, gte, lte, sql } from 'drizzle-orm';
import { Type } from 'typebox';
import { userIdOf } from '../auth/plugin.ts';
import { expenses } from '../db/schema.ts';
import { expense, newExpense } from './expenses.ts';

const statsQuery = Type.Object({
  year: Type.Integer({ minimum: 1000, maximum: 9999 }),
  currency: newExpense.properties.currency,
  // The user's current date. The server's time zone may differ.
  today: newExpense.properties.date,
});

// Sums are exact decimals, sent as strings like the amounts.
const stats = Type.Object({
  total: Type.String(),
  count: Type.Integer(),
  // Both years up to the same day, so an unfinished year is compared fairly.
  comparison: Type.Object({ current: Type.String(), previous: Type.String() }),
  // January to December.
  months: Type.Array(
    Type.Object({ total: Type.String(), previousTotal: Type.String(), count: Type.Integer() }),
  ),
  topDescriptions: Type.Array(
    Type.Object({ description: Type.String(), total: Type.String(), count: Type.Integer() }),
  ),
  largest: Type.Array(expense),
});

const year = sql<number>`extract(year from ${expenses.date})::int`;

export const statsRoutes: FastifyPluginAsyncTypebox = async (app) => {
  app.get(
    '/stats/years',
    { schema: { response: { 200: Type.Object({ years: Type.Array(Type.Integer()) }) } } },
    async (request) => {
      const rows = await app.db
        .selectDistinct({ year })
        .from(expenses)
        .where(eq(expenses.userId, userIdOf(request)))
        .orderBy(desc(year));

      return { years: rows.map((row) => row.year) };
    },
  );

  app.get(
    '/stats',
    { schema: { querystring: statsQuery, response: { 200: stats } } },
    async (request) => {
      const { year: selected, currency, today } = request.query;

      const userId = userIdOf(request);

      const between = (from: number, to: number) =>
        and(
          eq(expenses.userId, userId),
          eq(expenses.currency, currency),
          gte(expenses.date, `${String(from)}-01-01`),
          lte(expenses.date, `${String(to)}-12-31`),
        );
      const inSelected = sql`${year} = ${selected}`;
      const inPrevious = sql`${year} = ${selected - 1}`;
      // Only the current year is unfinished. Comparing month and day also works for 29 February.
      const comparable =
        selected === Number(today.slice(0, 4))
          ? sql`to_char(${expenses.date}, 'MM-DD') <= ${today.slice(5)}`
          : sql`true`;
      const sum = (condition: ReturnType<typeof sql>) =>
        sql<string>`coalesce(sum(${expenses.amount}) filter (where ${condition}), 0)::text`;
      const count = sql<number>`count(*) filter (where ${inSelected})::int`;
      const month = sql<number>`extract(month from ${expenses.date})::int`;
      // Descriptions that differ only in letter case are the same item.
      const item = sql`lower(${expenses.description} collate "und-x-icu")`;

      const [totals, monthRows, topDescriptions, largest] = await Promise.all([
        app.db
          .select({
            total: sum(inSelected),
            count,
            current: sum(sql`${inSelected} and ${comparable}`),
            previous: sum(sql`${inPrevious} and ${comparable}`),
          })
          .from(expenses)
          .where(between(selected - 1, selected)),
        app.db
          .select({ month, total: sum(inSelected), previousTotal: sum(inPrevious), count })
          .from(expenses)
          .where(between(selected - 1, selected))
          .groupBy(month),
        app.db
          .select({
            description: sql<string>`min(${expenses.description})`,
            total: sql<string>`sum(${expenses.amount})::text`,
            count: sql<number>`count(*)::int`,
          })
          .from(expenses)
          .where(between(selected, selected))
          .groupBy(item)
          .orderBy(desc(sql`sum(${expenses.amount})`), asc(item))
          .limit(10),
        app.db
          .select()
          .from(expenses)
          .where(between(selected, selected))
          .orderBy(desc(expenses.amount), desc(expenses.date), desc(expenses.id))
          .limit(5),
      ]);

      const [summary] = totals;

      if (!summary) {
        throw new Error('aggregate returned no row');
      }

      const months = Array.from({ length: 12 }, (_, index) => {
        const row = monthRows.find((candidate) => candidate.month === index + 1);

        return {
          total: row?.total ?? '0',
          previousTotal: row?.previousTotal ?? '0',
          count: row?.count ?? 0,
        };
      });

      return {
        total: summary.total,
        count: summary.count,
        comparison: { current: summary.current, previous: summary.previous },
        months,
        topDescriptions,
        largest,
      };
    },
  );
};
