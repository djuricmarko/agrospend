import closeWithGrace from 'close-with-grace';
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { loadEnv } from './load-env.ts';

loadEnv();

const config = loadConfig();

const app = await buildApp({
  databaseUrl: config.DATABASE_URL,
  secureCookies: config.NODE_ENV === 'production',
  logger: {
    level: config.LOG_LEVEL,
    ...(config.NODE_ENV === 'development' && { transport: { target: 'pino-pretty' } }),
  },
});

closeWithGrace({ delay: 10_000 }, async ({ signal, err }) => {
  if (err) {
    app.log.error({ err }, 'closing after error');
  } else {
    app.log.info({ signal }, 'closing');
  }
  await app.close();
});

try {
  await app.listen({ host: config.HOST, port: config.PORT });
} catch (err) {
  app.log.fatal({ err }, 'failed to start');
  process.exit(1);
}
