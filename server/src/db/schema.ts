import { sql } from 'drizzle-orm';
import {
  char,
  check,
  date,
  foreignKey,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const languages = ['en', 'sr'] as const;

export const users = pgTable(
  'users',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    username: text().notNull().unique(),
    passwordHash: text().notNull(),
    language: text({ enum: languages }).notNull().default('en'),
  },
  (table) => [
    check('users_username_format', sql`${table.username} ~ '^[a-z0-9._-]{3,32}$'`),
    check('users_language', sql`${table.language} in ('en', 'sr')`),
  ],
);

export const sessions = pgTable(
  'sessions',
  {
    tokenHash: text().primaryKey(),
    userId: integer()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
  },
  (table) => [index('sessions_user_id_index').on(table.userId)],
);

const owner = () =>
  integer()
    .notNull()
    .references(() => users.id);

export const expenses = pgTable(
  'expenses',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: owner(),
    date: date().notNull(),
    description: text().notNull(),
    amount: numeric({ precision: 12, scale: 2 }).notNull(),
    currency: char({ length: 3 }).notNull(),
  },
  (table) => [
    index('expenses_user_id_date_index').on(table.userId, table.date),
    check('expenses_currency_format', sql`${table.currency} ~ '^[A-Z]{3}$'`),
  ],
);

export const contracts = pgTable(
  'contracts',
  {
    userId: owner(),
    year: integer().notNull(),
    quota: integer().notNull(),
    contractBonus: numeric({ precision: 5, scale: 2 }).notNull(),
    quantityBonus: numeric({ precision: 5, scale: 2 }).notNull(),
    skinningPrice: numeric({ precision: 10, scale: 2 }).notNull(),
    currency: char({ length: 3 }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.year] }),
    check('contracts_year_range', sql`${table.year} between 1000 and 9999`),
    check('contracts_quota_positive', sql`${table.quota} > 0`),
    check('contracts_contract_bonus_range', sql`${table.contractBonus} between 0 and 100`),
    check('contracts_quantity_bonus_range', sql`${table.quantityBonus} between 0 and 100`),
    check('contracts_skinning_price_range', sql`${table.skinningPrice} >= 0`),
    check('contracts_currency_format', sql`${table.currency} ~ '^[A-Z]{3}$'`),
  ],
);

export const deliveries = pgTable(
  'deliveries',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: integer().notNull(),
    contractYear: integer().notNull(),
    date: date().notNull(),
    pelts: integer().notNull(),
    outOfClass: integer().notNull(),
    basePrice: numeric({ precision: 10, scale: 2 }).notNull(),
    skinning: numeric({ precision: 10, scale: 2 }).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId, table.contractYear],
      foreignColumns: [contracts.userId, contracts.year],
    }),
    index('deliveries_user_id_contract_year_index').on(table.userId, table.contractYear),
    check(
      'deliveries_date_in_contract_year',
      sql`extract(year from ${table.date}) = ${table.contractYear}`,
    ),
    check('deliveries_pelts_positive', sql`${table.pelts} > 0`),
    check('deliveries_out_of_class_range', sql`${table.outOfClass} between 0 and ${table.pelts}`),
    check('deliveries_base_price_range', sql`${table.basePrice} >= 0`),
    check('deliveries_skinning_range', sql`${table.skinning} >= 0`),
  ],
);
