import { envSchema } from 'env-schema';
import { Type, type Static } from 'typebox';

const schema = Type.Object({
  NODE_ENV: Type.Enum(['development', 'test', 'production'], { default: 'production' }),
  HOST: Type.String({ default: '127.0.0.1' }),
  PORT: Type.Integer({ default: 3000, minimum: 1, maximum: 65535 }),
  LOG_LEVEL: Type.Enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'], {
    default: 'info',
  }),
  DATABASE_URL: Type.String({ pattern: '^postgres(ql)?://' }),
});

export type Config = Static<typeof schema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return envSchema<Config>({ schema, data: env });
}
