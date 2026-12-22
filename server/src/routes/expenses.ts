import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { and, asc, desc, eq, gte, ilike, lte, sql } from 'drizzle-orm';
import { Type } from 'typebox';
import { userIdOf } from '../auth/plugin.ts';
import { expenses } from '../db/schema.ts';

export const newExpense = Type.Object(
  {
    // A real calendar date. PostgreSQL has no year 0, so it must not start with a zero.
    date: Type.String({ format: 'date', pattern: '^[1-9]' }),
    // At least one visible character, and no NUL, which PostgreSQL cannot store.
    description: Type.String({ maxLength: 200, pattern: '^[^\\u0000]*[^\\s\\u0000][^\\u0000]*$' }),
    // Greater than zero and within numeric(12, 2).
    amount: Type.String({ pattern: '^(?!0+(\\.0+)?$)\\d{1,10}(\\.\\d{1,2})?$' }),
    currency: Type.String({ pattern: '^[A-Z]{3}$' }),
  },
  { additionalProperties: false },
);

export const expense = Type.Object({
  id: Type.Integer(),
  date: Type.String(),
  description: Type.String(),
  amount: Type.String(),
  currency: Type.String(),
});

// The same format rules as above, but zero is a valid bound.
const amountBound = Type.String({ pattern: '^\\d{1,10}(\\.\\d{1,2})?$' });

const listQuery = Type.Object({
  page: Type.Integer({ default: 1, minimum: 1, maximum: 1_000_000_000 }),
  pageSize: Type.Integer({ default: 10, minimum: 1, maximum: 100 }),
  sortBy: Type.Enum(['date', 'description', 'amount', 'currency'], { default: 'date' }),
  sortOrder: Type.Enum(['asc', 'desc'], { default: 'desc' }),
  search: Type.Optional(Type.String({ maxLength: 200, pattern: '^[^\\u0000]*$' })),
  currency: Type.Optional(newExpense.properties.currency),
  dateFrom: Type.Optional(newExpense.properties.date),
  dateTo: Type.Optional(newExpense.properties.date),
  amountMin: Type.Optional(amountBound),
  amountMax: Type.Optional(amountBound),
});

const expensePage = Type.Object({
  rows: Type.Array(expense),
  // The number of expenses that match the filters, on all pages.
  total: Type.Integer(),
});

const sortColumns = {
  date: expenses.date,
  // The database collation may order by code point, which puts "č" and lowercase letters after "Z".
  description: sql`${expenses.description} collate "und-x-icu"`,
  amount: expenses.amount,
  currency: expenses.currency,
};

export const expenseRoutes: FastifyPluginAsyncTypebox = async (app) => {
  app.get(
    '/expenses',
    { schema: { querystring: listQuery, response: { 200: expensePage } } },
    async (request) => {
      const { page, pageSize, sortBy, sortOrder, search, currency } = request.query;
      const { dateFrom, dateTo, amountMin, amountMax } = request.query;

      // `and` skips the undefined conditions.
      const where = and(
        eq(expenses.userId, userIdOf(request)),
        // Backslash escapes the LIKE wildcards, so they match themselves.
        search ? ilike(expenses.description, `%${search.replace(/[\\%_]/g, '\\$&')}%`) : undefined,
        currency ? eq(expenses.currency, currency) : undefined,
        dateFrom ? gte(expenses.date, dateFrom) : undefined,
        dateTo ? lte(expenses.date, dateTo) : undefined,
        amountMin ? gte(expenses.amount, amountMin) : undefined,
        amountMax ? lte(expenses.amount, amountMax) : undefined,
      );
      const direction = sortOrder === 'asc' ? asc : desc;

      const [rows, total] = await Promise.all([
        app.db
          .select()
          .from(expenses)
          .where(where)
          // Equal values are listed newest first. The unique id makes the order total, so a row
          // cannot appear on two pages.
          .orderBy(
            direction(sortColumns[sortBy]),
            sortBy === 'date' ? direction(expenses.id) : desc(expenses.date),
            desc(expenses.id),
          )
          .limit(pageSize)
          .offset((page - 1) * pageSize),
        app.db.$count(expenses, where),
      ]);

      return { rows, total };
    },
  );

  app.post(
    '/expenses',
    { schema: { body: newExpense, response: { 201: expense } } },
    async (request, reply) => {
      const [created] = await app.db
        .insert(expenses)
        .values({
          ...request.body,
          description: request.body.description.trim(),
          userId: userIdOf(request),
        })
        .returning();

      if (!created) {
        throw new Error('insert returned no row');
      }

      return reply.code(201).send(created);
    },
  );
};
