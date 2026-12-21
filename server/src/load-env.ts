import { existsSync } from 'node:fs';

/** Loads `.env` from the working directory. Variables that are already set take precedence. */
export function loadEnv() {
  if (existsSync('.env')) {
    process.loadEnvFile();
  }
}
