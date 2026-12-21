import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { sql } from 'drizzle-orm';
import { Type } from 'typebox';

const healthResponse = Type.Object({
  status: Type.Literal('ok'),
  uptime: Type.Number(),
});

const readyResponse = Type.Object({
  status: Type.Enum(['ok', 'unavailable']),
});

export const healthRoutes: FastifyPluginAsyncTypebox = async (app) => {
  app.get('/health', { schema: { response: { 200: healthResponse } } }, () => ({
    status: 'ok' as const,
    uptime: process.uptime(),
  }));

  app.get(
    '/health/ready',
    { schema: { response: { 200: readyResponse, 503: readyResponse } } },
    async (request, reply) => {
      try {
        await app.db.execute(sql`select 1`);
      } catch (err) {
        request.log.error({ err }, 'database is unreachable');
        return reply.code(503).send({ status: 'unavailable' });
      }

      return { status: 'ok' as const };
    },
  );
};
