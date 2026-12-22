import helmet from '@fastify/helmet';
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import Fastify, { type FastifyServerOptions } from 'fastify';
import { authPlugin, userIdOf } from './auth/plugin.ts';
import { databasePlugin } from './db/plugin.ts';
import { errorHandler } from './error-handler.ts';
import { authRoutes } from './routes/auth.ts';
import { contractRoutes } from './routes/contracts.ts';
import { expenseRoutes } from './routes/expenses.ts';
import { healthRoutes } from './routes/health.ts';
import { statsRoutes } from './routes/stats.ts';
import { userRoutes } from './routes/user.ts';

export type AppOptions = FastifyServerOptions & {
  databaseUrl: string;
  /** Browsers then send the session cookie only over HTTPS and to localhost. */
  secureCookies?: boolean;
};

export async function buildApp({ databaseUrl, secureCookies = false, ...options }: AppOptions) {
  const app = Fastify(options).withTypeProvider<TypeBoxTypeProvider>();

  app.setErrorHandler(errorHandler);

  await app.register(helmet);
  await app.register(databasePlugin, { url: databaseUrl });
  await app.register(authPlugin, { secureCookies });
  await app.register(healthRoutes, { prefix: '/api' });
  await app.register(authRoutes, { prefix: '/api' });

  // Every route registered in here requires a user.
  await app.register(
    async (api) => {
      api.addHook('onRequest', async (request) => {
        request.user = await app.findUser(request);
        userIdOf(request);
      });

      await api.register(contractRoutes);
      await api.register(expenseRoutes);
      await api.register(statsRoutes);
      await api.register(userRoutes);
    },
    { prefix: '/api' },
  );

  return app;
}
