import { runMigrations } from '../src/db/migrate.ts';
import { loadEnv } from '../src/load-env.ts';

loadEnv();

const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error('DATABASE_URL is not set, see server/.env.example');
}

await runMigrations(url);
console.log('Migrations applied');
