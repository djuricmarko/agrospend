import helmet from '@fastify/helmet';
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import Fastify, { type FastifyServerOptions } from 'fastify';
import { errorHandler } from './error-handler.ts';
import { healthRoutes } from './routes/health.ts';

export async function buildApp(options: FastifyServerOptions = {}) {
  const app = Fastify(options).withTypeProvider<TypeBoxTypeProvider>();

  app.setErrorHandler(errorHandler);

  await app.register(helmet);
  await app.register(healthRoutes, { prefix: '/api' });

  return app;
}
