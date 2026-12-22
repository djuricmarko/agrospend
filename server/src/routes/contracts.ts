import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { and, asc, desc, eq } from 'drizzle-orm';
import { Type, type Static } from 'typebox';
import { userIdOf } from '../auth/plugin.ts';
import { contracts, deliveries } from '../db/schema.ts';
import { httpError } from '../http-error.ts';
import { newExpense } from './expenses.ts';

const year = Type.Integer({ minimum: 1000, maximum: 9999 });
const pelts = Type.Integer({ minimum: 1, maximum: 1_000_000 });
// Within numeric(10, 2). Zero is allowed.
const price = Type.String({ pattern: '^\\d{1,8}(\\.\\d{1,2})?$' });
// From 0 to 100.
const percentage = Type.String({ pattern: '^(100(\\.0{1,2})?|\\d{1,2}(\\.\\d{1,2})?)$' });

const terms = {
  quota: pelts,
  contractBonus: percentage,
  quantityBonus: percentage,
  skinningPrice: price,
  currency: newExpense.properties.currency,
};

const newDelivery = Type.Object(
  {
    date: newExpense.properties.date,
    pelts,
    outOfClass: Type.Integer({ minimum: 0 }),
    basePrice: price,
    skinning: price,
  },
  { additionalProperties: false },
);

const contract = Type.Object({
  year: Type.Integer(),
  quota: Type.Integer(),
  contractBonus: Type.String(),
  quantityBonus: Type.String(),
  skinningPrice: Type.String(),
  currency: Type.String(),
});

const delivery = Type.Object({
  id: Type.Integer(),
  date: Type.String(),
  pelts: Type.Integer(),
  outOfClass: Type.Integer(),
  basePrice: Type.String(),
  skinning: Type.String(),
});

const contractList = Type.Object({
  contracts: Type.Array(Type.Object({ ...contract.properties, deliveries: Type.Array(delivery) })),
});

const yearParams = Type.Object({ year });
const deliveryParams = Type.Object({
  year,
  id: Type.Integer({ minimum: 1, maximum: 2_147_483_647 }),
});

/** The rules that a schema cannot express. */
function checkDelivery(contractYear: number, body: Static<typeof newDelivery>) {
  if (Number(body.date.slice(0, 4)) !== contractYear) {
    throw httpError(400, 'The date must be in the year of the contract');
  }

  if (body.outOfClass > body.pelts) {
    throw httpError(400, 'There cannot be more pelts out of class than delivered');
  }
}

const contractOf = (userId: number, year: number) =>
  and(eq(contracts.userId, userId), eq(contracts.year, year));

/** Matches a delivery only within its own contract. */
const deliveryOf = (userId: number, { year: contractYear, id }: Static<typeof deliveryParams>) =>
  and(
    eq(deliveries.id, id),
    eq(deliveries.userId, userId),
    eq(deliveries.contractYear, contractYear),
  );

export const contractRoutes: FastifyPluginAsyncTypebox = async (app) => {
  // There is one contract per year with a handful of deliveries, so they are all sent at once.
  app.get('/contracts', { schema: { response: { 200: contractList } } }, async (request) => {
    const userId = userIdOf(request);
    const [contractRows, deliveryRows] = await Promise.all([
      app.db
        .select()
        .from(contracts)
        .where(eq(contracts.userId, userId))
        .orderBy(desc(contracts.year)),
      app.db
        .select()
        .from(deliveries)
        .where(eq(deliveries.userId, userId))
        .orderBy(asc(deliveries.date), asc(deliveries.id)),
    ]);

    return {
      contracts: contractRows.map((row) => ({
        ...row,
        deliveries: deliveryRows.filter(({ contractYear }) => contractYear === row.year),
      })),
    };
  });

  app.post(
    '/contracts',
    {
      schema: {
        body: Type.Object({ year, ...terms }, { additionalProperties: false }),
        response: { 201: contract },
      },
    },
    async (request, reply) => {
      const [created] = await app.db
        .insert(contracts)
        .values({ ...request.body, userId: userIdOf(request) })
        .onConflictDoNothing()
        .returning();

      if (!created) {
        throw httpError(409, `A contract for ${String(request.body.year)} already exists`);
      }

      return reply.code(201).send(created);
    },
  );

  app.put(
    '/contracts/:year',
    {
      schema: {
        params: yearParams,
        body: Type.Object(terms, { additionalProperties: false }),
        response: { 200: contract },
      },
    },
    async (request) => {
      const [updated] = await app.db
        .update(contracts)
        .set(request.body)
        .where(contractOf(userIdOf(request), request.params.year))
        .returning();

      if (!updated) {
        throw httpError(404, `There is no contract for ${String(request.params.year)}`);
      }

      return updated;
    },
  );

  app.post(
    '/contracts/:year/deliveries',
    { schema: { params: yearParams, body: newDelivery, response: { 201: delivery } } },
    async (request, reply) => {
      const userId = userIdOf(request);
      const contractYear = request.params.year;

      checkDelivery(contractYear, request.body);

      if (!(await app.db.$count(contracts, contractOf(userId, contractYear)))) {
        throw httpError(404, `There is no contract for ${String(contractYear)}`);
      }

      const [created] = await app.db
        .insert(deliveries)
        .values({ ...request.body, userId, contractYear })
        .returning();

      if (!created) {
        throw new Error('insert returned no row');
      }

      return reply.code(201).send(created);
    },
  );

  app.put(
    '/contracts/:year/deliveries/:id',
    { schema: { params: deliveryParams, body: newDelivery, response: { 200: delivery } } },
    async (request) => {
      checkDelivery(request.params.year, request.body);

      const [updated] = await app.db
        .update(deliveries)
        .set(request.body)
        .where(deliveryOf(userIdOf(request), request.params))
        .returning();

      if (!updated) {
        throw httpError(404, 'There is no such delivery');
      }

      return updated;
    },
  );

  app.delete(
    '/contracts/:year/deliveries/:id',
    { schema: { params: deliveryParams, response: { 204: Type.Null() } } },
    async (request, reply) => {
      const [deleted] = await app.db
        .delete(deliveries)
        .where(deliveryOf(userIdOf(request), request.params))
        .returning({ id: deliveries.id });

      if (!deleted) {
        throw httpError(404, 'There is no such delivery');
      }

      return reply.code(204).send(null);
    },
  );
};
