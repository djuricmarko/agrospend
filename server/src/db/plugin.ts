import fp from 'fastify-plugin';
import { createDatabase, type Database } from './client.ts';

declare module 'fastify' {
  interface FastifyInstance {
    db: Database;
  }
}

export const databasePlugin = fp<{ url: string }>(async (app, { url }) => {
  const { pool, db } = createDatabase(url);

  // Without a listener, an error on an idle connection would crash the process.
  pool.on('error', (err) => {
    app.log.error({ err }, 'idle database connection failed');
  });

  app.decorate('db', db);
  app.addHook('onClose', async () => {
    await pool.end();
  });
});
