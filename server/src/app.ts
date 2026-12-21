import helmet from '@fastify/helmet';
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import Fastify, { type FastifyServerOptions } from 'fastify';
import { databasePlugin } from './db/plugin.ts';
import { errorHandler } from './error-handler.ts';
import { expenseRoutes } from './routes/expenses.ts';
import { healthRoutes } from './routes/health.ts';

export type AppOptions = FastifyServerOptions & { databaseUrl: string };

export async function buildApp({ databaseUrl, ...options }: AppOptions) {
  const app = Fastify(options).withTypeProvider<TypeBoxTypeProvider>();

  app.setErrorHandler(errorHandler);

  await app.register(helmet);
  await app.register(databasePlugin, { url: databaseUrl });
  await app.register(healthRoutes, { prefix: '/api' });
  await app.register(expenseRoutes, { prefix: '/api' });

  return app;
}
