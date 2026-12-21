import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { Type } from 'typebox';
import { expenses } from '../db/schema.ts';

const newExpense = Type.Object(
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

const expense = Type.Object({
  id: Type.Integer(),
  date: Type.String(),
  description: Type.String(),
  amount: Type.String(),
  currency: Type.String(),
});

export const expenseRoutes: FastifyPluginAsyncTypebox = async (app) => {
  app.post(
    '/expenses',
    { schema: { body: newExpense, response: { 201: expense } } },
    async (request, reply) => {
      const [created] = await app.db
        .insert(expenses)
        .values({ ...request.body, description: request.body.description.trim() })
        .returning();

      if (!created) {
        throw new Error('insert returned no row');
      }

      return reply.code(201).send(created);
    },
  );
};
