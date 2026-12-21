// Creates the roles and databases named in DATABASE_URL and DATABASE_URL_TEST.
// Connects as an administrator using the standard PG* variables (PGHOST, PGUSER, ...),
// by default as the current OS user on localhost. Existing roles and databases are kept.
import pg from 'pg';
import { loadEnv } from '../src/load-env.ts';

loadEnv();

const urls = ['DATABASE_URL', 'DATABASE_URL_TEST'].map((name) => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not set, see server/.env.example`);
  }

  return new URL(value);
});

const admin = new pg.Client({ database: 'postgres' });
await admin.connect();

try {
  for (const url of urls) {
    const role = decodeURIComponent(url.username);
    const password = decodeURIComponent(url.password);
    const database = decodeURIComponent(url.pathname.slice(1));

    const roles = await admin.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [role]);

    if (roles.rowCount === 0) {
      await admin.query(
        `CREATE ROLE ${pg.escapeIdentifier(role)} LOGIN PASSWORD ${pg.escapeLiteral(password)}`,
      );
      console.log(`Created role ${role}`);
    }

    const databases = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [database]);

    if (databases.rowCount === 0) {
      await admin.query(
        `CREATE DATABASE ${pg.escapeIdentifier(database)} OWNER ${pg.escapeIdentifier(role)}`,
      );
      console.log(`Created database ${database}`);
    }
  }
} finally {
  await admin.end();
}
