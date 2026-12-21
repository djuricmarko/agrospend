import type { TestProject } from 'vitest/node';
import { runMigrations } from '../src/db/migrate.ts';
import { loadEnv } from '../src/load-env.ts';

declare module 'vitest' {
  interface ProvidedContext {
    databaseUrl: string;
  }
}

export default async function setup(project: TestProject) {
  loadEnv();

  const url = process.env.DATABASE_URL_TEST;

  if (!url) {
    throw new Error('DATABASE_URL_TEST is not set, see server/.env.example');
  }

  await runMigrations(url);
  project.provide('databaseUrl', url);
}
