// After changing this file run `npm run db:generate` and `npm run db:migrate`.
import { sql } from 'drizzle-orm';
import { char, check, date, integer, numeric, pgTable, text } from 'drizzle-orm/pg-core';

export const expenses = pgTable(
  'expenses',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    date: date().notNull(),
    description: text().notNull(),
    // Exact decimal, not floating point. Drizzle reads and writes it as a string.
    amount: numeric({ precision: 12, scale: 2 }).notNull(),
    // ISO 4217 code, e.g. RSD or EUR.
    currency: char({ length: 3 }).notNull(),
  },
  (table) => [check('expenses_currency_format', sql`${table.currency} ~ '^[A-Z]{3}$'`)],
);
